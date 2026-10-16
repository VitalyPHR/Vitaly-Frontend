import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, CheckCircle2, Loader2, XCircle, Calendar } from 'lucide-react';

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
    onError: (err: any, token) => {
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.[0] ||
        'Não foi possível aceitar o convite.';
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
    <section className="rounded-2xl border border-[var(--color-vitaly-border)] bg-[var(--color-vitaly-light)] p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-vitaly-primary)] text-white">
          <Mail className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-bold text-[var(--color-text-main)]">
            Convites de cuidado
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            {invites.length}{' '}
            {invites.length === 1
              ? 'convite pendente'
              : 'convites pendentes'}
          </p>
        </div>
      </div>

      <ul className="space-y-3">
        {invites.map((invite) => {
          const isAccepting =
            acceptMutation.isPending &&
            acceptMutation.variables === invite.invite_token;
          const error = errorByToken[invite.invite_token];

          return (
            <li
              key={invite.id}
              className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                    {invite.dependent_profile_name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
                    Convidado por {invite.invited_by_email}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-vitaly-light)] px-2 py-0.5 font-semibold text-[var(--color-vitaly-dark)]">
                      {PERMISSION_LABEL[invite.permission_level] ??
                        invite.permission_level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--color-text-muted)]">
                      <Calendar className="h-3 w-3" />
                      expira em{' '}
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
                    flex shrink-0 items-center justify-center gap-2
                    rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5
                    text-xs font-bold text-white
                    transition hover:bg-[var(--color-vitaly-dark)]
                    disabled:cursor-not-allowed disabled:opacity-60
                    focus-visible:outline-2 focus-visible:outline-offset-2
                    focus-visible:outline-[var(--color-vitaly-primary)]
                  "
                >
                  {isAccepting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Aceitando…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Aceitar
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-[var(--color-sos)]">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}