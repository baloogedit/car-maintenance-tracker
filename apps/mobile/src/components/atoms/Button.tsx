import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';

import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';

import {Icon, type IconName} from './Icon';

type Variant = 'primary' | 'secondary' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  // opcionalis ikon a felirat elott (pl. kijelentkezes)
  icon?: IconName;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
}: ButtonProps) {
  const theme = useTheme();
  // primary = emerald, secondary = sky, danger = piros keret
  const colors = {
    primary: {background: theme.primary, text: theme.onPrimary, border: theme.primary},
    secondary: {
      background: theme.secondarySoft,
      text: theme.secondaryText,
      border: theme.secondarySoft,
    },
    danger: {background: 'transparent', text: theme.danger, border: theme.danger},
  }[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={inactive}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        {backgroundColor: colors.background, borderColor: colors.border},
        (pressed || inactive) && styles.dimmed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon name={icon} color={colors.text} size={20} /> : null}
          <Text style={[styles.text, {color: colors.text}]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: Radius.medium,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  content: {flexDirection: 'row', alignItems: 'center', gap: Spacing.two},
  text: {fontSize: 16, fontWeight: '600'},
  dimmed: {opacity: 0.6},
});
