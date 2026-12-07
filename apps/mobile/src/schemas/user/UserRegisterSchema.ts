import {z} from 'zod';

import {PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH} from '@/constants/validation.constants';
import {VALIDATION_MESSAGES as M} from '@/constants/validationMessages';
import {optionalText, utf8Length} from '@/schemas/common/schemaUtils';

export const UserRegisterSchema = z.object({
  firstName: z.string().trim().min(1, M.required),
  lastName: optionalText(),
  email: z.string().trim().min(1, M.required).pipe(z.email(M.email)),
  // ugyanaz a szabaly, mint a backend RegisterDto-jaban: hossz + legfeljebb 72 bajt
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, M.passwordMin)
    .refine((value) => utf8Length(value) <= PASSWORD_MAX_BYTES, M.passwordTooLong),
});

export type UserRegisterValues = z.input<typeof UserRegisterSchema>;
