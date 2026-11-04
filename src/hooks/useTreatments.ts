import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  treatmentService,
  type TreatmentFilters,
} from '@/services/treatmentService';
import type {
  CreateTreatmentPayload,
  UpdateTreatmentPayload,
} from '@/types';
import { qk } from '@/lib/queryKeys';

export function useTreatments(
  profileId: string | undefined,
  filters: TreatmentFilters = {},
) {
  return useQuery({
    queryKey: profileId ? qk.treatments(profileId, filters) : ['treatments'],
    queryFn: () => treatmentService.list(profileId!, filters),
    enabled: !!profileId,
  });
}

export function useTreatment(id: string | undefined) {
  return useQuery({
    queryKey: id ? qk.treatment(id) : ['treatments', 'detail'],
    queryFn: () => treatmentService.get(id!),
    enabled: !!id,
  });
}

export function useTreatmentStock(id: string | undefined) {
  return useQuery({
    queryKey: id ? qk.treatmentStock(id) : ['treatments', 'stock'],
    queryFn: () => treatmentService.getStock(id!),
    enabled: !!id,
  });
}

export function useCreateTreatment(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTreatmentPayload) =>
      treatmentService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['treatments', profileId] });
    },
  });
}

export function useUpdateTreatment(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateTreatmentPayload;
    }) => treatmentService.update(id, payload),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['treatments', profileId] });
      qc.invalidateQueries({ queryKey: qk.treatment(vars.id) });
      qc.invalidateQueries({ queryKey: qk.treatmentStock(vars.id) });
    },
  });
}

export function useDeleteTreatment(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => treatmentService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['treatments', profileId] });
    },
  });
}

export function useConfirmDose(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      treatmentId,
      scheduleId,
    }: {
      treatmentId: string;
      scheduleId: string;
    }) => treatmentService.confirmDose(treatmentId, scheduleId),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['treatment-schedules'] });
      qc.invalidateQueries({ queryKey: ['treatments', profileId] });
      qc.invalidateQueries({ queryKey: qk.treatment(vars.treatmentId) });
      qc.invalidateQueries({ queryKey: qk.treatmentStock(vars.treatmentId) });
    },
  });
}
