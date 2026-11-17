import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';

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
      <div className="rounded-xl border border-border-subtle bg-surface-card">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-text-main">
              Cuidadores
            </h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Pessoas autorizadas a acessar este prontuário.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="
              inline-flex min-h-9 items-center gap-1.5 rounded-lg
              bg-vitaly-primary px-3.5 py-1.5
              text-xs font-semibold text-white transition
              hover:bg-vitaly-dark
            "
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Convidar
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-5">
          {items.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm font-semibold text-text-main">
                Nenhum cuidador vinculado
              </p>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-text-muted">
                Convide familiares ou profissionais para acompanhar este dependente.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {items.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-main">
                      {c.caregiver_email ?? c.invited_email ?? '—'}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                      <span>{PERMISSION_LABEL[c.permission_level]}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          STATUS_TONE[c.status] ?? ''
                        }`}
                      >
                        {STATUS_LABEL[c.status] ?? c.status}
                      </span>
                    </p>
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