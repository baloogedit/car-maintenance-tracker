import {Redirect, Stack} from 'expo-router';
import {useTranslation} from 'react-i18next';
import {ActivityIndicator, StyleSheet, View} from 'react-native';

import {useTheme} from '@/hooks/common/useTheme';
import {useAuthStore} from '@/store/useAuthStore';
import {useSyncStore} from '@/store/useSyncStore';
import {SyncInitializer} from '@/utils/providers/SyncInitializer';

// A bejelentkezett resz: a fulek, folottuk a jarmu adatlapja es az urlapok (modal).
// A SyncInitializer megnyitja a felhasznalo helyi adatbazisat; amig ez tart, toltojel.
export default function AppLayout() {
  const {t} = useTranslation();
  const status = useAuthStore((state) => state.status);
  const dbReady = useSyncStore((state) => state.dbReady);
  const theme = useTheme();

  if (status !== 'signedIn') {
    return <Redirect href="/login" />;
  }
  return (
    <>
      <SyncInitializer />
      {dbReady ? (
        <Stack>
          <Stack.Screen name="(tabs)" options={{headerShown: false}} />
          <Stack.Screen name="vehicle/[vehicleId]" options={{title: t('nav.vehicle')}} />
          <Stack.Screen
            name="vehicle-form"
            options={{presentation: 'modal', title: t('nav.newVehicle')}}
          />
          <Stack.Screen
            name="fuel-log-form"
            options={{presentation: 'modal', title: t('nav.newFuelLog')}}
          />
          <Stack.Screen name="add" options={{presentation: 'modal', title: t('nav.newEntry')}} />
        </Stack>
      ) : (
        <View style={[styles.loading, {backgroundColor: theme.background}]}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center'},
});
