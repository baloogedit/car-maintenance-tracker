import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {PASSWORD_MIN_LENGTH} from '@/constants/validation.constants';
import {useRegistrationForm} from '@/hooks/user/useRegistrationForm';

const NEXT = {returnKeyType: 'next', submitBehavior: 'submit'} as const;

export function UserRegistrationForm() {
  const {control, setFocus, onSubmit, isSubmitting, serverError} = useRegistrationForm();
  return (
    <>
      <FormInput
        control={control}
        name="firstName"
        label="Keresztnév"
        autoComplete="given-name"
        {...NEXT}
        onSubmitEditing={() => setFocus('lastName')}
      />
      <FormInput
        control={control}
        name="lastName"
        label="Vezetéknév (nem kötelező)"
        autoComplete="family-name"
        {...NEXT}
        onSubmitEditing={() => setFocus('email')}
      />
      <FormInput
        control={control}
        name="email"
        label="E-mail"
        placeholder="nev@pelda.hu"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        {...NEXT}
        onSubmitEditing={() => setFocus('password')}
      />
      <FormInput
        control={control}
        name="password"
        label="Jelszó"
        placeholder={`legalább ${PASSWORD_MIN_LENGTH} karakter`}
        secureTextEntry
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button title="Regisztráció" onPress={onSubmit} loading={isSubmitting} />
    </>
  );
}
