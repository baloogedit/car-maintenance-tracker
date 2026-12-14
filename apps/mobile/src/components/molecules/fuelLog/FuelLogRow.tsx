import {useTranslation} from 'react-i18next';
import {Pressable, StyleSheet, View} from 'react-native';

import {AppText} from '@/components/atoms/AppText';
import {Badge} from '@/components/atoms/Badge';
import {Radius, Spacing} from '@/constants/theme';
import {useTheme} from '@/hooks/common/useTheme';
import type {FuelLog} from '@/types/fuelLog.types';
import {formatDate, formatMileage, formatMoney, formatQuantity} from '@/utils/formatters';

interface FuelLogRowProps {
  log: FuelLog;
  // csak ha a felhasznalo szerkesztheti (kulonben a sor nem nyomhato)
  onPress?: () => void;
  // tobbuzemanyagu jarmunel (LPG, hibrid) a sorban latszik, mit tankolt
  showFuelType: boolean;
}

// Egy tankolas a jarmu adatlapjan: datum, km-allas, mennyiseg, osszeg.
export function FuelLogRow({log, onPress, showFuelType}: FuelLogRowProps) {
  const {t} = useTranslation();
  const theme = useTheme();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({pressed}) => [styles.row, {borderColor: theme.line}, pressed && styles.pressed]}
    >
      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <AppText style={styles.date}>{formatDate(log.date)}</AppText>
          {showFuelType ? <Badge label={t(`fuelLogType.${log.fuelType}`)} tone="neutral" /> : null}
          {/* ures kor = helyi valtozas, ami meg nincs a szerveren */}
          {log.synced ? null : (
            <View
              accessibilityLabel={t('common.pendingSync')}
              style={[styles.pendingDot, {borderColor: theme.secondary}]}
            />
          )}
        </View>
        <AppText variant="muted">
          {[formatMileage(log.mileage), log.fullTank ? null : t('fuelLog.notFull')]
            .filter(Boolean)
            .join(' · ')}
        </AppText>
      </View>
      <View style={styles.amounts}>
        <AppText style={styles.cost}>{formatMoney(log.cost)}</AppText>
        <AppText variant="muted">{formatQuantity(log.quantity, log.unit)}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  pressed: {opacity: 0.7},
  texts: {flex: 1, gap: 2},
  titleRow: {flexDirection: 'row', alignItems: 'center', gap: Spacing.two},
  date: {fontWeight: '600'},
  pendingDot: {width: 10, height: 10, borderRadius: Radius.full, borderWidth: 2},
  amounts: {alignItems: 'flex-end', gap: 2},
  cost: {fontWeight: '600'},
});
