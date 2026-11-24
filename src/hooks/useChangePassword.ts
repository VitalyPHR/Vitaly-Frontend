import { useMutation } from '@tanstack/react-query';

import { authService } from '@/services/authService';

export interface ChangePasswordPayload {
  old_password?: string;
  new_password1: string;
  new_password2: string;
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      authService.passwordChange(payload),
  });
}
