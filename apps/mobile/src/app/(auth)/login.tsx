import {router} from 'expo-router';
import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {UserLoginForm} from '@/components/forms/UserForms/UserLoginForm';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';

export default function LoginScreen() {
  const {t} = useTranslation();
  return (
    <ScreenContainer>
      <AppText variant="muted">{t('auth.loginIntro')}</AppText>
      <UserLoginForm />
      <Button
        title={t('auth.createAccount')}
        variant="secondary"
        onPress={() => router.push('/register')}
      />
    </ScreenContainer>
  );
}
