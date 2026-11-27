import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  vaccinationService,
  type VaccinationFilters,
  type CreateVaccinationPayload,
  type UpdateVaccinationPayload,
} from '@/services/vaccinationService';
import { qk } from '@/lib/queryKeys';

export function useVaccinations(
  profileId: string | undefined,
  filters: VaccinationFilters = {},
) {
  return useQuery({
    queryKey: profileId ? qk.vaccinations(profileId, filters) : ['vaccinations'],
    queryFn: () => vaccinationService.list(profileId!, filters),
    enabled: !!profileId,
  });
}

export function useCreateVaccination(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateVaccinationPayload) =>
      vaccinationService.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vaccinations', profileId] });
    },
  });
}

export function useUpdateVaccination(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateVaccinationPayload;
    }) => vaccinationService.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vaccinations', profileId] });
    },
  });
}

export function useDeleteVaccination(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vaccinationService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vaccinations', profileId] });
    },
  });
}