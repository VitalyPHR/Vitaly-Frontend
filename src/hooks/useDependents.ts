import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileService } from '@/services/profileService';
import type { CreateDependentPayload, UpdateProfilePayload } from '@/types';

export const DEPENDENTS_KEY = ['dependents'] as const;

export function useDependents() {
  return useQuery({
    queryKey: DEPENDENTS_KEY,
    queryFn: profileService.listDependents,
    staleTime: 1000 * 60 * 5,
  });
}

export function useDependent(id: string | undefined) {
  return useQuery({
    queryKey: ['dependents', id],
    queryFn: () => profileService.getDependent(id!),
    enabled: !!id,
  });
}

export function useCreateDependent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateDependentPayload) =>
      profileService.createDependent(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEPENDENTS_KEY });
    },
  });
}

export function useUpdateDependent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProfilePayload;
    }) => profileService.updateDependent(id, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: DEPENDENTS_KEY });
      qc.invalidateQueries({ queryKey: ['dependents', id] });
    },
  });
}

export function useDeleteDependent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => profileService.deleteDependent(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DEPENDENTS_KEY });
    },
  });
}