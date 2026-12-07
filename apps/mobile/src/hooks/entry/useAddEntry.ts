import {router} from 'expo-router';
import {useCallback, useState} from 'react';

import {listVehicles} from '@/db/repositories/vehicleRepository';
import {useLocalQuery} from '@/hooks/sync/useLocalQuery';

type Step = 'choose' | 'pickVehicle';

// Az "Uj bejegyzes" ablak (kozepso + ful) logikaja. A tankolashoz eloszor jarmu
// kell: ha csak egy van, rogton az urlap nyilik, kulonben egy jarmuvalaszto.
// A replace miatt az urlapbol visszalepve nem ez az ablak jon vissza.
export function useAddEntry() {
  const {data: vehicles} = useLocalQuery(listVehicles);
  const [step, setStep] = useState<Step>('choose');

  const openVehicleForm = useCallback(() => router.replace('/vehicle-form'), []);

  const openFuelLogForm = useCallback((vehicleId: string) => {
    router.replace({pathname: '/fuel-log-form', params: {vehicleId}});
  }, []);

  const chooseFuelLog = useCallback(() => {
    const list = vehicles ?? [];
    if (list.length === 1) {
      openFuelLogForm(list[0].id);
    } else {
      setStep('pickVehicle');
    }
  }, [vehicles, openFuelLogForm]);

  return {
    step,
    vehicles: vehicles ?? [],
    hasVehicles: (vehicles ?? []).length > 0,
    openVehicleForm,
    chooseFuelLog,
    openFuelLogForm,
    backToChoose: () => setStep('choose'),
  };
}
