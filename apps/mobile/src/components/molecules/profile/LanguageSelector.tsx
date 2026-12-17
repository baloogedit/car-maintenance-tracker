import {useTranslation} from 'react-i18next';
import {StyleSheet, View} from 'react-native';

import {Label} from '@/components/atoms/Label';
import {SegmentedControl, type SegmentOption} from '@/components/molecules/common/SegmentedControl';
import {Spacing} from '@/constants/theme';
import {changeLanguage, type LanguageSetting} from '@/i18n/i18n';
import {useLanguageStore} from '@/store/useLanguageStore';

export function LanguageSelector() {
  // a useTranslation miatt rajzolodik ujra nyelvvaltaskor
  const {t} = useTranslation();
  const setting = useLanguageStore((state) => state.setting);

  // A nyelvek neve a sajat nyelvukon, igy rossz nyelvrol is vissza lehet talalni;
  // a "Rendszer" az aktualis nyelven latszik, mint a temavalasztoban.
  const options: SegmentOption<LanguageSetting>[] = [
    {value: 'system', label: t('profile.languageSystem')},
    {value: 'hu', label: 'Magyar'},
    {value: 'en', label: 'English'},
  ];

  return (
    <View style={styles.wrapper}>
      <Label>{t('profile.language')}</Label>
      <SegmentedControl
        options={options}
        value={setting}
        onChange={(value) => void changeLanguage(value)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {gap: Spacing.two},
});
