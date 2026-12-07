import {StyleSheet, View} from 'react-native';

import {ErrorText} from '@/components/atoms/ErrorText';
import {Label} from '@/components/atoms/Label';
import type {DateFieldProps} from '@/components/molecules/fields/DateField';
import {Radius, Spacing} from '@/constants/theme';
import {useColorSchemeName, useTheme} from '@/hooks/common/useTheme';
import {toDateInput} from '@/utils/formatters';

const WEB_FONT =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

// Weben a bongeszo sajat datumvalasztoja (<input type="date">). Az erteke ugyanaz
// az ev-ho-nap szoveg, mint a mobilon, ezert az urlapnak nem kell tudnia rola.
export function DateField({label, value, onChange, error, maximumDate}: DateFieldProps) {
  const theme = useTheme();
  const scheme = useColorSchemeName();

  return (
    <View style={styles.wrapper}>
      <Label variant="field">{label}</Label>
      <input
        type="date"
        aria-label={label}
        value={value}
        max={maximumDate ? toDateInput(maximumDate.toISOString()) : undefined}
        onChange={(event) => onChange(event.target.value)}
        style={{
          minHeight: 48,
          boxSizing: 'border-box',
          borderWidth: 1,
          borderStyle: 'solid',
          borderRadius: Radius.medium,
          paddingLeft: Spacing.three,
          paddingRight: Spacing.three,
          fontSize: 16,
          // ugyanaz a betutipus, mint a react-native-web TextInput-janal
          fontFamily: WEB_FONT,
          color: theme.text,
          backgroundColor: theme.surface,
          borderColor: error ? theme.danger : theme.line,
          // a naptar ikon es a felugro ablak is a tema szerint
          colorScheme: scheme,
        }}
      />
      <View style={styles.errorSlot}>
        <ErrorText message={error} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {gap: 6},
  errorSlot: {minHeight: 20},
});
