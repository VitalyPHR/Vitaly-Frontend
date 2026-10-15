import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { emergencyService } from '@/services/emergencyService';
import type {
  CreateEmergencyContactPayload,
  UpdateEmergencyContactPayload,
} from '@/services/emergencyService';
import type { UpdateEmergencyProfilePayload } from '@/types';
import { qk } from '@/lib/queryKeys';

// ── Perfil crítico ────────────────────────────────────────────
export function useEmergencyProfile(profileId: string | undefined) {
  return useQuery({
    queryKey: profileId ? qk.emergencyProfile(profileId) : ['emergency', 'profile'],
    queryFn: () => emergencyService.getProfile(profileId!),
    enabled: !!profileId,
  });
}

export function useUpdateEmergencyProfile(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateEmergencyProfilePayload) =>
      emergencyService.updateProfile(profileId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.emergencyProfile(profileId) });
    },
  });
}

// ── Contatos ──────────────────────────────────────────────────
export function useEmergencyContacts(profileId: string | undefined) {
  return useQuery({
    queryKey: profileId ? qk.emergencyContacts(profileId) : ['emergency', 'contacts'],
    queryFn: () => emergencyService.listContacts(profileId!),
    enabled: !!profileId,
  });
}

export function useCreateEmergencyContact(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEmergencyContactPayload) =>
      emergencyService.createContact(profileId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.emergencyContacts(profileId) });
      qc.invalidateQueries({ queryKey: qk.emergencyProfile(profileId) });
    },
  });
}

export function useUpdateEmergencyContact(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateEmergencyContactPayload;
    }) => emergencyService.updateContact(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.emergencyContacts(profileId) });
      qc.invalidateQueries({ queryKey: qk.emergencyProfile(profileId) });
    },
  });
}

export function useDeleteEmergencyContact(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => emergencyService.deleteContact(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.emergencyContacts(profileId) });
      qc.invalidateQueries({ queryKey: qk.emergencyProfile(profileId) });
    },
  });
}