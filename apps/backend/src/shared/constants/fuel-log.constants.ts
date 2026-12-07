import {FuelType} from '../enums/fuel-type.enum';

// A tankolas mezoinek korlatai (a DTO-k es a Swagger is ezeket hasznalja).
// A felso korlatok jocskan a valos ertekek folott vannak; csak az elgepelest
// (pl. egy nullaval tobb) es az oszlop tulcsordulasat fogjak meg.
export const FUEL_LOG_DECIMAL_PLACES = 2;
export const FUEL_LOG_MIN_QUANTITY = 0.01;
export const FUEL_LOG_MAX_QUANTITY = 2000; // liter vagy kWh
export const FUEL_LOG_MAX_COST = 100000; // RON

// Ami tankolhato: a HYBRID es a PLUGIN_HYBRID jarmutipus, nem uzemanyag
// (a HYBRID csak benzint, a PLUGIN_HYBRID benzint vagy aramot kaphat)
export const FUEL_LOG_FUEL_TYPES = [
  FuelType.GASOLINE,
  FuelType.DIESEL,
  FuelType.LPG,
  FuelType.ELECTRIC,
] as const;
