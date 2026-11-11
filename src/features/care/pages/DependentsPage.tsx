import { useNavigate } from 'react-router-dom';
import { Plus, UserPlus, Users, Pencil, Trash2 } from 'lucide-react';

import { useDependents, useDeleteDependent } from '@/hooks/useDependents';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { Profile } from '@/types';
import { PendingInvitesSection } from '@/components/caregiver/PendingInvitesSection';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
};

function calcAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}

export function DependentsPage() {
  const navigate = useNavigate();
  const { data: dependents, isLoading, isError } = useDependents();
  const deleteMutation = useDeleteDependent();

  const handleDelete = (dep: Profile) => {
    if (!window.confirm(`Remover ${dep.full_name}? Esta ação pode ser revertida.`)) return;
    deleteMutation.mutate(dep.id);
  };

  return (
    <div className="family-page">
      {/* Header da página */}
      <div className="page-heading mb-6 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <span
            className="
              flex h-11 w-11 items-center justify-center rounded-2xl
              bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]
            "
          >
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
              Meus dependentes
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Gerencie os prontuários das pessoas sob sua responsabilidade.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.DEPENDENT_NEW)}
          className="
            clinical-primary inline-flex items-center gap-2 rounded-xl
            bg-[var(--color-vitaly-primary)] px-4 py-2.5
            text-sm font-bold text-white transition
            hover:bg-[var(--color-vitaly-dark)]
          "
        >
          <Plus className="h-4 w-4" />
          Adicionar dependente
        </button>
      </div>

      <div className="mb-6">
        <PendingInvitesSection />
      </div>

      {/* Estados */}
      {isLoading && (
        <div className="family-grid grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl bg-[var(--color-surface-card)]"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="clinical-error rounded-2xl border p-6 text-center text-sm">
          Erro ao carregar dependentes. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && dependents?.length === 0 && (
        <div
          className="
            flex flex-col items-center gap-3 rounded-2xl
            border-2 border-dashed border-[var(--color-border-subtle)]
            bg-[var(--color-surface-card)] p-10 text-center
          "
        >
          <UserPlus className="h-10 w-10 text-[var(--color-vitaly-primary)]" />
          <p className="text-base font-semibold text-[var(--color-text-main)]">
            Nenhum dependente cadastrado
          </p>
          <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
            Adicione crianças, idosos ou familiares que você acompanha para
            gerenciar tratamentos e emergências.
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.DEPENDENT_NEW)}
            className="
              mt-2 inline-flex items-center gap-2 rounded-xl
              bg-[var(--color-vitaly-primary)] px-4 py-2.5
              text-sm font-bold text-white transition
              hover:bg-[var(--color-vitaly-dark)]
            "
          >
            <Plus className="h-4 w-4" />
            Adicionar primeiro dependente
          </button>
        </div>
      )}

      {!isLoading && !isError && dependents && dependents.length > 0 && (
        <div className="family-grid grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {dependents.map((dep) => (
            <article
              key={dep.id}
              className="
                dependent-card flex flex-col gap-4 rounded-2xl
                border border-[var(--color-border-subtle)]
                bg-[var(--color-surface-card)] p-5
                transition hover:border-[var(--color-vitaly-border)]
              "
            >
              <div className="flex items-start gap-3">
                <span
                  className="
                    flex h-12 w-12 shrink-0 items-center justify-center
                    rounded-2xl bg-[var(--color-vitaly-light)]
                    text-lg font-bold text-[var(--color-vitaly-dark)]
                  "
                >
                  {dep.full_name[0]?.toUpperCase() ?? '?'}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold text-[var(--color-text-main)]">
                    {dep.full_name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {PROFILE_TYPE_LABEL[dep.profile_type] ?? dep.profile_type} ·{' '}
                    {calcAge(dep.date_of_birth)} anos
                  </p>
                </div>
              </div>

              <div className="dependent-actions flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(ROUTE_PATHS.DEPENDENT_DETAIL.replace(':id', dep.id))
                  }
                  className="
                    clinical-primary inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[var(--color-vitaly-primary)]
                    px-3 py-2 text-xs font-bold text-white transition
                    hover:bg-[var(--color-vitaly-dark)]
                  "
                >
                  Ver prontuário
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(ROUTE_PATHS.DEPENDENT_EDIT.replace(':id', dep.id))
                  }
                  aria-label={`Editar ${dep.full_name}`}
                  className="
                    flex h-11 w-11 items-center justify-center rounded-xl
                    border border-[var(--color-border-subtle)]
                    text-[var(--color-text-muted)] transition
                    hover:border-[var(--color-vitaly-border)]
                    hover:text-[var(--color-vitaly-primary)]
                  "
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(dep)}
                  disabled={deleteMutation.isPending}
                  aria-label={`Remover ${dep.full_name}`}
                  className="
                    flex h-11 w-11 items-center justify-center rounded-xl
                    border border-[var(--color-border-subtle)]
                    text-[var(--color-text-muted)] transition
                    hover:border-[var(--color-critical)] hover:bg-[var(--color-critical-bg)] hover:text-[var(--color-critical)]
                    disabled:opacity-50
                  "
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
