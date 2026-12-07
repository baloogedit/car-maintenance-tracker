import {Injectable} from '@nestjs/common';
import {Prisma} from '@prisma/client';

import {SyncEntity} from '../../../shared/enums/sync-entity.enum';
import {SyncErrorCode} from '../../../shared/enums/sync-error-code.enum';
import {SyncMutationStatus} from '../../../shared/enums/sync-mutation-status.enum';
import {JwtPayload} from '../../../shared/interfaces/jwt-payload.interface';
import {fuelUnitOf, isFuelLogTypeAllowed} from '../../../shared/policies/fuel-log.policy';
import {
  canEditEntry,
  canSeeVehicle,
  visibleVehiclesSql,
} from '../../../shared/policies/vehicle-access.policy';
import {validateDto} from '../../../shared/utils/validate-dto.util';
import {FuelLogSyncDataDto} from '../../dto/input/fuel-log-sync-data.dto';
import {SyncChangeDto} from '../../dto/output/sync-change.dto';
import {toFuelLogSyncChange} from '../../mapper/fuel-log-sync.mapper';
import {
  ExistingSyncRow,
  SyncDb,
  SyncEntityHandler,
  SyncInsertRejection,
  SyncPulledRow,
  SyncPullRange,
  SyncWriteContext,
} from '../sync-entity-handler.interface';
import {FuelLogSyncRow} from './fuel-log-sync-row.interface';

// A FuelLog (alias: f) oszlopai a jarmu (alias: v) jogosultsagi mezoivel egyutt.
const FUEL_LOG_COLUMNS = Prisma.sql`
  f.id, f.vehicleId, f.createdByUserId, f.date, f.mileage, f.quantity, f.unit, f.cost,
  f.fuelType, f.fullTank, f.clientUpdatedAt, f.deletedAt, f.lastModifiedByDeviceId,
  f.created_at AS createdAt, CAST(f.version AS bigint) AS version,
  v.ownerUserId, v.companyId, v.fuelType AS vehicleFuelType`;

const WRONG_FUEL_TYPE = 'Ehhez a jarmuhoz ez az uzemanyag nem rogzitheto.';

// A tankolas a jarmuve alatt el: a lathatosag a jarmutol fugg, a szerkesztes a
// bejegyzes szerzojetol (canEditEntry), mint a REST vegpontokon.
@Injectable()
export class FuelLogSyncHandler implements SyncEntityHandler<FuelLogSyncDataDto> {
  readonly entity = SyncEntity.FuelLog;

  parseData(data: Record<string, unknown>) {
    return validateDto(FuelLogSyncDataDto, data);
  }

  async findExisting(db: SyncDb, user: JwtPayload, id: string): Promise<ExistingSyncRow | null> {
    const row = await this.findRow(db, id);
    if (!row) return null;
    let denied: ExistingSyncRow['denied'] = null;
    if (!canSeeVehicle(user, row)) denied = SyncErrorCode.NOT_FOUND;
    else if (!canEditEntry(user, row, row)) denied = SyncErrorCode.FORBIDDEN;
    return {
      version: row.version,
      clientUpdatedAt: row.clientUpdatedAt,
      lastModifiedByDeviceId: row.lastModifiedByDeviceId,
      deletedAt: row.deletedAt,
      denied,
    };
  }

  // A szulo jarmu allapota donti el, hogy beszurhato-e:
  //   - meg nincs a szerveren (offline felvett jarmu, ami meg nem ment fel) -> DEFERRED
  //   - nem lathato -> NOT_FOUND; torolt -> REJECTED_STALE (a tankolas vele egyutt torolt)
  //   - az uzemanyag nem illik a jarmuhoz -> VALIDATION_FAILED
  async checkInsert(
    db: SyncDb,
    user: JwtPayload,
    data: FuelLogSyncDataDto,
  ): Promise<SyncInsertRejection | null> {
    const vehicle = await db.vehicle.findUnique({
      where: {id: data.vehicleId},
      select: {ownerUserId: true, companyId: true, fuelType: true, deletedAt: true},
    });
    if (!vehicle) return {status: SyncMutationStatus.DEFERRED};
    if (!canSeeVehicle(user, vehicle)) {
      return invalid(SyncErrorCode.NOT_FOUND, 'A jarmu nem talalhato.');
    }
    if (vehicle.deletedAt) return {status: SyncMutationStatus.REJECTED_STALE};
    if (!isFuelLogTypeAllowed(vehicle.fuelType, data.fuelType)) {
      return invalid(SyncErrorCode.VALIDATION_FAILED, WRONG_FUEL_TYPE);
    }
    return null;
  }

