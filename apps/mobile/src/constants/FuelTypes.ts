import type {FuelLogFuelType, FuelUnit} from '@/types/fuelLog.types';
import type {FuelType} from '@/types/vehicle.types';

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  GASOLINE: 'Benzin',
  DIESEL: 'Dízel',
  ELECTRIC: 'Elektromos',
  HYBRID: 'Hibrid',
  PLUGIN_HYBRID: 'Plug-in hibrid',
  LPG: 'Benzin + LPG',
};

export const FUEL_TYPES = Object.keys(FUEL_TYPE_LABELS) as FuelType[];

export const FUEL_TYPE_OPTIONS = FUEL_TYPES.map((value) => ({
  value,
  label: FUEL_TYPE_LABELS[value],
}));

// ---------- tankolas ----------

// Mit tankolt (a tankolasi listan rovid felirat; az LPG-s autonal LPG vagy benzin).
export const FUEL_LOG_TYPE_LABELS: Record<FuelLogFuelType, string> = {
  GASOLINE: 'Benzin',
  DIESEL: 'Dízel',
  LPG: 'LPG',
  ELECTRIC: 'Áram',
};

export const FUEL_LOG_TYPES = Object.keys(FUEL_LOG_TYPE_LABELS) as FuelLogFuelType[];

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

export const FUEL_UNIT_LABELS: Record<FuelUnit, string> = {
  LITER: 'l',
  KWH: 'kWh',
  GALLON: 'gal',
};
