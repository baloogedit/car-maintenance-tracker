import {Stack} from 'expo-router';
import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {EntryOption} from '@/components/molecules/entry/EntryOption';
import {VehicleCard} from '@/components/molecules/vehicle/VehicleCard';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';
import {ENTRY_TYPE_ICONS} from '@/constants/EntryTypes';
import {useAddEntry} from '@/hooks/entry/useAddEntry';

// A kozepso + ful ablaka: mit szeretnel felvenni. Uj bejegyzesfajta (szerviz,
// biztositas) itt egy EntryOption sor lesz, ami a sajat urlapjat nyitja.
export default function AddEntryScreen() {
  const {t} = useTranslation();
  const {
    step,
    vehicles,
    hasVehicles,
    openVehicleForm,
    chooseFuelLog,
    openFuelLogForm,
    backToChoose,
  } = useAddEntry();

  if (step === 'pickVehicle') {
    return (
      <ScreenContainer>
        <Stack.Screen options={{title: t('nav.pickVehicle')}} />
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            onPress={() => openFuelLogForm(vehicle.id)}
          />
        ))}
        <Button title={t('addEntry.back')} variant="secondary" onPress={backToChoose} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Stack.Screen options={{title: t('nav.newEntry')}} />
      <EntryOption
        icon={{ios: 'car.fill', android: 'directions_car', web: 'directions_car'}}
        title={t('addEntry.vehicle')}
        description={t('addEntry.vehicleText')}
        onPress={openVehicleForm}
      />
      <EntryOption
        icon={ENTRY_TYPE_ICONS.fuel}
        title={t('addEntry.fuelLog')}
        description={hasVehicles ? t('addEntry.fuelLogText') : t('addEntry.fuelLogNoVehicle')}
        onPress={hasVehicles ? chooseFuelLog : undefined}
      />
      <EntryOption
        icon={ENTRY_TYPE_ICONS.service}
        title={t('addEntry.service')}
        description={t('addEntry.soon')}
      />
      <EntryOption
        icon={ENTRY_TYPE_ICONS.insurance}
        title={t('addEntry.insurance')}
        description={t('addEntry.soon')}
      />
      <AppText variant="muted">{t('addEntry.hint')}</AppText>
    </ScreenContainer>
  );
}
