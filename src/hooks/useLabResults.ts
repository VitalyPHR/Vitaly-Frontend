import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  labResultService,
  type LabResultFilters,
  type CreateLabResultPayload,
  type UpdateLabResultPayload,
} from '@/services/labResultService';
import { qk } from '@/lib/queryKeys';

export function useLabResults(
  profileId: string | undefined,
  filters: LabResultFilters = {},
) {
  return useQuery({
    queryKey: profileId ? qk.labResults(profileId, filters) : ['lab-results'],
    queryFn: () => labResultService.list(profileId!, filters),
    enabled: !!profileId,
  });
}

export function useCreateLabResult(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabResultPayload) =>
      labResultService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lab-results', profileId] });
    },
  });
}

export function useUpdateLabResult(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateLabResultPayload;
    }) => labResultService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lab-results', profileId] });
    },
  });
}

export function useDeleteLabResult(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => labResultService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lab-results', profileId] });
    },
  });
}