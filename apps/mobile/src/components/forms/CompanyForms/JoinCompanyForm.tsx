import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {useJoinCompanyForm} from '@/hooks/company/useCompanyForms';

export function JoinCompanyForm() {
  const {t} = useTranslation();
  const {control, onSubmit, isSubmitting, serverError} = useJoinCompanyForm();
  return (
    <Card>
      <AppText variant="subtitle">{t('company.joinTitle')}</AppText>
      <FormInput
        control={control}
        name="joinCode"
        label={t('company.joinCode')}
        placeholder={t('company.joinCodePlaceholder')}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button title={t('company.join')} onPress={onSubmit} loading={isSubmitting} />
    </Card>
  );
}
