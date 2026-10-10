import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { caregiverService } from '@/services/caregiverService';
import type { InviteCaregiverPayload } from '@/types';

export function useCaregivers(profileId: string | undefined) {
  return useQuery({
    queryKey: ['caregivers', profileId],
    queryFn: () => caregiverService.listCaregiversForProfile(profileId!),
    enabled: !!profileId,
  });
}

export function useInviteCaregiver() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: InviteCaregiverPayload) =>
      caregiverService.inviteCaregiver(payload),
    onSuccess: (_, { dependent_profile_id }) => {
      qc.invalidateQueries({ queryKey: ['caregivers', dependent_profile_id] });
    },
  });
}

export function useRevokeCaregiver() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (linkId: string) => caregiverService.revokeCaregiver(linkId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['caregivers'] });
    },
  });
}

export function useMyDependentsAsCaregiver() {
  return useQuery({
    queryKey: ['caregivers', 'my-dependents'],
    queryFn: caregiverService.listMyDependentsAsCaregiver,
    staleTime: 1000 * 60 * 5,
  });
}