import {SyncChangeDto} from '../dto/output/sync-change.dto';
import {FuelLogSyncRow} from '../handlers/fuel-log/fuel-log-sync-row.interface';

// FuelLog sor -> pull valtozas. Tombstone-nal csak az azonosito mezok mennek.
// A Decimal mezok szamkent, mint a REST valaszban.
export function toFuelLogSyncChange(row: FuelLogSyncRow): SyncChangeDto {
  const change: SyncChangeDto = {
    id: row.id,
    version: Number(row.version),
    clientUpdatedAt: row.clientUpdatedAt,
    deletedAt: row.deletedAt,
  };
  if (row.deletedAt) return change;
  change.data = {
    vehicleId: row.vehicleId,
    createdByUserId: row.createdByUserId,
    date: row.date,
    mileage: row.mileage,
    quantity: Number(row.quantity),
    unit: row.unit,
    cost: Number(row.cost),
    fuelType: row.fuelType,
    fullTank: row.fullTank,
    createdAt: row.createdAt,
  };
  return change;
}
