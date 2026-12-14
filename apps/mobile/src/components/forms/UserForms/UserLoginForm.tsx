import {useTranslation} from 'react-i18next';

import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {useLoginForm} from '@/hooks/user/useLoginForm';

export function UserLoginForm() {
  const {t} = useTranslation();
  const {control, setFocus, onSubmit, isSubmitting, serverError} = useLoginForm();
  return (
    <>
      <FormInput
        control={control}
        name="email"
        label={t('common.email')}
        placeholder={t('common.emailPlaceholder')}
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
        label={t('common.password')}
        secureTextEntry
        autoComplete="password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button title={t('auth.login')} onPress={onSubmit} loading={isSubmitting} />
    </>
  );
}
