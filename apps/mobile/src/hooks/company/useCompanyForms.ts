import {zodResolver} from '@hookform/resolvers/zod';
import {useCallback} from 'react';
import {useForm} from 'react-hook-form';

import {companyApi} from '@/api/companyApi';
import {useFormSubmit} from '@/hooks/common/useFormSubmit';
import {CreateCompanySchema} from '@/schemas/company/CreateCompanySchema';
import {JoinCompanySchema} from '@/schemas/company/JoinCompanySchema';
import {useAuthStore} from '@/store/useAuthStore';
import type {CreateCompanyRequest} from '@/types/company.types';

// Cegalapitas: a letrehozo lesz az admin. A backend uj tokenpart ad (mas szerepkorrel),
// ezert a teljes munkamenetet frissitjuk.
export function useCreateCompanyForm() {
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm({
    // elso hibajelzes a mezo elhagyasakor, utana mar gepeles kozben frissul
    mode: 'onTouched',
    resolver: zodResolver(CreateCompanySchema),
    defaultValues: {name: '', taxId: ''},
  });
  const action = useCallback(
    async (values: CreateCompanyRequest) => {
      await setSession(await companyApi.create(values));
    },
    [setSession],
  );
  const {serverError, submit} = useFormSubmit(action);
  return {
    control: form.control,
    setFocus: form.setFocus,
    isSubmitting: form.formState.isSubmitting,
    serverError,
    onSubmit: () => void form.handleSubmit(submit)(),
  };
}

// Csatlakozas tagkent az admintol kapott koddal.
export function useJoinCompanyForm() {
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm({
    // elso hibajelzes a mezo elhagyasakor, utana mar gepeles kozben frissul
    mode: 'onTouched',
    resolver: zodResolver(JoinCompanySchema),
    defaultValues: {joinCode: ''},
  });
  const action = useCallback(
    async ({joinCode}: {joinCode: string}) => {
      await setSession(await companyApi.join(joinCode));
    },
    [setSession],
  );
  const {serverError, submit} = useFormSubmit(action);
  return {
    control: form.control,
    setFocus: form.setFocus,
    isSubmitting: form.formState.isSubmitting,
    serverError,
    onSubmit: () => void form.handleSubmit(submit)(),
  };
}
