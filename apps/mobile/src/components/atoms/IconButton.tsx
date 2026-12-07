import {Pressable, StyleSheet} from 'react-native';

import {useTheme} from '@/hooks/common/useTheme';

import {Icon, type IconName} from './Icon';

interface IconButtonProps {
  icon: IconName;
  // kepernyoolvasonak; ikonnal mindig kell szoveges cimke
  label: string;
  onPress: () => void;
}

// Felirat nelkuli gomb (pl. szerkesztes ceruza a fejlecben).
export function IconButton({icon, label, onPress}: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({pressed}) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name={icon} color={theme.primary} size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {padding: 4},
  pressed: {opacity: 0.5},
});
