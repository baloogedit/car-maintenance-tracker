import DateTimePicker, {DateTimePickerAndroid} from '@react-native-community/datetimepicker';
import {Platform, Pressable, StyleSheet, View} from 'react-native';

import {AppText} from '@/components/atoms/AppText';
import {ErrorText} from '@/components/atoms/ErrorText';
import {Icon} from '@/components/atoms/Icon';
import {Label} from '@/components/atoms/Label';
import {Radius, Spacing} from '@/constants/theme';
import {useColorSchemeName, useTheme} from '@/hooks/common/useTheme';
import {formatDate, fromDateInput, toDateInput} from '@/utils/formatters';

export interface DateFieldProps {
  label: string;
  // ev-ho-nap szovegkent (pl. 2026-12-07), mint a tobbi urlapmezo erteke
  value: string;
  onChange: (value: string) => void;
  error?: string;
  maximumDate?: Date;
}

// Datum mezo nativ datumvalasztoval. Androidon a mezore koppintva a rendszer
// naptar-ablaka nyilik, iOS-en a mezoben a kompakt valaszto latszik.
// Weben a DateField.web.tsx fut helyette (a csomag weben nem mukodik).
export function DateField({label, value, onChange, error, maximumDate}: DateFieldProps) {
  const theme = useTheme();
  const scheme = useColorSchemeName();
  const date = fromDateInput(value) ?? new Date();
  const select = (picked: Date) => onChange(toDateInput(picked.toISOString()));
  // a mezoben latszo szoveg (pl. 2026. 12. 07.); ures ertekre ures
  const text = value ? formatDate(date.toISOString()) : '';

  const openAndroid = () =>
    DateTimePickerAndroid.open({
      value: date,
      mode: 'date',
      maximumDate,
      onValueChange: (_event, picked) => select(picked),
    });

  return (
    <View style={styles.wrapper}>
      <Label variant="field">{label}</Label>
      {Platform.OS === 'ios' ? (
        <View style={styles.iosRow}>
          <DateTimePicker
            value={date}
            mode="date"
            display="compact"
            themeVariant={scheme}
            accentColor={theme.primary}
            maximumDate={maximumDate}
            onValueChange={(_event, picked) => select(picked)}
          />
        </View>
      ) : (
        <Pressable
          onPress={openAndroid}
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${text}`}
          style={[
            styles.field,
            {backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.line},
          ]}
        >
          <AppText>{text}</AppText>
          <Icon
            name={{ios: 'calendar', android: 'calendar_today', web: 'calendar_today'}}
            color={theme.textSecondary}
            size={20}
          />
        </Pressable>
      )}
      <View style={styles.errorSlot}>
        <ErrorText message={error} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // ugyanaz a kiosztas, mint a TextField-nel, hogy a mezok egy vonalban legyenek
  wrapper: {gap: 6},
  field: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iosRow: {minHeight: 48, flexDirection: 'row', alignItems: 'center'},
  errorSlot: {minHeight: 20},
});
