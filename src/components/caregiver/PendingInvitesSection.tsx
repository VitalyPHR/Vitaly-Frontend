import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2 } from 'lucide-react';
import { isAxiosError } from 'axios';

import { caregiverService } from '@/services/caregiverService';
import type { MyPendingInvite } from '@/types';

const PERMISSION_LABEL: Record<string, string> = {
  VISUALIZACAO: 'Visualização',
  GESTAO_COMPLETA: 'Gestão completa',
  APENAS_EMERGENCIA: 'Apenas emergência',
};

export function PendingInvitesSection() {
  const queryClient = useQueryClient();
  const [errorByToken, setErrorByToken] = useState<Record<string, string>>({});

  const { data: invites = [], isLoading } = useQuery({
    queryKey: ['caregiver-invites-pending'],
    queryFn: () => caregiverService.listMyPendingInvites(),
  });

  const acceptMutation = useMutation({
    mutationFn: (token: string) => caregiverService.acceptInvite(token),
    onSuccess: (_data, token) => {
      // Remove o card da lista imediatamente (optimistic)
      queryClient.setQueryData<MyPendingInvite[]>(
        ['caregiver-invites-pending'],
        (prev) => prev?.filter((i) => i.invite_token !== token) ?? [],
      );
      // Revalida perfis (novo dependente aparece na lista de perfis)
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['dependents'] });
      queryClient.invalidateQueries({ queryKey: ['caregiver-invites-pending'] });
    },
    onError: (err, token) => {
      const data = isAxiosError<{ detail?: unknown; 0?: unknown }>(err)
        ? err.response?.data : undefined;
      const detail = data?.detail ?? data?.[0];
      const message = typeof detail === 'string'
        ? detail : 'Não foi possível aceitar o convite.';
      setErrorByToken((prev) => ({ ...prev, [token]: message }));
    },
  });

  const handleAccept = (token: string) => {
    setErrorByToken((prev) => {
      const next = { ...prev };
      delete next[token];
      return next;
    });
    acceptMutation.mutate(token);
  };

  // Não renderiza nada enquanto carrega nem quando vazio
  if (isLoading || invites.length === 0) return null;

  return (
    <section className="rounded-xl border border-vitaly-border bg-vitaly-light/60 p-4 sm:p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-text-main">
          Convites de cuidado
        </h2>
        <span className="text-xs font-medium text-text-muted tabular-nums">
          {invites.length}{' '}
          {invites.length === 1 ? 'convite pendente' : 'convites pendentes'}
        </span>
      </div>

      <ul className="space-y-2.5">
        {invites.map((invite) => {
          const isAccepting =
            acceptMutation.isPending &&
            acceptMutation.variables === invite.invite_token;
          const error = errorByToken[invite.invite_token];

          return (
            <li
              key={invite.id}
              className="rounded-xl border border-border-subtle bg-surface-card p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-text-main">
                    {invite.dependent_profile_name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-text-muted">
                    Convidado por {invite.invited_by_email}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span className="inline-flex items-center rounded-full bg-vitaly-light px-2.5 py-0.5 font-semibold text-vitaly-dark">
                      {PERMISSION_LABEL[invite.permission_level] ??
                        invite.permission_level}
                    </span>
                    <span className="text-text-muted">
                      · Expira em{' '}
                      {new Date(invite.invite_expires_at).toLocaleDateString(
                        'pt-BR',
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleAccept(invite.invite_token)}
                  disabled={isAccepting}
                  className="
                    flex min-h-10 shrink-0 items-center justify-center gap-2
                    rounded-xl bg-vitaly-primary px-4 py-2
                    text-xs font-semibold text-white
                    transition hover:bg-vitaly-dark
                    disabled:cursor-not-allowed disabled:opacity-60
                  "
                >
                  {isAccepting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Aceitando…
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Aceitar
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="clinical-error mt-3 rounded-lg border p-3 text-xs">
                  {error}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
