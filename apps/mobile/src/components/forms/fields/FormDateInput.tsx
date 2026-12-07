import {type Control, Controller, type FieldValues, type Path} from 'react-hook-form';

import {DateField, type DateFieldProps} from '@/components/molecules/fields/DateField';

interface FormDateInputProps<T extends FieldValues, TOut extends FieldValues = T> extends Omit<
  DateFieldProps,
  'value' | 'onChange' | 'error'
> {
  control: Control<T, unknown, TOut>;
  name: Path<T>;
}

// DateField a react-hook-form-hoz kotve (mint a FormInput a TextField-hez).
export function FormDateInput<T extends FieldValues, TOut extends FieldValues = T>({
  control,
  name,
  ...fieldProps
}: FormDateInputProps<T, TOut>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {value, onChange}, fieldState: {error}}) => (
        <DateField
          {...fieldProps}
          value={value as string}
          onChange={onChange}
          error={error?.message}
        />
      )}
    />
  );
}
