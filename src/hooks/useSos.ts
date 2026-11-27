import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { emergencyService } from '@/services/emergencyService';
import type {
  SosEvent,
  SosStatus,
  TriggerSosPayload,
} from '@/types';

// ── Lista de eventos (ativas + histórico) ─────────────────
export function useSosEvents(profileId: string | undefined) {
  return useQuery({
    queryKey: ['sos-events', profileId],
    queryFn: () =>
      emergencyService.listSosEvents(
        profileId ? { profile_id: profileId } : {},
      ),
    enabled: !!profileId,
    staleTime: 20_000,        // refaz a cada 20s se a tela ficar aberta
    refetchInterval: 30_000,  // polling enquanto aberta
  });
}

// ── Trigger ───────────────────────────────────────────────
export function useTriggerSos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: TriggerSosPayload) =>
      emergencyService.triggerSos(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sos-events'] });
    },
  });
}

// ── Resolve ───────────────────────────────────────────────
export function useResolveSos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      id: string;
      status: 'RESOLVIDO' | 'FALSO_ALARME' | 'SOCORRO_A_CAMINHO';
    }) => emergencyService.resolveSosEvent(vars.id, vars.status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sos-events'] });
    },
  });
}

// ── Report de notificações (lazy) ─────────────────────────
export function useSosNotificationsReport(eventId: string | null) {
  return useQuery({
    queryKey: ['sos-notifications', eventId],
    queryFn: () => emergencyService.getSosNotificationsReport(eventId!),
    enabled: !!eventId,
    staleTime: 15_000,
  });
}

// ── Util: separar ativos de histórico ─────────────────────
export function partitionSosEvents(events: SosEvent[] | undefined) {
  const active: SosEvent[] = [];
  const history: SosEvent[] = [];

  const activeStatuses: SosStatus[] = ['ALERTA_DISPARADO', 'SOCORRO_A_CAMINHO'];

  for (const e of events ?? []) {
    if (activeStatuses.includes(e.status)) active.push(e);
    else history.push(e);
  }

  return { active, history };
}