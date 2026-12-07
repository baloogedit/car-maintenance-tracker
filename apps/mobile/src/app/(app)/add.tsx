import {Stack} from 'expo-router';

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
        <Stack.Screen options={{title: 'Melyik járműhöz?'}} />
        {vehicles.map((vehicle) => (
          <VehicleCard
            key={vehicle.id}
            vehicle={vehicle}
            onPress={() => openFuelLogForm(vehicle.id)}
          />
        ))}
        <Button title="Vissza" variant="secondary" onPress={backToChoose} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Stack.Screen options={{title: 'Új bejegyzés'}} />
      <EntryOption
        icon={{ios: 'car.fill', android: 'directions_car', web: 'directions_car'}}
        title="Jármű"
        description="Új autó felvétele."
        onPress={openVehicleForm}
      />
      <EntryOption
        icon={ENTRY_TYPE_ICONS.fuel}
        title="Tankolás"
        description={
          hasVehicles ? 'Tankolás vagy töltés egy járműhöz.' : 'Előbb vegyél fel egy járművet.'
        }
        onPress={hasVehicles ? chooseFuelLog : undefined}
      />
      <EntryOption icon={ENTRY_TYPE_ICONS.service} title="Szerviz" description="Hamarosan." />
      <EntryOption
        icon={ENTRY_TYPE_ICONS.insurance}
        title="Biztosítás, rovinieta"
        description="Hamarosan."
      />
      <AppText variant="muted">A bejegyzések a jármű adatlapján is felvehetők.</AppText>
    </ScreenContainer>
  );
}
