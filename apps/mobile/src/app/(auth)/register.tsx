import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {UserRegistrationForm} from '@/components/forms/UserForms/UserRegistrationForm';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';

export default function RegisterScreen() {
  const {t} = useTranslation();
  return (
    <ScreenContainer>
      <AppText variant="muted">{t('auth.registerIntro')}</AppText>
      <UserRegistrationForm />
    </ScreenContainer>
  );
}
