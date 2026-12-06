import {randomUUID} from 'expo-crypto';
import type {SQLiteDatabase} from 'expo-sqlite';

import {FUEL_UNIT_BY_TYPE} from '@/constants/FuelTypes';
import type {User} from '@/types/auth.types';
import type {FuelLog, FuelLogFuelType, FuelLogInput, FuelUnit} from '@/types/fuelLog.types';
import type {FuelLogSyncData, ServerRow} from '@/types/sync.types';

import {getDb, writeTransaction} from '../database';
import {enqueue, hasEntryFor} from './outboxRepository';

// A tankolasok helyi tarolasa, ugyanugy, mint a vehicleRepository: a kepernyok csak
// ezen keresztul olvasnak es irnak, minden iras ugyanabban a tranzakcioban outbox
// bejegyzest is kap.

interface FuelLogRow {
  id: string;
  vehicleId: string;
  createdByUserId: string;
  date: string;
  mileage: number;
  quantity: number;
  unit: string;
  cost: number;
  fuelType: string;
  fullTank: number; // SQLite-ban nincs boolean: 0 / 1
  createdAt: string;
  clientUpdatedAt: string;
  version: number | null;
  deletedAt: string | null;
  synced: number;
}

function toFuelLog(row: FuelLogRow): FuelLog {
  const {deletedAt: _deletedAt, synced, fullTank, fuelType, unit, ...rest} = row;
  return {
    ...rest,
    fuelType: fuelType as FuelLogFuelType,
    unit: unit as FuelUnit,
    fullTank: fullTank === 1,
    synced: synced === 1,
  };
}

// A push "data" resze: a tankolas szerkesztheto mezoi + a jarmu. A unit-ot a szerver
// a fuelType-bol szamolja, ezert nem kuldjuk.
function toPayload(row: FuelLogRow): Record<string, unknown> {
  return {
    vehicleId: row.vehicleId,
    date: row.date,
    mileage: row.mileage,
    quantity: row.quantity,
    cost: row.cost,
    fuelType: row.fuelType,
    fullTank: row.fullTank === 1,
  };
}

// ---------- olvasas ----------

// Legujabb elol; egy napon belul a nagyobb km-allas az ujabb.
export async function listFuelLogs(vehicleId: string): Promise<FuelLog[]> {
  const rows = await getDb().getAllAsync<FuelLogRow>(
    `SELECT * FROM fuel_log WHERE vehicleId = ? AND deletedAt IS NULL
     ORDER BY date DESC, mileage DESC`,
    vehicleId,
  );
  return rows.map(toFuelLog);
}

export async function getFuelLog(id: string): Promise<FuelLog | null> {
  const row = await getDb().getFirstAsync<FuelLogRow>(
    'SELECT * FROM fuel_log WHERE id = ? AND deletedAt IS NULL',
    id,
  );
  return row ? toFuelLog(row) : null;
}

// ---------- helyi iras (offline is mukodik) ----------

export async function createFuelLog(
  vehicleId: string,
  input: FuelLogInput,
  user: User,
): Promise<string> {
  const now = new Date().toISOString();
  const row: FuelLogRow = {
    id: randomUUID(),
    vehicleId,
    createdByUserId: user.id,
    ...toColumns(input),
    createdAt: now,
    clientUpdatedAt: now,
    version: null,
    deletedAt: null,
    synced: 0,
  };
  await writeTransaction(async (db) => {
    await insertRow(db, row);
    await enqueue(db, {
      entity: 'FuelLog',
      entityId: row.id,
      op: 'UPSERT',
      baseVersion: null,
      clientUpdatedAt: now,
      payload: toPayload(row),
    });
  });
  return row.id;
}

export async function updateFuelLog(id: string, input: FuelLogInput): Promise<void> {
  const now = new Date().toISOString();
  await writeTransaction(async (db) => {
    const current = await db.getFirstAsync<FuelLogRow>('SELECT * FROM fuel_log WHERE id = ?', id);
    if (!current || current.deletedAt) {
      throw new Error('A tankolás nem található.');
    }
    const row: FuelLogRow = {...current, ...toColumns(input), clientUpdatedAt: now, synced: 0};
    await db.runAsync(
      `UPDATE fuel_log SET date = ?, mileage = ?, quantity = ?, unit = ?, cost = ?, fuelType = ?,
         fullTank = ?, clientUpdatedAt = ?, synced = 0
       WHERE id = ?`,
      row.date,
      row.mileage,
      row.quantity,
      row.unit,
      row.cost,
      row.fuelType,
      row.fullTank,
      now,
      id,
    );
    await enqueue(db, {
      entity: 'FuelLog',
      entityId: id,
      op: 'UPSERT',
      baseVersion: current.version,
      clientUpdatedAt: now,
      payload: toPayload(row),
    });
  });
}

export async function deleteFuelLog(id: string): Promise<void> {
  const now = new Date().toISOString();
  await writeTransaction(async (db) => {
    const current = await db.getFirstAsync<FuelLogRow>('SELECT * FROM fuel_log WHERE id = ?', id);
    if (!current) {
      return;
    }
    const result = await enqueue(db, {
      entity: 'FuelLog',
      entityId: id,
      op: 'DELETE',
      baseVersion: current.version,
      clientUpdatedAt: now,
      payload: null,
    });
    if (result === 'dropped') {
      // a szerver sosem tudott rola: helyben is vegleg torolheto
      await db.runAsync('DELETE FROM fuel_log WHERE id = ?', id);
    } else {
      await db.runAsync(
        'UPDATE fuel_log SET deletedAt = ?, clientUpdatedAt = ?, synced = 0 WHERE id = ?',
        now,
        now,
        id,
      );
    }
  });
}

