import type {FuelLogFuelType, FuelUnit} from '@/types/fuelLog.types';
import type {FuelType} from '@/types/vehicle.types';

// A feliratok a forditasban vannak: t(`fuelType.${kod}`), t(`fuelLogType.${kod}`), t(`unit.${kod}`).
export const FUEL_TYPES: FuelType[] = [
  'GASOLINE',
  'DIESEL',
  'ELECTRIC',
  'HYBRID',
  'PLUGIN_HYBRID',
  'LPG',
];

// ---------- tankolas ----------

// Mit tankolt (az LPG-s autonal LPG vagy benzin).
export const FUEL_LOG_TYPES: FuelLogFuelType[] = ['GASOLINE', 'DIESEL', 'LPG', 'ELECTRIC'];

// Ugyanaz, mint a backend shared/policies/fuel-log.policy.ts: mit lehet tankolni egy
// jarmuba. Az elso elem az alapertelmezes az urlapon.
export const FUEL_LOG_TYPES_BY_VEHICLE: Record<FuelType, FuelLogFuelType[]> = {
  GASOLINE: ['GASOLINE'],
  DIESEL: ['DIESEL'],
  ELECTRIC: ['ELECTRIC'],
  HYBRID: ['GASOLINE'],
  PLUGIN_HYBRID: ['GASOLINE', 'ELECTRIC'],
  LPG: ['LPG', 'GASOLINE'],
};

// A mertekegyseg az uzemanyagbol kovetkezik (a szerver is igy szamolja).
export const FUEL_UNIT_BY_TYPE: Record<FuelLogFuelType, FuelUnit> = {
  GASOLINE: 'LITER',
  DIESEL: 'LITER',
  LPG: 'LITER',
  ELECTRIC: 'KWH',
};
