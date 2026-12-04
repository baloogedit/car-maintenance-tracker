import {ValidateBy, type ValidationOptions} from 'class-validator';

import {isCommonPassword} from '../utils/common-password.util';

// DTO mezo-validator: elutasitja a gyakori jelszavakat (lasd common-passwords.constants.ts).
export function IsNotCommonPassword(validationOptions?: ValidationOptions): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isNotCommonPassword',
      validator: {
        validate: (value: unknown) => typeof value === 'string' && !isCommonPassword(value),
        defaultMessage: () => 'Ez a jelszó túl gyakori, könnyen kitalálható. Válassz másikat.',
      },
    },
    validationOptions,
  );
}
