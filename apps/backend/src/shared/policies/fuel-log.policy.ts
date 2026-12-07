import {FuelType} from '../enums/fuel-type.enum';
import {FuelUnit} from '../enums/fuel-unit.enum';

// Mit lehet tankolni egy jarmuba. A Vehicle.fuelType egyerteku (Edit dontese,
// 2026-11-03): az LPG-s auto benzinnel is megy, a plug-in hibrid benzint es
// aramot is kaphat, a sima (nem toltheto) hibrid csak benzint. A tankolasnal
// ezert kulon rogzitjuk, mit toltottek, hogy a fogyasztas uzemanyagonkent
// szamolhato legyen. A lista elso eleme az alapertelmezes (a mobil urlap ezt
// jeloli ki).
const FUEL_LOG_TYPES_BY_VEHICLE: Record<FuelType, readonly FuelType[]> = {
  [FuelType.GASOLINE]: [FuelType.GASOLINE],
  [FuelType.DIESEL]: [FuelType.DIESEL],
  [FuelType.ELECTRIC]: [FuelType.ELECTRIC],
  [FuelType.HYBRID]: [FuelType.GASOLINE],
  [FuelType.PLUGIN_HYBRID]: [FuelType.GASOLINE, FuelType.ELECTRIC],
  [FuelType.LPG]: [FuelType.LPG, FuelType.GASOLINE],
};

export function allowedFuelLogTypes(vehicleFuelType: string): readonly FuelType[] {
  return FUEL_LOG_TYPES_BY_VEHICLE[vehicleFuelType as FuelType] ?? [];
}

export function isFuelLogTypeAllowed(vehicleFuelType: string, fuelType: string): boolean {
  return allowedFuelLogTypes(vehicleFuelType).includes(fuelType as FuelType);
}

// A mennyiseg mertekegysege az uzemanyagbol kovetkezik, ezert a kliens nem kuldi.
export function fuelUnitOf(fuelType: FuelType): FuelUnit {
  return fuelType === FuelType.ELECTRIC ? FuelUnit.KWH : FuelUnit.LITER;
}
