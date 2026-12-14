import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Pressable, StyleSheet, View} from 'react-native';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {Label} from '@/components/atoms/Label';
import {FuelLogRow} from '@/components/molecules/fuelLog/FuelLogRow';
import {FUEL_LOG_TYPES_BY_VEHICLE} from '@/constants/FuelTypes';
import {useTheme} from '@/hooks/common/useTheme';
import {useFuelLogs} from '@/hooks/fuelLog/useFuelLogs';
import type {Vehicle} from '@/types/vehicle.types';

// Alapbol csak a legutobbi nehany tankolas latszik, hogy az adatlap ne legyen vegtelen.
const COLLAPSED_COUNT = 5;

// A jarmu adatlapjan: az "Uj tankolas" gomb es a tankolasok listaja (legujabb elol).
// A szerkesztheto sorra koppintva nyilik a szerkeszto urlap.
export function FuelLogPanel({vehicle}: {vehicle: Vehicle}) {
  const {t} = useTranslation();
  const theme = useTheme();
  const {fuelLogs, error, canEdit, openNew, openEdit} = useFuelLogs(vehicle);
  const [expanded, setExpanded] = useState(false);
  // tobbuzemanyagu jarmunel (LPG, hibrid) a sorban latszik, mit tankolt
  const multiFuel = FUEL_LOG_TYPES_BY_VEHICLE[vehicle.fuelType].length > 1;
  const shown = expanded ? fuelLogs : fuelLogs.slice(0, COLLAPSED_COUNT);

  return (
    <Card>
      <View style={styles.header}>
        <Label>{t('fuelLog.title')}</Label>
        {fuelLogs.length > 0 ? (
          <AppText variant="muted">{t('fuelLog.count', {count: fuelLogs.length})}</AppText>
        ) : null}
      </View>
      <Button title={t('fuelLog.add')} variant="secondary" onPress={openNew} />
      <ErrorText message={error} />
      {fuelLogs.length === 0 ? <AppText variant="muted">{t('fuelLog.empty')}</AppText> : null}
      {shown.map((log) => (
        <FuelLogRow
          key={log.id}
          log={log}
          showFuelType={multiFuel}
          onPress={canEdit(log) ? () => openEdit(log) : undefined}
        />
      ))}
      {fuelLogs.length > COLLAPSED_COUNT ? (
        <Pressable accessibilityRole="button" onPress={() => setExpanded((v) => !v)} hitSlop={8}>
          <AppText style={[styles.toggle, {color: theme.secondaryText}]}>
            {expanded ? t('fuelLog.showLess') : t('fuelLog.showAll', {count: fuelLogs.length})}
          </AppText>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  toggle: {fontWeight: '600', textAlign: 'center'},
});
