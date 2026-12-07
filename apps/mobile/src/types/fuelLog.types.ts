import type {FuelType} from './vehicle.types';

// Ami tankolhato: a HYBRID es a PLUGIN_HYBRID jarmutipus, nem uzemanyag
// (a HYBRID csak benzint, a PLUGIN_HYBRID benzint vagy aramot kaphat)
export type FuelLogFuelType = Exclude<FuelType, 'HYBRID' | 'PLUGIN_HYBRID'>;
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
