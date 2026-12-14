import {router} from 'expo-router';
import {useCallback, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';

import {companyApi} from '@/api/companyApi';
import {deleteVehicle, getVehicle} from '@/db/repositories/vehicleRepository';
import {useLocalQuery} from '@/hooks/sync/useLocalQuery';
import {useCurrentUser} from '@/store/useAuthStore';
import {notifyLocalChange} from '@/sync/syncEngine';
import {confirmAction, showError} from '@/utils/confirm';
import {errorMessage} from '@/utils/errorMessage';
import {vehicleTitle} from '@/utils/formatters';
import {canEditVehicle} from '@/utils/permissions';

export function useVehicleDetails(vehicleId: string) {
  const {t} = useTranslation();
  const user = useCurrentUser();
  const [deleting, setDeleting] = useState(false);
  const [companyName, setCompanyName] = useState<string | null>(null);

  const load = useCallback(() => getVehicle(vehicleId), [vehicleId]);
  const {data: vehicle, error} = useLocalQuery(load);

  // A ceg neve csak online toltheto be; offline egyszeruen "Ceges" latszik.
  const isCompanyVehicle = !!vehicle?.companyId;
  useEffect(() => {
    if (isCompanyVehicle) {
      companyApi
        .getMine()
        .then((company) => setCompanyName(company.name))
        .catch(() => undefined);
    }
  }, [isCompanyVehicle]);

  // Ugyanaz a szabaly, mint a backenden: a tulaj vagy a ceg adminja szerkeszthet.
  const canEdit = !!vehicle && canEditVehicle(user, vehicle);

  const remove = useCallback(async () => {
    if (!vehicle) {
      return;
    }
    const ok = await confirmAction(
      t('vehicle.delete'),
      t('vehicle.deleteConfirm', {title: vehicleTitle(vehicle)}),
      t('common.delete'),
    );
    if (!ok) {
      return;
    }
    setDeleting(true);
    try {
      await deleteVehicle(vehicle.id);
      notifyLocalChange();
      router.back();
    } catch (e) {
      setDeleting(false);
      showError(errorMessage(e));
    }
  }, [vehicle, t]);

  return {vehicle, companyName, error, canEdit, deleting, deleteVehicle: remove};
}
