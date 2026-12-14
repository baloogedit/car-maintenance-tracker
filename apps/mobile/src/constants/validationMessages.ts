import type {ParseKeys} from 'i18next';

// A zod semak hibauzenetei: forditasi kulcsok, nem szovegek. A szoveget a FormInput
// keresi ki a beallitott nyelven (i18n/locales/*.ts, validation resz), a korlatokat
// (pl. {{passwordMin}}) az i18n.ts defaultVariables-e tolti ki.
export const VALIDATION_MESSAGES = {
  required: 'validation.required',
  email: 'validation.email',
  passwordMin: 'validation.passwordMin',
  passwordTooLong: 'validation.passwordTooLong',
  tooLong: 'validation.tooLong',
  year: 'validation.year',
  mileage: 'validation.mileage',
  vin: 'validation.vin',
  date: 'validation.date',
  futureDate: 'validation.futureDate',
  quantity: 'validation.quantity',
  quantityMax: 'validation.quantityMax',
  cost: 'validation.cost',
  costMax: 'validation.costMax',
} as const satisfies Record<string, ParseKeys>;
