import type {ComponentRef, Ref} from 'react';
import {StyleSheet, TextInput, type TextInputProps} from 'react-native';

import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';

interface InputProps extends TextInputProps {
  hasError?: boolean;
  // a react-hook-form ezen at tud fokuszt adni a mezonek (setFocus)
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function Input({style, hasError, ref, ...rest}: InputProps) {
  const theme = useTheme();
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={theme.placeholder}
      style={[
        styles.input,
        {
          color: theme.text,
          backgroundColor: theme.surface,
          borderColor: hasError ? theme.danger : theme.line,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
