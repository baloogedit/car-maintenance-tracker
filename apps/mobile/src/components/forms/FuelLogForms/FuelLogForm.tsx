import {useTranslation} from 'react-i18next';
import {StyleSheet, View} from 'react-native';

import {Button} from '@/components/atoms/Button';
import {ErrorText} from '@/components/atoms/ErrorText';
import {FormChoiceChips} from '@/components/forms/fields/FormChoiceChips';
import {FormDateInput} from '@/components/forms/fields/FormDateInput';
import {FormInput} from '@/components/forms/fields/FormInput';
import {FormSwitch} from '@/components/forms/fields/FormSwitch';
import {Spacing} from '@/constants/theme';
import {useFuelLogForm} from '@/hooks/fuelLog/useFuelLogForm';

// A "Kovetkezo" gomb a billentyuzeten a kovetkezo mezore ugrik, a billentyuzet nyitva marad.
const NEXT = {returnKeyType: 'next', submitBehavior: 'submit'} as const;

export function FuelLogForm({vehicleId, fuelLogId}: {vehicleId: string; fuelLogId?: string}) {
  const {t} = useTranslation();
  const {
    control,
    setFocus,
    onSubmit,
    isSubmitting,
    serverError,
    fuelOptions,
    mileagePlaceholder,
    quantityLabel,
    canDelete,
    deleting,
    onDelete,
  } = useFuelLogForm(vehicleId, fuelLogId);

  return (
    <>
      {fuelOptions ? (
        <FormChoiceChips
          control={control}
          name="fuelType"
          label={t('fuelLog.whatFuel')}
          options={fuelOptions}
        />
      ) : null}
      <View style={styles.row}>
        <View style={styles.flex}>
          <FormDateInput
            control={control}
            name="date"
            label={t('fuelLog.date')}
            maximumDate={new Date()}
          />
        </View>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="mileage"
            label={t('vehicle.mileage')}
            placeholder={mileagePlaceholder}
            keyboardType="number-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('quantity')}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="quantity"
            label={quantityLabel}
            placeholder={t('common.example', {value: '42,5'})}
            keyboardType="decimal-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('cost')}
          />
        </View>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="cost"
            label={t('fuelLog.cost')}
            placeholder={t('common.example', {value: '310,25'})}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
        </View>
      </View>
      <FormSwitch
        control={control}
        name="fullTank"
        title={t('fuelLog.fullTank')}
        description={(full) => (full ? t('fuelLog.fullTankOn') : t('fuelLog.fullTankOff'))}
      />
      <ErrorText message={serverError} />
      <Button title={t('common.save')} onPress={onSubmit} loading={isSubmitting} />
      {canDelete ? (
        <Button
          title={t('fuelLog.delete')}
          variant="danger"
          loading={deleting}
          onPress={onDelete}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: Spacing.three},
  flex: {flex: 1},
});
