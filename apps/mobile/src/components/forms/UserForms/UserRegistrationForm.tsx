import {useTranslation} from 'react-i18next';

import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {useRegistrationForm} from '@/hooks/user/useRegistrationForm';

const NEXT = {returnKeyType: 'next', submitBehavior: 'submit'} as const;

export function UserRegistrationForm() {
  const {t} = useTranslation();
  const {control, setFocus, onSubmit, isSubmitting, serverError} = useRegistrationForm();
  return (
    <>
      <FormInput
        control={control}
        name="firstName"
        label={t('auth.firstName')}
        autoComplete="given-name"
        {...NEXT}
        onSubmitEditing={() => setFocus('lastName')}
      />
      <FormInput
        control={control}
        name="lastName"
        label={t('common.optional', {label: t('auth.lastName')})}
        autoComplete="family-name"
        {...NEXT}
        onSubmitEditing={() => setFocus('email')}
      />
      <FormInput
        control={control}
        name="email"
        label={t('common.email')}
        placeholder={t('common.emailPlaceholder')}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        {...NEXT}
        onSubmitEditing={() => setFocus('password')}
      />
      <FormInput
        control={control}
        name="password"
        label={t('common.password')}
        placeholder={t('auth.passwordPlaceholder')}
        secureTextEntry
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button title={t('auth.register')} onPress={onSubmit} loading={isSubmitting} />
    </>
  );
}
