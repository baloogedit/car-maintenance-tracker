import {router} from 'expo-router';
import {useCallback} from 'react';

import {listFuelLogs} from '@/db/repositories/fuelLogRepository';
import {useLocalQuery} from '@/hooks/sync/useLocalQuery';
import {useCurrentUser} from '@/store/useAuthStore';
import type {FuelLog} from '@/types/fuelLog.types';
import type {Vehicle} from '@/types/vehicle.types';
import {canEditEntry} from '@/utils/permissions';

// A jarmu adatlapjanak tankolasi listaja (a helyi SQLite-bol, offline is).
export function useFuelLogs(vehicle: Vehicle | null) {
  const user = useCurrentUser();
  const vehicleId = vehicle?.id ?? '';
  const load = useCallback(() => listFuelLogs(vehicleId), [vehicleId]);
  const {data: fuelLogs, error} = useLocalQuery(load);

  const canEdit = useCallback(
    (log: FuelLog) => !!vehicle && canEditEntry(user, vehicle, log),
    [user, vehicle],
  );

  // Uj tankolast barki rogzithet, aki latja a jarmuvet (a cegtag is a ceges jarmuhoz).
  const openNew = useCallback(() => {
    router.push({pathname: '/fuel-log-form', params: {vehicleId}});
  }, [vehicleId]);

  const openEdit = useCallback(
    (log: FuelLog) => {
      router.push({pathname: '/fuel-log-form', params: {vehicleId, id: log.id}});
    },
    [vehicleId],
  );

  return {fuelLogs: fuelLogs ?? [], error, canEdit, openNew, openEdit};
}
