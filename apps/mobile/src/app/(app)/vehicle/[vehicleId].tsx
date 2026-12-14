import {router, Stack, useLocalSearchParams} from 'expo-router';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';

import {AppText} from '@/components/atoms/AppText';
import {Badge} from '@/components/atoms/Badge';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {IconButton} from '@/components/atoms/IconButton';
import {InfoRow} from '@/components/molecules/common/InfoRow';
import {SegmentedControl, type SegmentOption} from '@/components/molecules/common/SegmentedControl';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';
import {FuelLogPanel} from '@/components/organisms/fuelLog/FuelLogPanel';
import {ENTRY_TYPES, type EntryType} from '@/constants/EntryTypes';
import {useVehicleDetails} from '@/hooks/vehicle/useVehicleDetails';
import {formatDate, formatMileage, vehicleShortTitle, vehicleTitle} from '@/utils/formatters';

export default function VehicleDetailScreen() {
  const {t} = useTranslation();
  const entryOptions: SegmentOption<EntryType>[] = ENTRY_TYPES.map((value) => ({
    value,
    label: t(`entryType.${value}`),
  }));
  const {vehicleId} = useLocalSearchParams<{vehicleId: string}>();
  const {vehicle, companyName, error, canEdit, deleting, deleteVehicle} =
    useVehicleDetails(vehicleId);
  // melyik bejegyzesek latszanak a jarmu adatai alatt
  const [entryType, setEntryType] = useState<EntryType>('fuel');

  const openEdit = () => {
    if (vehicle) {
      router.push({pathname: '/vehicle-form', params: {id: vehicle.id}});
    }
  };

  return (
    <ScreenContainer>
      {/* a fejlecben a rovid cim (rendszam), mellette a szerkesztes, ha szabad */}
      <Stack.Screen
        options={{
          title: vehicle ? vehicleShortTitle(vehicle) : t('nav.vehicle'),
          headerRight: canEdit
            ? () => (
                <IconButton
                  icon={{ios: 'pencil', android: 'edit', web: 'edit'}}
                  label={t('nav.editVehicle')}
                  onPress={openEdit}
                />
              )
            : undefined,
        }}
      />
      <ErrorText message={error} />
      {vehicle ? (
        <>
          <Card>
            <AppText variant="title">{vehicleTitle(vehicle)}</AppText>
            {vehicle.companyId ? (
              <Badge
                label={
                  companyName
                    ? t('vehicle.companyWithName', {name: companyName})
                    : t('vehicle.company')
                }
              />
            ) : (
              <Badge label={t('vehicle.private')} tone="neutral" />
            )}
            <AppText variant="subtitle">{formatMileage(vehicle.currentMileage)}</AppText>
            {vehicle.synced ? null : <AppText variant="muted">{t('vehicle.notOnServer')}</AppText>}
          </Card>
          <Card>
            <InfoRow label={t('vehicle.licensePlate')} value={vehicle.licensePlate} />
            <InfoRow label={t('vehicle.year')} value={vehicle.year} />
            <InfoRow label={t('vehicle.fuelType')} value={t(`fuelType.${vehicle.fuelType}`)} />
            <InfoRow label={t('vehicle.engine')} value={vehicle.engineType} />
            <InfoRow label={t('vehicle.vin')} value={vehicle.vin} />
            <InfoRow label={t('vehicle.createdAt')} value={formatDate(vehicle.createdAt)} />
          </Card>
          <SegmentedControl options={entryOptions} value={entryType} onChange={setEntryType} />
          {entryType === 'fuel' ? (
            <FuelLogPanel vehicle={vehicle} />
          ) : (
            <Card>
              <AppText variant="muted">
                {entryType === 'service' ? t('vehicle.serviceSoon') : t('vehicle.insuranceSoon')}
              </AppText>
            </Card>
          )}
          {canEdit ? (
            <Button
              title={t('vehicle.delete')}
              variant="danger"
              loading={deleting}
              onPress={deleteVehicle}
            />
          ) : (
            <AppText variant="muted">{t('vehicle.readOnly')}</AppText>
          )}
        </>
      ) : null}
    </ScreenContainer>
  );
}
