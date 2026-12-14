import {ValidationError} from 'class-validator';

// Egy hibas mezo a VALIDATION_FAILED valaszban. A rules a megsertett szabalyok
// class-validator neve (pl. isEmail, minLength, isNotCommonPassword): a kliens
// ezekbol tud sajat nyelvu uzenetet adni.
export interface FieldError {
  field: string;
  rules: string[];
}

// A beagyazott DTO-k (pl. mutations.0.data) hibait is kigyujti, ponttal osszefuzott utvonallal.
export function toFieldErrors(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((e) => {
    const field = parent ? `${parent}.${e.property}` : e.property;
    const own: FieldError[] = e.constraints ? [{field, rules: Object.keys(e.constraints)}] : [];
    return [...own, ...toFieldErrors(e.children ?? [], field)];
  });
}

// A szabalyok szoveges uzenetei (fejlesztoi segitseg, a message mezobe).
export function collectMessages(errors: ValidationError[]): string[] {
  return errors.flatMap((e) => [
    ...Object.values(e.constraints ?? {}),
    ...collectMessages(e.children ?? []),
  ]);
}
