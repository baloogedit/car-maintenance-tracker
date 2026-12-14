import {router} from 'expo-router';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {View} from 'react-native';

import {AppText} from '@/components/atoms/AppText';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {SegmentedControl, type SegmentOption} from '@/components/molecules/common/SegmentedControl';
import {SyncStatusPill} from '@/components/molecules/sync/SyncStatusPill';
import {VehicleCard} from '@/components/molecules/vehicle/VehicleCard';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';
import {listVehicles} from '@/db/repositories/vehicleRepository';
import {useLocalQuery} from '@/hooks/sync/useLocalQuery';
import {useSyncNow} from '@/hooks/sync/useSyncNow';
import {useCurrentUser} from '@/store/useAuthStore';

type VehicleFilter = 'own' | 'company';

export default function VehiclesScreen() {
  const {t} = useTranslation();
  const filterOptions: SegmentOption<VehicleFilter>[] = [
    {value: 'company', label: t('vehicles.filterCompany')},
    {value: 'own', label: t('vehicles.filterOwn')},
  ];
  const user = useCurrentUser();
  // A lista a helyi SQLite-bol jon (offline is), a lehuzas szinkront indit.
  const {data: vehicles, error} = useLocalQuery(listVehicles);
  const {refreshing, syncNow} = useSyncNow();
  const [filter, setFilter] = useState<VehicleFilter>('company');

  // A valaszto csak ceges felhasznalonak jelenik meg. Ceges = a ceg osszes jarmuve,
  // Sajat = a sajat maganjarmuveim (amiket a ceg nem lat).
  const hasCompany = !!user.companyId;
  const shown = (vehicles ?? []).filter((v) => {
    if (!hasCompany) {
      return true;
    }
    return filter === 'company' ? v.companyId !== null : v.companyId === null;
  });

  const openForm = () => router.push('/vehicle-form');

  return (
    <ScreenContainer
      title={t('nav.vehicles')}
      refreshing={refreshing}
      onRefresh={syncNow}
      headerRight={
        <View style={{minWidth: 96}}>
          <Button title={t('vehicles.add')} onPress={openForm} />
        </View>
      }
    >
      <SyncStatusPill />
      {hasCompany ? (
        <SegmentedControl options={filterOptions} value={filter} onChange={setFilter} />
      ) : null}
      <ErrorText message={error} />

      {vehicles && shown.length === 0 ? (
        <Card>
          <AppText variant="subtitle">
            {hasCompany && filter === 'company'
              ? t('vehicles.emptyCompany')
              : t('vehicles.emptyOwn')}
          </AppText>
          <AppText variant="muted">{t('vehicles.emptyHint')}</AppText>
          <Button title={t('vehicles.addVehicle')} onPress={openForm} />
        </Card>
      ) : null}

      {shown.map((vehicle) => (
        <VehicleCard
          key={vehicle.id}
          vehicle={vehicle}
          onPress={() =>
            router.push({pathname: '/vehicle/[vehicleId]', params: {vehicleId: vehicle.id}})
          }
        />
      ))}
    </ScreenContainer>
  );
}
