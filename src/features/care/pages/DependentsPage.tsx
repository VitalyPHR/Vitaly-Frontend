import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';

import { useDependents, useDeleteDependent } from '@/hooks/useDependents';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { Profile } from '@/types';
import { PendingInvitesSection } from '@/components/caregiver/PendingInvitesSection';
import { CaregiverDependentsSection } from '@/components/caregiver/CaregiverDependentsSection';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  DEPENDENTE_CRIANCA: 'Criança',
  DEPENDENTE_IDOSO: 'Idoso',
};

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lowerPrepositions = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('pt-BR');
      if (index > 0 && lowerPrepositions.has(lower)) return lower;
      return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
    })
    .join(' ');
}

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
    if (!window.confirm(`Remover ${dep.full_name}? Esta ação pode ser revertida.`))
      return;
    deleteMutation.mutate(dep.id);
  };

  return (
    <div className="family-page space-y-6 pb-6 text-text-main">
      {/* Header da página */}
      <header className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Meus dependentes
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Gerencie os prontuários das pessoas sob sua responsabilidade.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.DEPENDENT_NEW)}
          className="
            inline-flex min-h-11 items-center gap-2 rounded-xl
            bg-vitaly-primary px-4 py-2.5
            text-sm font-semibold text-white transition
            hover:bg-vitaly-dark
          "
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Adicionar dependente
        </button>
      </header>

      <PendingInvitesSection />

      <CaregiverDependentsSection />

      {/* Estados */}
      {isLoading && (
        <div className="family-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl bg-surface-card"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="clinical-error rounded-xl border p-6 text-center text-sm">
          Erro ao carregar dependentes. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && dependents?.length === 0 && (
        <div
          className="
            clinical-panel flex flex-col items-center gap-2 rounded-xl
            border border-border-subtle
            bg-surface-card px-6 py-10 text-center
          "
        >
          <h2 className="text-base font-semibold tracking-tight text-text-main">
            Nenhum dependente cadastrado
          </h2>
          <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
            Adicione crianças, idosos ou familiares que você acompanha para
            gerenciar tratamentos e emergências.
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.DEPENDENT_NEW)}
            className="
              mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl
              border border-border-subtle bg-surface-bg px-4 py-2
              text-xs font-semibold text-vitaly-primary transition
              hover:bg-vitaly-light
            "
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Adicionar primeiro dependente
          </button>
        </div>
      )}

      {!isLoading && !isError && dependents && dependents.length > 0 && (
        <div className="family-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {dependents.map((dep) => (
            <article
              key={dep.id}
              className="
                dependent-card flex flex-col gap-4 rounded-xl
                border border-border-subtle
                bg-surface-card p-5
                transition hover:border-vitaly-border
              "
            >
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="
                    flex h-11 w-11 shrink-0 items-center justify-center
                    rounded-full bg-vitaly-light
                    text-sm font-bold text-vitaly-primary
                  "
                >
                  {dep.full_name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase() || '?'}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-semibold tracking-tight capitalize text-text-main">
                    {formatDisplayName(dep.full_name)}
                  </h3>
                  <p className="mt-0.5 text-xs text-text-muted tabular-nums">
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
                    inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-vitaly-primary
                    px-3 py-2 text-xs font-semibold text-white transition
                    hover:bg-vitaly-dark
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
                    flex h-10 w-10 items-center justify-center rounded-xl
                    border border-border-subtle
                    text-text-muted transition
                    hover:border-vitaly-border
                    hover:text-vitaly-primary
                  "
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(dep)}
                  disabled={deleteMutation.isPending}
                  aria-label={`Remover ${dep.full_name}`}
                  className="
                    flex h-10 w-10 items-center justify-center rounded-xl
                    border border-border-subtle
                    text-text-muted transition
                    hover:border-critical hover:bg-critical-bg hover:text-critical
                    disabled:opacity-50
                  "
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
