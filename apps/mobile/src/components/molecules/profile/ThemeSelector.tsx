import {useTranslation} from 'react-i18next';
import {StyleSheet, View} from 'react-native';

import {Label} from '@/components/atoms/Label';
import {SegmentedControl, type SegmentOption} from '@/components/molecules/common/SegmentedControl';
import {Spacing} from '@/constants/theme';
import {type ThemeMode, useThemeStore} from '@/store/useThemeStore';

export function ThemeSelector() {
  const {t} = useTranslation();
  const themeOptions: SegmentOption<ThemeMode>[] = [
    {value: 'system', label: t('theme.system')},
    {value: 'light', label: t('theme.light')},
    {value: 'dark', label: t('theme.dark')},
  ];
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  return (
    <View style={styles.wrapper}>
      <Label>{t('profile.appearance')}</Label>
      <SegmentedControl options={themeOptions} value={mode} onChange={setMode} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {gap: Spacing.two},
});
