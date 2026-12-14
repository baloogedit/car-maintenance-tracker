import {useTranslation} from 'react-i18next';
import {StyleSheet, View} from 'react-native';

import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormChoiceChips} from '@/components/forms/fields/FormChoiceChips';
import {FormInput} from '@/components/forms/fields/FormInput';
import {FormSwitch} from '@/components/forms/fields/FormSwitch';
import {FUEL_TYPES} from '@/constants/FuelTypes';
import {Spacing} from '@/constants/theme';
import {VIN_LENGTH} from '@/constants/validation.constants';
import {useVehicleForm} from '@/hooks/vehicle/useVehicleForm';

// A "Kovetkezo" gomb a billentyuzeten a kovetkezo mezore ugrik, a billentyuzet nyitva marad.
const NEXT = {returnKeyType: 'next', submitBehavior: 'submit'} as const;

export function VehicleForm({vehicleId}: {vehicleId?: string}) {
  const {t} = useTranslation();
  const {control, setFocus, onSubmit, isSubmitting, serverError, showCompanySwitch} =
    useVehicleForm(vehicleId);
  const fuelOptions = FUEL_TYPES.map((value) => ({value, label: t(`fuelType.${value}`)}));

  return (
    <>
      <FormInput
        control={control}
        name="make"
        label={t('vehicle.make')}
        placeholder={t('common.example', {value: 'Volkswagen'})}
        {...NEXT}
        onSubmitEditing={() => setFocus('model')}
      />
      <FormInput
        control={control}
        name="model"
        label={t('vehicle.model')}
        placeholder={t('common.example', {value: 'Golf'})}
        {...NEXT}
        onSubmitEditing={() => setFocus('year')}
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="year"
            label={t('vehicle.year')}
            placeholder={t('common.example', {value: '2016'})}
            keyboardType="number-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('currentMileage')}
          />
        </View>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="currentMileage"
            label={t('vehicle.mileage')}
            placeholder={t('common.example', {value: '182000'})}
            keyboardType="number-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('licensePlate')}
          />
        </View>
      </View>
      <FormInput
        control={control}
        name="licensePlate"
        label={t('common.optional', {label: t('vehicle.licensePlate')})}
        placeholder={t('common.example', {value: 'B-123-ABC'})}
        autoCapitalize="characters"
        {...NEXT}
        onSubmitEditing={() => setFocus('engineType')}
      />
      <FormChoiceChips
        control={control}
        name="fuelType"
        label={t('vehicle.fuelType')}
        options={fuelOptions}
      />
      <FormInput
        control={control}
        name="engineType"
        label={t('common.optional', {label: t('vehicle.engine')})}
        placeholder={t('common.example', {value: '1.6 TDI'})}
        {...NEXT}
        onSubmitEditing={() => setFocus('vin')}
      />
      <FormInput
        control={control}
        name="vin"
        label={t('common.optional', {label: t('vehicle.vinField')})}
        placeholder={t('vehicle.vinPlaceholder')}
        autoCapitalize="characters"
        maxLength={VIN_LENGTH}
        returnKeyType="done"
      />
      {showCompanySwitch ? (
        <FormSwitch
          control={control}
          name="isCompanyVehicle"
          title={t('vehicle.companyVehicle')}
          description={(isCompany) =>
            isCompany ? t('vehicle.companyVehicleOn') : t('vehicle.companyVehicleOff')
          }
        />
      ) : null}
      <ErrorText message={serverError} />
      <Button title={t('common.save')} onPress={onSubmit} loading={isSubmitting} />
    </>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: Spacing.three},
  flex: {flex: 1},
});
