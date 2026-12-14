import {type ComponentRef, type Ref, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Pressable, StyleSheet, type TextInput, type TextInputProps, View} from 'react-native';

import {ErrorText} from '@/components/atoms/ErrorText';
import {Icon} from '@/components/atoms/Icon';
import {Input} from '@/components/atoms/Input';
import {Label} from '@/components/atoms/Label';
import {Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';

export interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

const EYE_SIZE = 22;
// egy sor hibauzenet magassaga (AppText muted lineHeight): ennyi helyet mindig
// fenntartunk, igy a hiba megjelenesekor nem ugrik lejjebb a kovetkezo mezo
const ERROR_LINE_HEIGHT = 20;

// Felirat + beviteli mezo + hibauzenet egyben. Jelszomezonel (secureTextEntry)
// a jobb szelen egy szem gomb mutatja / rejti a beirt szoveget.
export function TextField({
  label,
  error,
  secureTextEntry,
  style,
  ref,
  ...inputProps
}: TextFieldProps) {
  const {t} = useTranslation();
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const isPassword = !!secureTextEntry;

  return (
    <View style={styles.wrapper}>
      <Label variant="field">{label}</Label>
      <View>
        <Input
          ref={ref}
          hasError={!!error}
          secureTextEntry={isPassword && !visible}
          style={[isPassword && styles.inputWithIcon, style]}
          {...inputProps}
        />
        {isPassword && (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={visible ? t('common.hidePassword') : t('common.showPassword')}
            style={styles.eyeButton}
          >
            <Icon
              name={
                visible
                  ? {ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off'}
                  : {ios: 'eye', android: 'visibility', web: 'visibility'}
              }
              color={theme.textSecondary}
              size={EYE_SIZE}
            />
          </Pressable>
        )}
      </View>
      <View style={styles.errorSlot}>
        <ErrorText message={error} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // felirat -> mezo: 6 px, hogy a felirat lathatoan a mezohoz tartozzon
  wrapper: {gap: 6},
  // hely a szem gombnak, hogy a szoveg ne fusson ala
  inputWithIcon: {paddingRight: Spacing.three * 2 + EYE_SIZE},
  eyeButton: {
    position: 'absolute',
    right: Spacing.three,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  errorSlot: {minHeight: ERROR_LINE_HEIGHT},
});
