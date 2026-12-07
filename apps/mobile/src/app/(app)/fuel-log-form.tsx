import {Stack, useLocalSearchParams} from 'expo-router';

import {FuelLogForm} from '@/components/forms/FuelLogForms/FuelLogForm';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';

// Uj tankolas egy jarmuhoz (?vehicleId=...), vagy &id=... eseten a meglevo szerkesztese.
export default function FuelLogFormScreen() {
  const {vehicleId, id} = useLocalSearchParams<{vehicleId: string; id?: string}>();
  return (
    <ScreenContainer>
      <Stack.Screen options={{title: id ? 'Tankolás szerkesztése' : 'Új tankolás'}} />
      <FuelLogForm vehicleId={vehicleId} fuelLogId={id} />
    </ScreenContainer>
  );
}
