import {Stack, useLocalSearchParams} from 'expo-router';
import {useTranslation} from 'react-i18next';

import {VehicleForm} from '@/components/forms/VehicleForms/VehicleForm';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';

// Uj jarmu, vagy ?id=... eseten a meglevo szerkesztese (modalkent nyilik).
export default function VehicleFormScreen() {
  const {t} = useTranslation();
  const {id} = useLocalSearchParams<{id?: string}>();
  return (
    <ScreenContainer>
      <Stack.Screen options={{title: id ? t('nav.editVehicle') : t('nav.newVehicle')}} />
      <VehicleForm vehicleId={id} />
    </ScreenContainer>
  );
}
