import {StyleSheet, View} from 'react-native';

import {AppText} from '@/components/atoms/AppText';
import {Card} from '@/components/atoms/Card';
import {Icon, type IconName} from '@/components/atoms/Icon';
import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';

interface EntryOptionProps {
  icon: IconName;
  title: string;
  description: string;
  // nincs megadva = meg nem valaszthato (halvany, "Hamarosan")
  onPress?: () => void;
}

// Egy valaszthato sor az "Uj bejegyzes" ablakban: ikon, cim, egy sor leiras.
export function EntryOption({icon, title, description, onPress}: EntryOptionProps) {
  const theme = useTheme();
  return (
    <View style={!onPress && styles.disabled}>
      <Card onPress={onPress}>
        <View style={styles.row}>
          <View style={[styles.iconBox, {backgroundColor: theme.primarySoft}]}>
            <Icon name={icon} color={theme.primary} />
          </View>
          <View style={styles.texts}>
            <AppText variant="subtitle">{title}</AppText>
            <AppText variant="muted">{description}</AppText>
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: Spacing.three},
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {flex: 1, gap: 2},
  disabled: {opacity: 0.5},
});
