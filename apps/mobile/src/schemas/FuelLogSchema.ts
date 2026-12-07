import {z} from 'zod';

import {FUEL_LOG_TYPES} from '@/constants/FuelTypes';
import {FUEL_LOG_MAX_COST, FUEL_LOG_MAX_QUANTITY} from '@/constants/validation.constants';
import {VALIDATION_MESSAGES as M} from '@/constants/validationMessages';
import {fromDateInput} from '@/utils/formatters';

// Legfeljebb ket tizedesjegy (a backend Decimal(.., 2) oszlopai miatt).
const hasTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;

// Tizedes szam szovegbol: a magyar billentyuzet vesszot ad, ezert azt is elfogadjuk.
const decimal = (min: number, max: number, message: string, maxMessage: string) =>
  z
    .string()
    .trim()
    .min(1, M.required)
    .transform((value) => Number(value.replace(',', '.')))
    .pipe(z.number(message).min(min, message).max(max, maxMessage).refine(hasTwoDecimals, message));

function endOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
}

export const FuelLogSchema = z.object({
  date: z
    .string()
    .trim()
    .min(1, M.required)
    .transform((value, ctx) => {
      const date = fromDateInput(value);
      if (!date) {
        ctx.addIssue({code: 'custom', message: M.date});
        return z.NEVER;
      }
      if (date > endOfToday()) {
        ctx.addIssue({code: 'custom', message: M.futureDate});
        return z.NEVER;
      }
      return date.toISOString();
    }),
  mileage: z
    .string()
    .trim()
    .min(1, M.required)
    .transform(Number)
    .pipe(z.number(M.mileage).int(M.mileage).min(0, M.mileage)),
  quantity: decimal(0.01, FUEL_LOG_MAX_QUANTITY, M.quantity, M.quantityMax),
  cost: decimal(0, FUEL_LOG_MAX_COST, M.cost, M.costMax),
  fuelType: z.enum(FUEL_LOG_TYPES),
  fullTank: z.boolean(),
});

export type FuelLogFormValues = z.input<typeof FuelLogSchema>;
export type FuelLogFormOutput = z.output<typeof FuelLogSchema>;
