import {zodResolver} from '@hookform/resolvers/zod';
import {router, usePreventRemove} from 'expo-router';
import {useCallback, useEffect, useRef} from 'react';
import {useForm} from 'react-hook-form';
import {useTranslation} from 'react-i18next';

import {createVehicle, getVehicle, updateVehicle} from '@/db/repositories/vehicleRepository';
import {useFormSubmit} from '@/hooks/common/useFormSubmit';
import {VehicleSchema} from '@/schemas/vehicle/VehicleSchema';
import {useCurrentUser} from '@/store/useAuthStore';
import {notifyLocalChange} from '@/sync/syncEngine';
import type {FuelType, VehicleInput} from '@/types/vehicle.types';
import {confirmAction} from '@/utils/confirm';

// Uj jarmu felvetele, vagy vehicleId eseten a meglevo szerkesztese. A mentes a helyi
// SQLite-ba megy (internet nelkul is mukodik), a szerverre a szinkron viszi fel.
export function useVehicleForm(vehicleId?: string) {
  const {t} = useTranslation();
  const user = useCurrentUser();
  const isEdit = !!vehicleId;

  const form = useForm({
    // elso hibajelzes a mezo elhagyasakor, utana mar gepeles kozben frissul
    mode: 'onTouched',
    resolver: zodResolver(VehicleSchema),
    defaultValues: {
      make: '',
      model: '',
      year: '',
      currentMileage: '',
      licensePlate: '',
      fuelType: 'GASOLINE' as FuelType,
      engineType: '',
      vin: '',
      isCompanyVehicle: true,
    },
  });
  const {reset} = form;

  // Vissza gomb / csuszas / Android vissza: ha az urlap modositva van, megerositest kerunk.
  // A sikeres mentes utan (saved) mar nem kerdez, mert az router.back() is "elhagyas".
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

  // Szerkeszteskor a meglevo adatokkal toltjuk ki az urlapot.
  useEffect(() => {
    if (!vehicleId) {
      return;
    }
    void getVehicle(vehicleId).then((v) => {
      if (v) {
        reset({
          make: v.make,
          model: v.model,
          year: String(v.year),
          currentMileage: String(v.currentMileage),
          licensePlate: v.licensePlate ?? '',
          fuelType: v.fuelType,
          engineType: v.engineType ?? '',
          vin: v.vin ?? '',
          isCompanyVehicle: v.companyId !== null,
        });
      }
    });
  }, [vehicleId, reset]);

  const action = useCallback(
    async (input: VehicleInput) => {
      if (vehicleId) {
        await updateVehicle(vehicleId, input);
      } else {
        await createVehicle(input, user);
      }
      notifyLocalChange();
      saved.current = true;
      router.back();
    },
    [vehicleId, user],
  );
  const {serverError, submit} = useFormSubmit(action);

  return {
    control: form.control,
    setFocus: form.setFocus,
    isEdit,
    // a kapcsolo csak uj jarmunel es csak ceges felhasznalonal latszik
    showCompanySwitch: !isEdit && !!user.companyId,
    isSubmitting: form.formState.isSubmitting,
    serverError,
    onSubmit: () => void form.handleSubmit(submit)(),
  };
}
