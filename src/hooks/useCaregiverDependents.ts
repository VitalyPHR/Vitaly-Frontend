import { useQuery } from '@tanstack/react-query';

import { caregiverService } from '@/services/caregiverService';
import { useAuth } from '@/hooks/useAuth';

export function useCaregiverDependents() {
  const { user, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['caregiver-dependents', user?.id],
    queryFn: () => caregiverService.listMyDependentsAsCaregiver(),
    enabled: isAuthenticated && !!user,     // ⬅️ não dispara sem sessão
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response
        ?.status;
      // Não retry em 401/403 — sessão morta, retry não resolve
      if (status === 401 || status === 403) return false;
      return failureCount < 2;
    },
  });
}