// A jarmu torlesekor (a vehicleRepository.deleteVehicle tranzakciojaban): a tankolasok
// helyben is eltunnek. A szerveren a jarmu torlese ugyis torli oket (kaszkad), ezert a
// fel nem kuldott valtozasaikat sem kuldjuk mar fel.
export async function removeFuelLogsOfVehicle(
  db: SQLiteDatabase,
  vehicleId: string,
  deletedAt: string,
): Promise<void> {
  await db.runAsync(
    `DELETE FROM outbox WHERE entity = 'FuelLog' AND status <> 'IN_FLIGHT'
       AND entityId IN (SELECT id FROM fuel_log WHERE vehicleId = ?)`,
    vehicleId,
  );
  await db.runAsync('DELETE FROM fuel_log WHERE vehicleId = ? AND version IS NULL', vehicleId);
  await db.runAsync(
    'UPDATE fuel_log SET deletedAt = ? WHERE vehicleId = ? AND deletedAt IS NULL',
    deletedAt,
    vehicleId,
  );
}

// ---------- a szinkron hivja (mar nyitott tranzakcioban) ----------

// Szerver felol jott sor (pull, vagy REJECTED_STALE eseten a szerver valtozata). Ha a
// sornak van meg fel nem kuldott helyi valtozasa, a helyi marad (a push donti el).
export async function applyServerFuelLog(db: SQLiteDatabase, server: ServerRow): Promise<void> {
  if (await hasEntryFor(db, 'FuelLog', server.id)) {
    return;
  }
  if (server.deletedAt || !server.data) {
    await db.runAsync(
      'UPDATE fuel_log SET deletedAt = ?, version = ?, synced = 1 WHERE id = ?',
      server.deletedAt ?? new Date().toISOString(),
      server.version,
      server.id,
    );
    return;
  }
  const data = server.data as unknown as FuelLogSyncData;
  await insertRow(db, {
    id: server.id,
    vehicleId: data.vehicleId,
    createdByUserId: data.createdByUserId,
    date: data.date,
    mileage: data.mileage,
    quantity: data.quantity,
    unit: data.unit,
    cost: data.cost,
    fuelType: data.fuelType,
    fullTank: data.fullTank ? 1 : 0,
    createdAt: data.createdAt,
    clientUpdatedAt: server.clientUpdatedAt ?? new Date().toISOString(),
    version: server.version,
    deletedAt: null,
    synced: 1,
  });
}

// Sikeres push utan: uj szerver verzio; szinkronizalt, ha kozben nem jott ujabb valtozas.
export async function markFuelLogSynced(
  db: SQLiteDatabase,
  id: string,
  version: number,
): Promise<void> {
  const pending = await hasEntryFor(db, 'FuelLog', id);
  await db.runAsync(
    'UPDATE fuel_log SET version = ?, synced = ? WHERE id = ?',
    version,
    pending ? 0 : 1,
    id,
  );
}

// Teljes ujraszinkron elott: a szinkronizalt sorok torlodnek, a fuggok maradnak.
export async function clearSyncedFuelLogs(db: SQLiteDatabase): Promise<void> {
  await db.runAsync(
    "DELETE FROM fuel_log WHERE id NOT IN (SELECT entityId FROM outbox WHERE entity = 'FuelLog')",
  );
}

// Az urlap adataibol a tabla oszlopai; a mertekegyseg az uzemanyagbol kovetkezik.
function toColumns(input: FuelLogInput) {
  return {
    date: input.date,
    mileage: input.mileage,
    quantity: input.quantity,
    unit: FUEL_UNIT_BY_TYPE[input.fuelType],
    cost: input.cost,
    fuelType: input.fuelType,
    fullTank: input.fullTank ? 1 : 0,
  };
}

async function insertRow(db: SQLiteDatabase, row: FuelLogRow): Promise<void> {
  await db.runAsync(
    `INSERT INTO fuel_log (id, vehicleId, createdByUserId, date, mileage, quantity, unit, cost,
       fuelType, fullTank, createdAt, clientUpdatedAt, version, deletedAt, synced)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       vehicleId = excluded.vehicleId, createdByUserId = excluded.createdByUserId,
       date = excluded.date, mileage = excluded.mileage, quantity = excluded.quantity,
       unit = excluded.unit, cost = excluded.cost, fuelType = excluded.fuelType,
       fullTank = excluded.fullTank, clientUpdatedAt = excluded.clientUpdatedAt,
       version = excluded.version, deletedAt = excluded.deletedAt, synced = excluded.synced`,
    row.id,
    row.vehicleId,
    row.createdByUserId,
    row.date,
    row.mileage,
    row.quantity,
    row.unit,
    row.cost,
    row.fuelType,
    row.fullTank,
    row.createdAt,
    row.clientUpdatedAt,
    row.version,
    row.deletedAt,
    row.synced,
  );
}
