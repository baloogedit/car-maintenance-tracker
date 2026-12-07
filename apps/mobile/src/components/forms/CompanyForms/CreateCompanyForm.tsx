import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormInput} from '@/components/forms/fields/FormInput';
import {useCreateCompanyForm} from '@/hooks/company/useCompanyForms';

export function CreateCompanyForm() {
  const {control, setFocus, onSubmit, isSubmitting, serverError} = useCreateCompanyForm();
  return (
    <Card>
      <AppText variant="subtitle">Új cég létrehozása</AppText>
      <FormInput
        control={control}
        name="name"
        label="Cégnév"
        placeholder="pl. Gyors Futár Bt."
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('taxId')}
      />
      <FormInput
        control={control}
        name="taxId"
        label="Adószám (nem kötelező)"
        placeholder="pl. RO12345678"
        autoCapitalize="characters"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <ErrorText message={serverError} />
      <Button
        title="Cég létrehozása"
        variant="secondary"
        onPress={onSubmit}
        loading={isSubmitting}
      />
    </Card>
  );
}
