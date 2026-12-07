import {
  FUEL_LOG_MAX_COST,
  FUEL_LOG_MAX_QUANTITY,
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  VEHICLE_MAX_YEAR,
  VEHICLE_MIN_YEAR,
  VIN_LENGTH,
} from './validation.constants';

export const VALIDATION_MESSAGES = {
  required: 'Kötelező mező.',
  email: 'Érvénytelen e-mail cím.',
  passwordMin: `A jelszó legalább ${PASSWORD_MIN_LENGTH} karakter legyen.`,
  passwordTooLong: `A jelszó túl hosszú (legfeljebb ${PASSWORD_MAX_BYTES} bájt, ékezetes betűből kevesebb fér bele).`,
  tooLong: 'Túl hosszú.',
  year: `Az évjárat ${VEHICLE_MIN_YEAR} és ${VEHICLE_MAX_YEAR} közé essen.`,
  mileage: 'A km-óra állás nem negatív egész szám.',
  vin: `Az alvázszám pontosan ${VIN_LENGTH} karakter.`,
  date: 'Dátum ÉÉÉÉ-HH-NN alakban, pl. 2026-12-04.',
  futureDate: 'A dátum nem lehet a jövőben.',
  quantity: 'Pozitív szám, legfeljebb 2 tizedesjegy.',
  quantityMax: `Legfeljebb ${FUEL_LOG_MAX_QUANTITY} lehet.`,
  cost: 'Nem negatív szám, legfeljebb 2 tizedesjegy.',
  costMax: `Legfeljebb ${FUEL_LOG_MAX_COST} RON lehet.`,
} as const;
