import {FuelLog} from '@prisma/client';

import {FuelLogResponseDto} from '../dto/output/fuel-log-response.dto';

// Prisma FuelLog -> valasz. A Decimal mezok szamma alakulnak, hogy a JSON-ban
// is szamkent menjenek (a Decimal kulonben szovegkent szerializalodna).
export function toFuelLogResponse(log: FuelLog): FuelLogResponseDto {
  return {
    id: log.id,
    vehicleId: log.vehicleId,
    createdByUserId: log.createdByUserId,
    date: log.date,
    mileage: log.mileage,
    quantity: log.quantity.toNumber(),
    unit: log.unit,
    cost: log.cost.toNumber(),
    fuelType: log.fuelType,
    fullTank: log.fullTank,
    clientUpdatedAt: log.clientUpdatedAt,
    createdAt: log.createdAt,
    updatedAt: log.updatedAt,
  };
}
