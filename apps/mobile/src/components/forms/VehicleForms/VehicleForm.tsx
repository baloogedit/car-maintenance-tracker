import {StyleSheet, View} from 'react-native';

import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormChoiceChips} from '@/components/forms/fields/FormChoiceChips';
import {FormInput} from '@/components/forms/fields/FormInput';
import {FormSwitch} from '@/components/forms/fields/FormSwitch';
import {FUEL_TYPE_OPTIONS} from '@/constants/FuelTypes';
import {Spacing} from '@/constants/theme';
import {VIN_LENGTH} from '@/constants/validation.constants';
import {useVehicleForm} from '@/hooks/vehicle/useVehicleForm';

// A "Kovetkezo" gomb a billentyuzeten a kovetkezo mezore ugrik, a billentyuzet nyitva marad.
const NEXT = {returnKeyType: 'next', submitBehavior: 'submit'} as const;

export function VehicleForm({vehicleId}: {vehicleId?: string}) {
  const {control, setFocus, onSubmit, isSubmitting, serverError, showCompanySwitch} =
    useVehicleForm(vehicleId);

  return (
    <>
      <FormInput
        control={control}
        name="make"
        label="Márka"
        placeholder="pl. Volkswagen"
        {...NEXT}
        onSubmitEditing={() => setFocus('model')}
      />
      <FormInput
        control={control}
        name="model"
        label="Modell"
        placeholder="pl. Golf"
        {...NEXT}
        onSubmitEditing={() => setFocus('year')}
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="year"
            label="Évjárat"
            placeholder="pl. 2016"
            keyboardType="number-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('currentMileage')}
          />
        </View>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="currentMileage"
            label="Km-óra állás"
            placeholder="pl. 182000"
            keyboardType="number-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('licensePlate')}
          />
        </View>
      </View>
      <FormInput
        control={control}
        name="licensePlate"
        label="Rendszám (nem kötelező)"
        placeholder="pl. B-123-ABC"
        autoCapitalize="characters"
        {...NEXT}
        onSubmitEditing={() => setFocus('engineType')}
      />
      <FormChoiceChips
        control={control}
        name="fuelType"
        label="Üzemanyag"
        options={FUEL_TYPE_OPTIONS}
      />
      <FormInput
        control={control}
        name="engineType"
        label="Motor (nem kötelező)"
        placeholder="pl. 1.6 TDI"
        {...NEXT}
        onSubmitEditing={() => setFocus('vin')}
      />
      <FormInput
        control={control}
        name="vin"
        label="Alvázszám / VIN (nem kötelező)"
        placeholder={`${VIN_LENGTH} karakter`}
        autoCapitalize="characters"
        maxLength={VIN_LENGTH}
        returnKeyType="done"
      />
      {showCompanySwitch ? (
        <FormSwitch
          control={control}
          name="isCompanyVehicle"
          title="Céges jármű"
          description={(isCompany) =>
            isCompany ? 'A cég minden tagja látja.' : 'Saját magánjármű, a cég nem látja.'
          }
        />
      ) : null}
      <ErrorText message={serverError} />
      <Button title="Mentés" onPress={onSubmit} loading={isSubmitting} />
    </>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: Spacing.three},
  flex: {flex: 1},
});
