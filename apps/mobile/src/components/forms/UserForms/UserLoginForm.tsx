import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {useLoginForm} from '@/hooks/user/useLoginForm';

export function UserLoginForm() {
  const {control, setFocus, onSubmit, isSubmitting, serverError} = useLoginForm();
  return (
    <>
      <FormInput
        control={control}
        name="email"
        label="E-mail"
        placeholder="nev@pelda.hu"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('password')}
      />
      <FormInput
        control={control}
        name="password"
        label="Jelszó"
        secureTextEntry
        autoComplete="password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button title="Belépés" onPress={onSubmit} loading={isSubmitting} />
    </>
  );
}
