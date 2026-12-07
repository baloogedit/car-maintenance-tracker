import {FuelType} from '../enums/fuel-type.enum';
import {FuelUnit} from '../enums/fuel-unit.enum';
import {allowedFuelLogTypes, fuelUnitOf, isFuelLogTypeAllowed} from './fuel-log.policy';

describe('fuel-log.policy', () => {
  it('LPG-s autoba LPG es benzin is tankolhato, dizel nem', () => {
    expect(isFuelLogTypeAllowed(FuelType.LPG, FuelType.LPG)).toBe(true);
    expect(isFuelLogTypeAllowed(FuelType.LPG, FuelType.GASOLINE)).toBe(true);
    expect(isFuelLogTypeAllowed(FuelType.LPG, FuelType.DIESEL)).toBe(false);
  });

  it('sima hibridbe csak benzin, plug-in hibridbe benzin es aram, LPG egyikbe sem', () => {
    expect(allowedFuelLogTypes(FuelType.HYBRID)).toEqual([FuelType.GASOLINE]);
    expect(isFuelLogTypeAllowed(FuelType.HYBRID, FuelType.ELECTRIC)).toBe(false);
    expect(allowedFuelLogTypes(FuelType.PLUGIN_HYBRID)).toEqual([
      FuelType.GASOLINE,
      FuelType.ELECTRIC,
    ]);
    expect(isFuelLogTypeAllowed(FuelType.PLUGIN_HYBRID, FuelType.LPG)).toBe(false);
  });

  it('egyuzemanyagu jarmunel csak a sajat tipusa', () => {
    expect(allowedFuelLogTypes(FuelType.DIESEL)).toEqual([FuelType.DIESEL]);
    expect(isFuelLogTypeAllowed(FuelType.GASOLINE, FuelType.DIESEL)).toBe(false);
    expect(isFuelLogTypeAllowed(FuelType.ELECTRIC, FuelType.GASOLINE)).toBe(false);
  });

  it('ismeretlen jarmu tipusnal semmi sem engedelyezett', () => {
    expect(allowedFuelLogTypes('UNKNOWN')).toEqual([]);
  });

  it('a mertekegyseg: aram = kWh, minden mas liter', () => {
    expect(fuelUnitOf(FuelType.ELECTRIC)).toBe(FuelUnit.KWH);
    expect(fuelUnitOf(FuelType.LPG)).toBe(FuelUnit.LITER);
    expect(fuelUnitOf(FuelType.DIESEL)).toBe(FuelUnit.LITER);
  });
});
