import {zodResolver} from '@hookform/resolvers/zod';
import {useCallback} from 'react';
import {useForm} from 'react-hook-form';

import {authApi} from '@/api/authApi';
import {useFormSubmit} from '@/hooks/common/useFormSubmit';
import {UserRegisterSchema} from '@/schemas/user/UserRegisterSchema';
import {useAuthStore} from '@/store/useAuthStore';
import type {RegisterRequest} from '@/types/auth.types';

export function useRegistrationForm() {
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm({
    // elso hibajelzes a mezo elhagyasakor, utana mar gepeles kozben frissul
    mode: 'onTouched',
    resolver: zodResolver(UserRegisterSchema),
    defaultValues: {firstName: '', lastName: '', email: '', password: ''},
  });

  const action = useCallback(
    async (values: RegisterRequest) => {
      await setSession(await authApi.register(values));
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
