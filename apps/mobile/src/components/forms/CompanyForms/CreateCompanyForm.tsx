import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {useCreateCompanyForm} from '@/hooks/company/useCompanyForms';

export function CreateCompanyForm() {
  const {t} = useTranslation();
  const {control, setFocus, onSubmit, isSubmitting, serverError} = useCreateCompanyForm();
  return (
    <Card>
      <AppText variant="subtitle">{t('company.createTitle')}</AppText>
      <FormInput
        control={control}
        name="name"
        label={t('company.name')}
        placeholder={t('common.example', {value: t('company.namePlaceholder')})}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('taxId')}
      />
      <FormInput
        control={control}
        name="taxId"
        label={t('common.optional', {label: t('company.taxId')})}
        placeholder={t('common.example', {value: 'RO12345678'})}
        autoCapitalize="characters"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button
        title={t('company.create')}
        variant="secondary"
        onPress={onSubmit}
        loading={isSubmitting}
      />
    </Card>
  );
}
