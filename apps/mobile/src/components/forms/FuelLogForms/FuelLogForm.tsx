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
          label="Mit tankoltál?"
          options={fuelOptions}
        />
      ) : null}
      <View style={styles.row}>
        <View style={styles.flex}>
          <FormDateInput control={control} name="date" label="Dátum" maximumDate={new Date()} />
        </View>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="mileage"
            label="Km-óra állás"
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
            placeholder="pl. 42,5"
            keyboardType="decimal-pad"
            {...NEXT}
            onSubmitEditing={() => setFocus('cost')}
          />
        </View>
        <View style={styles.flex}>
          <FormInput
            control={control}
            name="cost"
            label="Összeg (RON)"
            placeholder="pl. 310,25"
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
        </View>
      </View>
      <FormSwitch
        control={control}
        name="fullTank"
        title="Tele tank"
        description={(full) =>
          full ? 'Tele tankoltál: ebből számolható a fogyasztás.' : 'Csak részben tankoltál.'
        }
      />
      <ErrorText message={serverError} />
      <Button title="Mentés" onPress={onSubmit} loading={isSubmitting} />
      {canDelete ? (
        <Button title="Tankolás törlése" variant="danger" loading={deleting} onPress={onDelete} />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', gap: Spacing.three},
  flex: {flex: 1},
});
