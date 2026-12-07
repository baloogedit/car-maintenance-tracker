import {Prisma} from '@prisma/client';

// A FuelLog sor a nyers SQL lekerdezesbol ($queryRaw), a jarmuvevel osszekapcsolva:
// a jogosultsagi donteshez a jarmu tulajdonosa es cege, a fuelType ellenorzeshez a
// jarmu tipusa is kell. A version CAST(version AS bigint)-kent jon.
export interface FuelLogSyncRow {
  id: string;
  vehicleId: string;
  createdByUserId: string;
  date: Date;
  mileage: number;
  quantity: Prisma.Decimal;
  unit: string;
  cost: Prisma.Decimal;
  fuelType: string;
  fullTank: boolean;
  clientUpdatedAt: Date;
  deletedAt: Date | null;
  lastModifiedByDeviceId: string | null;
  createdAt: Date;
  version: bigint;
  // a jarmubol
  ownerUserId: string;
  companyId: string | null;
  vehicleFuelType: string;
}
