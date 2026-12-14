import {Stack, useLocalSearchParams} from 'expo-router';
import {useTranslation} from 'react-i18next';

import {FuelLogForm} from '@/components/forms/FuelLogForms/FuelLogForm';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';

// Uj tankolas egy jarmuhoz (?vehicleId=...), vagy &id=... eseten a meglevo szerkesztese.
export default function FuelLogFormScreen() {
  const {t} = useTranslation();
  const {vehicleId, id} = useLocalSearchParams<{vehicleId: string; id?: string}>();
  return (
    <ScreenContainer>
      <Stack.Screen options={{title: id ? t('nav.editFuelLog') : t('nav.newFuelLog')}} />
      <FuelLogForm vehicleId={vehicleId} fuelLogId={id} />
    </ScreenContainer>
  );
}
