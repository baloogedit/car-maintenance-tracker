import {useTranslation} from 'react-i18next';
import {StyleSheet, View} from 'react-native';

import {Label} from '@/components/atoms/Label';
import {SegmentedControl, type SegmentOption} from '@/components/molecules/common/SegmentedControl';
import {Spacing} from '@/constants/theme';
import {changeLanguage, type Language} from '@/i18n/i18n';

// A nyelvek neve a sajat nyelvukon, igy rossz nyelvrol is vissza lehet talalni.
const LANGUAGE_OPTIONS: SegmentOption<Language>[] = [
  {value: 'hu', label: 'Magyar'},
  {value: 'en', label: 'English'},
];

export function LanguageSelector() {
  // a useTranslation miatt rajzolodik ujra nyelvvaltaskor
  const {t, i18n} = useTranslation();
  return (
    <View style={styles.wrapper}>
      <Label>{t('profile.language')}</Label>
      <SegmentedControl
        options={LANGUAGE_OPTIONS}
        value={i18n.language as Language}
        onChange={(language) => void changeLanguage(language)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {gap: Spacing.two},
});
