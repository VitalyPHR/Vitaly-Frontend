import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { sosService, type SosFilters, type TriggerSosPayload } from '@/services/sosService';
import type { SosStatus } from '@/types';
import { qk } from '@/lib/queryKeys';

export function useSosEvents(
  profileId: string | undefined,
  filters: SosFilters = {},
) {
  return useQuery({
    queryKey: profileId ? qk.sosEvents(profileId, filters) : ['sos-events'],
    queryFn: () => sosService.list(profileId!, filters),
    enabled: !!profileId,
  });
}

export function useSosEvent(id: string | undefined) {
  return useQuery({
    queryKey: id ? qk.sosEvent(id) : ['sos-events', 'detail'],
    queryFn: () => sosService.get(id!),
    enabled: !!id,
  });
}

export function useTriggerSos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: TriggerSosPayload) => sosService.trigger(payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['sos-events', vars.profile_id] });
    },
  });
}

export function useResolveSos(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: Extract<SosStatus, 'RESOLVIDO' | 'FALSO_ALARME' | 'SOCORRO_A_CAMINHO'>;
    }) => sosService.resolve(id, status),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['sos-events', profileId] });
      qc.invalidateQueries({ queryKey: qk.sosEvent(vars.id) });
    },
  });
}