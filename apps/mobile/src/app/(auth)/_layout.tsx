import {Redirect, Stack} from 'expo-router';
import {useTranslation} from 'react-i18next';

import {useAuthStore} from '@/store/useAuthStore';

// Belepve nincs itt keresnivalo: irany a fooldal.
export default function AuthLayout() {
  const {t} = useTranslation();
  const status = useAuthStore((state) => state.status);
  if (status === 'signedIn') {
    return <Redirect href="/" />;
  }
  return (
    <Stack>
      <Stack.Screen name="login" options={{title: t('nav.login')}} />
      <Stack.Screen name="register" options={{title: t('nav.register')}} />
    </Stack>
  );
}
