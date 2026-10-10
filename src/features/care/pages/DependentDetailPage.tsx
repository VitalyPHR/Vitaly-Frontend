import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Pencil,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

import { useDependent } from '@/hooks/useDependents';
import {
  useCaregivers,
  useInviteCaregiver,
  useRevokeCaregiver,
} from '@/hooks/useCaregivers';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { CaregiverPermission } from '@/types';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
  TITULAR: 'Titular',
};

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

export function DependentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: dep, isLoading } = useDependent(id);
  const { data: caregivers } = useCaregivers(id);

  const inviteMutation = useInviteCaregiver();
  const revokeMutation = useRevokeCaregiver();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePermission, setInvitePermission] =
    useState<CaregiverPermission>('VISUALIZACAO');
  const [inviteError, setInviteError] = useState<string | null>(null);

  if (isLoading || !dep) {
    return (
      <div className="h-96 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
    );
  }

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    try {
      await inviteMutation.mutateAsync({
        dependent_profile_id: dep.id,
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

  const activeCaregivers = caregivers?.filter((c) => c.status === 'ATIVO') ?? [];
  const pendingCaregivers =
    caregivers?.filter((c) => c.status === 'PENDENTE') ?? [];

  return (
    <div className="mx-auto max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(ROUTE_PATHS.DEPENDENTS)}
        className="
          mb-4 inline-flex items-center gap-1.5 text-xs font-semibold
          text-[var(--color-vitaly-primary)] hover:underline
        "
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Voltar para dependentes
      </button>

      {/* Card do dependente */}
      <div
        className="
          mb-5 overflow-hidden rounded-2xl
          border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)]
        "
      >
        <div
          className="h-24 bg-gradient-to-br from-[var(--color-vitaly-primary)] to-[var(--color-vitaly-dark)]"
          aria-hidden
        />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <span
                className="
                  flex h-20 w-20 items-center justify-center rounded-2xl
                  border-4 border-[var(--color-surface-card)]
                  bg-[var(--color-vitaly-light)]
                  text-3xl font-bold text-[var(--color-vitaly-dark)]
                  shadow-sm
                "
              >
                {dep.full_name[0]?.toUpperCase() ?? '?'}
              </span>
              <div className="pb-2">
                <h1 className="text-xl font-bold text-[var(--color-text-main)]">
                  {dep.full_name}
                </h1>
                <p className="text-sm text-[var(--color-text-muted)]">
                  {PROFILE_TYPE_LABEL[dep.profile_type] ?? dep.profile_type} ·{' '}
                  {new Date(dep.date_of_birth).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate(ROUTE_PATHS.DEPENDENT_EDIT.replace(':id', dep.id))
              }
              className="
                inline-flex items-center gap-2 rounded-xl border
                border-[var(--color-border-subtle)] px-4 py-2
                text-sm font-semibold text-[var(--color-text-main)]
                transition hover:border-[var(--color-vitaly-border)]
                hover:bg-[var(--color-vitaly-light)]/40
              "
            >
              <Pencil className="h-4 w-4" />
              Editar
            </button>
          </div>

          <div className="mt-6 grid gap-4 border-t border-[var(--color-border-subtle)] pt-5 sm:grid-cols-2">
            <InfoRow label="CPF" value={dep.cpf ?? 'Não informado'} />
            <InfoRow
              label="Gênero"
              value={dep.gender_biologic === 'M' ? 'Masculino' : 'Feminino'}
            />
          </div>
        </div>
      </div>

      {/* Cuidadores */}
      <div
        className="
          rounded-2xl border border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)]
        "
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
          <div className="flex items-center gap-3">
            <span
              className="
                flex h-10 w-10 items-center justify-center rounded-xl
                bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]
              "
            >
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
          {!caregivers || caregivers.length === 0 ? (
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
              {[...activeCaregivers, ...pendingCaregivers].map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="
                        flex h-10 w-10 items-center justify-center
                        rounded-full bg-[var(--color-surface-bg)]
                        text-sm font-bold text-[var(--color-text-muted)]
                      "
                    >
                      <Mail className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text-main)]">
                        {c.caregiver_email ?? c.invited_email ?? '—'}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
                        <span>{PERMISSION_LABEL[c.permission_level]}</span>
                        <span
                          className={`
                            rounded-full px-2 py-0.5 text-[10px] font-bold
                            ${STATUS_TONE[c.status]}
                          `}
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
                        inline-flex items-center gap-1.5 rounded-lg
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

      {/* Modal de convite */}
      {inviteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setInviteOpen(false)}
        >
          <div className="w-full max-w-md rounded-2xl bg-[var(--color-surface-card)] p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[var(--color-text-main)]">
                  Convidar cuidador
                </h3>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Envie um convite por email. A pessoa receberá um link para
                  aceitar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-bg)]"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label
                  htmlFor="invite_email"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]"
                >
                  Email do cuidador
                </label>
                <input
                  id="invite_email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="
                    h-12 w-full rounded-xl border border-[var(--color-border-subtle)]
                    bg-[var(--color-surface-bg)] px-4 text-sm
                    text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]
                    focus:border-transparent focus:outline-none focus:ring-2
                    focus:ring-[var(--color-vitaly-primary)]
                  "
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="permission"
                  className="mb-1.5 block text-sm font-semibold text-[var(--color-text-main)]"
                >
                  Nível de permissão
                </label>
                <select
                  id="permission"
                  value={invitePermission}
                  onChange={(e) =>
                    setInvitePermission(e.target.value as CaregiverPermission)
                  }
                  className="
                    h-12 w-full rounded-xl border border-[var(--color-border-subtle)]
                    bg-[var(--color-surface-bg)] px-4 text-sm
                    text-[var(--color-text-main)]
                    focus:border-transparent focus:outline-none focus:ring-2
                    focus:ring-[var(--color-vitaly-primary)]
                  "
                >
                  <option value="VISUALIZACAO">Visualização</option>
                  <option value="GESTAO_COMPLETA">Gestão completa</option>
                  <option value="APENAS_EMERGENCIA">Apenas emergência</option>
                </select>
              </div>

              {inviteError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[var(--color-sos)]">
                  {inviteError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="
                    flex-1 rounded-xl border border-[var(--color-border-subtle)]
                    bg-[var(--color-surface-card)] px-4 py-3 text-sm font-semibold
                    text-[var(--color-text-main)] transition
                    hover:bg-[var(--color-vitaly-light)]/40
                  "
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={inviteMutation.isPending}
                  className="
                    flex-1 rounded-xl bg-[var(--color-vitaly-primary)]
                    px-4 py-3 text-sm font-bold text-white transition
                    hover:bg-[var(--color-vitaly-dark)] disabled:opacity-60
                  "
                >
                  {inviteMutation.isPending ? 'Enviando…' : 'Enviar convite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      <p className="mt-1 text-sm font-medium text-[var(--color-text-main)]">
        {value}
      </p>
    </div>
  );
}