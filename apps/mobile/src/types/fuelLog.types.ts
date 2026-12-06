import type {FuelType} from './vehicle.types';

// Ami tankolhato: a HYBRID jarmutipus, nem uzemanyag (benzint vagy aramot kap).
export type FuelLogFuelType = Exclude<FuelType, 'HYBRID'>;
export type FuelUnit = 'LITER' | 'KWH' | 'GALLON';

// Egy tankolas, ahogy a kepernyok latjak (a helyi SQLite-bol).
export interface FuelLog {
  id: string;
  vehicleId: string;
  createdByUserId: string;
  date: string; // ISO
  mileage: number;
  quantity: number; // liter, elektromosnal kWh
  unit: FuelUnit;
  cost: number; // RON
  fuelType: FuelLogFuelType;
  fullTank: boolean;
  createdAt: string;
  clientUpdatedAt: string;
  version: number | null; // null = meg sosem jart a szerveren
  synced: boolean; // false = van fel nem kuldott valtozasa
}

// Az urlap kimenete (a FuelLogSchema alakitja at).
export interface FuelLogInput {
  date: string; // ISO
  mileage: number;
  quantity: number;
  cost: number;
  fuelType: FuelLogFuelType;
  fullTank: boolean;
}