  // Modositasnal a jarmu nem csereldhet, es az uzemanyagnak a jarmuhoz kell illenie.
  async checkUpdate(
    db: SyncDb,
    id: string,
    data: FuelLogSyncDataDto,
  ): Promise<SyncInsertRejection | null> {
    const row = await this.findRow(db, id);
    if (!row) return null;
    if (row.vehicleId !== data.vehicleId) {
      return invalid(
        SyncErrorCode.VALIDATION_FAILED,
        'A tankolas nem helyezheto at masik jarmure.',
      );
    }
    if (!isFuelLogTypeAllowed(row.vehicleFuelType, data.fuelType)) {
      return invalid(SyncErrorCode.VALIDATION_FAILED, WRONG_FUEL_TYPE);
    }
    return null;
  }

  async insert(db: SyncDb, ctx: SyncWriteContext, id: string, data: FuelLogSyncDataDto) {
    await db.fuelLog.create({
      data: {
        id,
        vehicleId: data.vehicleId,
        createdByUserId: ctx.user.sub,
        ...toFuelLogFields(data),
        clientUpdatedAt: ctx.effectiveUpdatedAt,
        lastModifiedByDeviceId: ctx.deviceId,
      },
    });
  }

  // A jarmu es a szerzo nem modosul (a vehicleId-t a checkUpdate mar ellenorizte).
  async update(db: SyncDb, ctx: SyncWriteContext, id: string, data: FuelLogSyncDataDto) {
    await db.fuelLog.update({
      where: {id},
      data: {
        ...toFuelLogFields(data),
        clientUpdatedAt: ctx.effectiveUpdatedAt,
        lastModifiedByDeviceId: ctx.deviceId,
      },
    });
  }

  async softDelete(db: SyncDb, ctx: SyncWriteContext, id: string) {
    await db.fuelLog.update({
      where: {id},
      data: {
        deletedAt: ctx.effectiveUpdatedAt,
        clientUpdatedAt: ctx.effectiveUpdatedAt,
        lastModifiedByDeviceId: ctx.deviceId,
      },
    });
  }

  async findChange(db: SyncDb, id: string): Promise<SyncChangeDto | null> {
    const row = await this.findRow(db, id);
    return row ? toFuelLogSyncChange(row) : null;
  }

  // A lathatosag a jarmuvon at (JOIN), ugyanazzal a feltetellel, mint a jarmuveknel;
  // a torolt jarmuvek tankolasai is jonnek, hogy a tombstone-ok eljussanak a kliensre.
  async pull(db: SyncDb, user: JwtPayload, range: SyncPullRange): Promise<SyncPulledRow[]> {
    const rows = await db.$queryRaw<FuelLogSyncRow[]>`
      SELECT TOP (${range.take}) ${FUEL_LOG_COLUMNS}
      FROM [dbo].[FuelLog] f
      JOIN [dbo].[Vehicle] v ON v.id = f.vehicleId
      WHERE f.version > CAST(${range.since} AS binary(8))
        AND f.version < CAST(${range.upper} AS binary(8))
        AND ${visibleVehiclesSql(user)}
      ORDER BY f.version`;
    return rows.map((row) => ({
      entity: this.entity,
      version: row.version,
      change: toFuelLogSyncChange(row),
    }));
  }

  private async findRow(db: SyncDb, id: string): Promise<FuelLogSyncRow | null> {
    const rows = await db.$queryRaw<FuelLogSyncRow[]>`
      SELECT ${FUEL_LOG_COLUMNS}
      FROM [dbo].[FuelLog] f
      JOIN [dbo].[Vehicle] v ON v.id = f.vehicleId
      WHERE f.id = ${id}`;
    return rows[0] ?? null;
  }
}

// Az UPSERT a teljes sort kuldi; a mertekegyseg az uzemanyagbol kovetkezik.
function toFuelLogFields(data: FuelLogSyncDataDto) {
  return {
    date: data.date,
    mileage: data.mileage,
    quantity: data.quantity,
    cost: data.cost,
    fuelType: data.fuelType,
    unit: fuelUnitOf(data.fuelType),
    fullTank: data.fullTank ?? true,
  };
}

function invalid(code: SyncErrorCode, message: string): SyncInsertRejection {
  return {status: SyncMutationStatus.REJECTED_INVALID, error: {code, message}};
}
