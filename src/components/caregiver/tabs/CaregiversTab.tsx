import { useState, type FormEvent } from 'react';
import { Mail, Shield, Trash2, UserPlus, Users } from 'lucide-react';

import {
  useCaregivers,
  useInviteCaregiver,
  useRevokeCaregiver,
} from '@/hooks/useCaregivers';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import type { CaregiverPermission } from '@/types';

const PERMISSION_LABEL: Record<CaregiverPermission, string> = {
  VISUALIZACAO: 'Visualização',
  GESTAO_COMPLETA: 'Gestão completa',
  APENAS_EMERGENCIA: 'Apenas emergência',
};

const STATUS_LABEL: Record<string, string> = {
  PENDENTE: 'Pendente',
  ATIVO: 'Ativo',
  REVOGADO: 'Revogado',
};

const STATUS_TONE: Record<string, string> = {
  PENDENTE: 'bg-amber-50 text-amber-700',
  ATIVO: 'bg-emerald-50 text-emerald-700',
  REVOGADO: 'bg-red-50 text-red-700',
};

interface CaregiversTabProps {
  profileId: string;
}

export function CaregiversTab({ profileId }: CaregiversTabProps) {
  const { data: caregivers } = useCaregivers(profileId);
  const inviteMutation = useInviteCaregiver();
  const revokeMutation = useRevokeCaregiver();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePermission, setInvitePermission] =
    useState<CaregiverPermission>('VISUALIZACAO');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    try {
      await inviteMutation.mutateAsync({
        dependent_profile_id: profileId,
        caregiver_email: inviteEmail,
        permission_level: invitePermission,
      });
      setInviteOpen(false);
      setInviteEmail('');
      setInvitePermission('VISUALIZACAO');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Erro ao enviar convite. Verifique o email.';
      setInviteError(msg);
    }
  };

  const handleRevoke = (linkId: string, name: string) => {
    if (!window.confirm(`Revogar acesso de ${name}?`)) return;
    revokeMutation.mutate(linkId);
  };

  const active = caregivers?.filter((c) => c.status === 'ATIVO') ?? [];
  const pending = caregivers?.filter((c) => c.status === 'PENDENTE') ?? [];
  const items = [...active, ...pending];

  return (
    <>
      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text-main)]">
                Cuidadores
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                Pessoas autorizadas a acessar este prontuário.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="
              inline-flex items-center gap-2 rounded-xl
              bg-[var(--color-vitaly-primary)] px-3 py-2
              text-xs font-bold text-white transition
              hover:bg-[var(--color-vitaly-dark)]
            "
          >
            <UserPlus className="h-3.5 w-3.5" />
            Convidar
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-5">
          {items.length === 0 ? (
            <div className="py-6 text-center">
              <Shield className="mx-auto mb-2 h-8 w-8 text-[var(--color-text-muted)]" />
              <p className="text-sm font-medium text-[var(--color-text-main)]">
                Nenhum cuidador vinculado
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Convide familiares ou profissionais para acompanhar este
                dependente.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border-subtle)]">
              {items.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                        {c.caregiver_email ?? c.invited_email ?? '—'}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                        <span>{PERMISSION_LABEL[c.permission_level]}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            STATUS_TONE[c.status] ?? ''
                          }`}
                        >
                          {STATUS_LABEL[c.status] ?? c.status}
                        </span>
                      </p>
                    </div>
                  </div>

                  {c.status !== 'REVOGADO' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleRevoke(
                          c.id,
                          c.caregiver_email ?? c.invited_email ?? 'este cuidador',
                        )
                      }
                      disabled={revokeMutation.isPending}
                      className="
                        inline-flex shrink-0 items-center gap-1.5 rounded-lg
                        border border-[var(--color-border-subtle)]
                        px-3 py-1.5 text-xs font-semibold
                        text-[var(--color-sos)] transition
                        hover:border-red-200 hover:bg-red-50
                        disabled:opacity-50
                      "
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revogar
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Convidar cuidador"
        description="Envie um convite por email. A pessoa receberá um link para aceitar."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label htmlFor="invite_email" className={labelClass}>
              Email do cuidador
            </label>
            <input
              id="invite_email"
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="exemplo@email.com"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="permission" className={labelClass}>
              Nível de permissão
            </label>
            <select
              id="permission"
              value={invitePermission}
              onChange={(e) =>
                setInvitePermission(e.target.value as CaregiverPermission)
              }
              className={inputClass}
            >
              <option value="VISUALIZACAO">Visualização</option>
              <option value="GESTAO_COMPLETA">Gestão completa</option>
              <option value="APENAS_EMERGENCIA">Apenas emergência</option>
            </select>
          </div>

          {inviteError && <div className={errorClass}>{inviteError}</div>}

          <div className={buttonRowClass}>
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className={secondaryButtonClass}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={inviteMutation.isPending}
              className={primaryButtonClass}
            >
              {inviteMutation.isPending ? 'Enviando…' : 'Enviar convite'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}