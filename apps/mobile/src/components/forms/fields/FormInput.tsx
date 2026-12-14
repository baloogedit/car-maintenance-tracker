import {type Control, Controller, type FieldValues, type Path} from 'react-hook-form';

import {TextField, type TextFieldProps} from '@/components/molecules/fields/TextField';
import {useTranslateKey} from '@/i18n/i18n';

interface FormInputProps<T extends FieldValues, TOut extends FieldValues = T> extends Omit<
  TextFieldProps,
  'value' | 'error' | 'ref'
> {
  // a harmadik tipusparameter a zod altal atalakitott (bekuldott) ertekek tipusa
  control: Control<T, unknown, TOut>;
  name: Path<T>;
}

// TextField a react-hook-form-hoz kotve: az erteket es a hibat a form kezeli.
// A zod hibauzenete egy forditasi kulcs (pl. 'validation.required'), itt lesz belole szoveg.
// A ref-et is atadjuk, igy a form setFocus('mezo') hivasa a mezore teszi a kurzort.
export function FormInput<T extends FieldValues, TOut extends FieldValues = T>({
  control,
  name,
  ...fieldProps
}: FormInputProps<T, TOut>) {
  const translateKey = useTranslateKey();
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {value, onChange, onBlur, ref}, fieldState: {error}}) => (
        <TextField
          {...fieldProps}
          ref={ref}
          value={value as string}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message ? translateKey(error.message) : undefined}
        />
      )}
    />
  );
}
