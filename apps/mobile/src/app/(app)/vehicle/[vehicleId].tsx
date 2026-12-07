import {router, Stack, useLocalSearchParams} from 'expo-router';
import {useState} from 'react';

import {AppText} from '@/components/atoms/AppText';
import {Badge} from '@/components/atoms/Badge';
import {Button} from '@/components/atoms/Button';
import {Card} from '@/components/atoms/Card';
import {ErrorText} from '@/components/atoms/ErrorText';
import {IconButton} from '@/components/atoms/IconButton';
import {InfoRow} from '@/components/molecules/common/InfoRow';
import {SegmentedControl} from '@/components/molecules/common/SegmentedControl';
import {ScreenContainer} from '@/components/organisms/common/ScreenContainer';
import {FuelLogPanel} from '@/components/organisms/fuelLog/FuelLogPanel';
import {ENTRY_TYPE_LABELS, ENTRY_TYPES, type EntryType} from '@/constants/EntryTypes';
import {FUEL_TYPE_LABELS} from '@/constants/FuelTypes';
import {useVehicleDetails} from '@/hooks/vehicle/useVehicleDetails';
import {formatDate, formatMileage, vehicleShortTitle, vehicleTitle} from '@/utils/formatters';

const ENTRY_OPTIONS = ENTRY_TYPES.map((value) => ({value, label: ENTRY_TYPE_LABELS[value]}));

export default function VehicleDetailScreen() {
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
          title: vehicle ? vehicleShortTitle(vehicle) : 'Jármű',
          headerRight: canEdit
            ? () => (
                <IconButton
                  icon={{ios: 'pencil', android: 'edit', web: 'edit'}}
                  label="Jármű szerkesztése"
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
              <Badge label={companyName ? `Céges · ${companyName}` : 'Céges'} />
            ) : (
              <Badge label="Magánjármű" tone="neutral" />
            )}
            <AppText variant="subtitle">{formatMileage(vehicle.currentMileage)}</AppText>
            {vehicle.synced ? null : (
              <AppText variant="muted">
                Még nincs a szerveren, a következő szinkronnal felkerül.
              </AppText>
            )}
          </Card>
          <Card>
            <InfoRow label="Rendszám" value={vehicle.licensePlate} />
            <InfoRow label="Évjárat" value={vehicle.year} />
            <InfoRow label="Üzemanyag" value={FUEL_TYPE_LABELS[vehicle.fuelType]} />
            <InfoRow label="Motor" value={vehicle.engineType} />
            <InfoRow label="Alvázszám (VIN)" value={vehicle.vin} />
            <InfoRow label="Felvéve" value={formatDate(vehicle.createdAt)} />
          </Card>
          <SegmentedControl options={ENTRY_OPTIONS} value={entryType} onChange={setEntryType} />
          {entryType === 'fuel' ? (
            <FuelLogPanel vehicle={vehicle} />
          ) : (
            <Card>
              <AppText variant="muted">
                {entryType === 'service'
                  ? 'A szervizek (olajcsere, fékjavítás, gumicsere) a következő lépésekben jönnek.'
                  : 'A biztosítás és a rovinieta a következő lépésekben jön.'}
              </AppText>
            </Card>
          )}
          {canEdit ? (
            <Button
              title="Jármű törlése"
              variant="danger"
              loading={deleting}
              onPress={deleteVehicle}
            />
          ) : (
            <AppText variant="muted">
              Ezt a járművet csak a tulajdonosa vagy a cég adminja szerkesztheti.
            </AppText>
          )}
        </>
      ) : null}
    </ScreenContainer>
  );
}
