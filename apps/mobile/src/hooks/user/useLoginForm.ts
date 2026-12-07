import {zodResolver} from '@hookform/resolvers/zod';
import {useCallback} from 'react';
import {useForm} from 'react-hook-form';

import {authApi} from '@/api/authApi';
import {useFormSubmit} from '@/hooks/common/useFormSubmit';
import {UserLoginSchema} from '@/schemas/user/UserLoginSchema';
import {useAuthStore} from '@/store/useAuthStore';

export function useLoginForm() {
  const setSession = useAuthStore((state) => state.setSession);
  const form = useForm({
    // elso hibajelzes a mezo elhagyasakor, utana mar gepeles kozben frissul
    mode: 'onTouched',
    resolver: zodResolver(UserLoginSchema),
    defaultValues: {email: '', password: ''},
  });

  // Sikeres belepes utan az (auth) layout atiranyit a fooldalra.
  const action = useCallback(
    async (values: {email: string; password: string}) => {
      await setSession(await authApi.login(values));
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
