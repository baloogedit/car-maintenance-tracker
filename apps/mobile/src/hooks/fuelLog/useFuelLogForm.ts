import {zodResolver} from '@hookform/resolvers/zod';
import {router, usePreventRemove} from 'expo-router';
import {useCallback, useEffect, useRef, useState} from 'react';
import {useForm, useWatch} from 'react-hook-form';
import {useTranslation} from 'react-i18next';

import {FUEL_LOG_TYPES_BY_VEHICLE, FUEL_UNIT_BY_TYPE} from '@/constants/FuelTypes';
import {
  createFuelLog,
  deleteFuelLog,
  getFuelLog,
  updateFuelLog,
} from '@/db/repositories/fuelLogRepository';
import {getVehicle} from '@/db/repositories/vehicleRepository';
import {useFormSubmit} from '@/hooks/common/useFormSubmit';
import {FuelLogSchema} from '@/schemas/fuelLog/FuelLogSchema';
import {useCurrentUser} from '@/store/useAuthStore';
import {notifyLocalChange} from '@/sync/syncEngine';
import type {FuelLogFuelType, FuelLogInput} from '@/types/fuelLog.types';
import type {Vehicle} from '@/types/vehicle.types';
import {confirmAction, showError} from '@/utils/confirm';
import {errorMessage} from '@/utils/errorMessage';
import {formatMileage, toDateInput} from '@/utils/formatters';
import {canEditEntry} from '@/utils/permissions';

// Uj tankolas, vagy fuelLogId eseten a meglevo szerkesztese/torlese. A mentes a helyi
// SQLite-ba megy (internet nelkul is mukodik), a szerverre a szinkron viszi fel.
export function useFuelLogForm(vehicleId: string, fuelLogId?: string) {
  const {t} = useTranslation();
  const user = useCurrentUser();
  const isEdit = !!fuelLogId;
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [canDelete, setCanDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const form = useForm({
    // elso hibajelzes a mezo elhagyasakor, utana mar gepeles kozben frissul
    mode: 'onTouched',
    resolver: zodResolver(FuelLogSchema),
    defaultValues: {
      date: toDateInput(new Date().toISOString()),
      mileage: '',
      quantity: '',
      cost: '',
      fuelType: 'GASOLINE' as FuelLogFuelType,
      fullTank: true,
    },
  });
  const {reset, getValues} = form;
  const fuelType = useWatch({control: form.control, name: 'fuelType'});

  // Vissza gomb / csuszas / Android vissza: ha az urlap modositva van, megerositest kerunk.
  const saved = useRef(false);
  usePreventRemove(form.formState.isDirty, ({repeat}) => {
    if (saved.current) {
      repeat();
      return;
    }
    void confirmAction(
      t('common.discardTitle'),
      t('common.discardMessage'),
      t('common.discard'),
    ).then((ok) => {
      if (ok) {
        repeat();
      }
    });
  });

  // A jarmu kell az uzemanyag-valasztekhoz; uj tankolasnal az alapertelmezett
  // uzemanyag a jarmu "fo" uzemanyaga, szerkeszteskor a meglevo adatok.
  // A reset() miatt a betoltes utan az urlap meg nem szamit modositottnak.
  useEffect(() => {
    void (async () => {
      const v = await getVehicle(vehicleId);
      setVehicle(v);
      if (!v) {
        return;
      }
      if (!fuelLogId) {
        reset({...getValues(), fuelType: FUEL_LOG_TYPES_BY_VEHICLE[v.fuelType][0]});
        return;
      }
      const log = await getFuelLog(fuelLogId);
      if (log) {
        setCanDelete(canEditEntry(user, v, log));
        reset({
          date: toDateInput(log.date),
          mileage: String(log.mileage),
          quantity: String(log.quantity),
          cost: String(log.cost),
          fuelType: log.fuelType,
          fullTank: log.fullTank,
        });
      }
    })();
  }, [vehicleId, fuelLogId, reset, getValues, user]);

  const action = useCallback(
    async (input: FuelLogInput) => {
      if (fuelLogId) {
        await updateFuelLog(fuelLogId, input);
      } else {
        await createFuelLog(vehicleId, input, user);
      }
      notifyLocalChange();
      saved.current = true;
      router.back();
    },
    [vehicleId, fuelLogId, user],
  );
  const {serverError, submit} = useFormSubmit(action);

  const remove = useCallback(async () => {
    if (!fuelLogId) {
      return;
    }
    const ok = await confirmAction(
      t('fuelLog.delete'),
      t('fuelLog.deleteConfirm'),
      t('common.delete'),
    );
    if (!ok) {
      return;
    }
    setDeleting(true);
    try {
      await deleteFuelLog(fuelLogId);
      notifyLocalChange();
      saved.current = true;
      router.back();
    } catch (e) {
      setDeleting(false);
      showError(errorMessage(e));
    }
  }, [fuelLogId, t]);

  // Csak a jarmuhoz illo uzemanyagok (pl. LPG-s autonal LPG es benzin).
  const fuelOptions = (vehicle ? FUEL_LOG_TYPES_BY_VEHICLE[vehicle.fuelType] : []).map((value) => ({
    value,
    label: t(`fuelLogType.${value}`),
  }));

  return {
    control: form.control,
    setFocus: form.setFocus,
    isEdit,
    // valasztani csak akkor kell, ha a jarmu tobbfele uzemanyagot kaphat
    fuelOptions: fuelOptions.length > 1 ? fuelOptions : null,
    // a mertekegyseg a kivalasztott uzemanyagtol fugg (aram = kWh)
    quantityLabel: t('fuelLog.quantity', {unit: t(`unit.${FUEL_UNIT_BY_TYPE[fuelType]}`)}),
    // a jarmu utolso ismert km-allasa segit kitolteni
    mileagePlaceholder: vehicle
      ? t('fuelLog.lastMileage', {mileage: formatMileage(vehicle.currentMileage)})
      : undefined,
    isSubmitting: form.formState.isSubmitting,
    serverError,
    onSubmit: () => void form.handleSubmit(submit)(),
    canDelete,
    deleting,
    onDelete: remove,
  };
}
