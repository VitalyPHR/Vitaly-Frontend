import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, Plus, UserCircle } from 'lucide-react';

import { useTreatments } from '@/hooks/useTreatments';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { TreatmentCard } from '@/components/treatments/TreatmentCard';
import type { TreatmentStatus } from '@/types';
import { useProfileInteractions } from '@/hooks/useProfileInteractions';
import { InteractionAlerts } from '@/components/treatments/InteractionAlerts';


type FilterStatus = 'ALL' | TreatmentStatus;

const FILTERS: { key: FilterStatus; label: string }[] = [
  { key: 'ATIVO', label: 'Ativos' },
  { key: 'PAUSADO', label: 'Pausados' },
  { key: 'CONCLUIDO', label: 'Concluídos' },
  { key: 'ALL', label: 'Todos' },
];

export function TreatmentsPage() {
  const navigate = useNavigate();
  const { activeProfile } = useProfile();
  const [status, setStatus] = useState<FilterStatus>('ATIVO');

  const { data: treatments, isLoading, isError } = useTreatments(
    activeProfile?.id,
    status === 'ALL' ? {} : { status },
  );

  const { interactions } = useProfileInteractions(activeProfile?.id);

  if (!activeProfile) {
    return (
      <EmptyState
        icon={<UserCircle className="h-10 w-10" />}
        title="Selecione um perfil"
        description="Escolha um perfil no topo da tela para ver os tratamentos."
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
            <Pill className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--color-text-main)] sm:text-2xl">
              Tratamentos
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              {activeProfile.full_name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.TREATMENT_NEW)}
          className="
            inline-flex items-center gap-2 rounded-xl
            bg-[var(--color-vitaly-primary)] px-4 py-2.5
            text-sm font-bold text-white transition
            hover:bg-[var(--color-vitaly-dark)]
          "
        >
          <Plus className="h-4 w-4" />
          Novo tratamento
        </button>
      </div>

      <InteractionAlerts interactions={interactions} />

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setStatus(f.key)}
            className={`
              rounded-full px-3.5 py-1.5 text-xs font-semibold transition
              ${
                status === f.key
                  ? 'bg-[var(--color-vitaly-primary)] text-white'
                  : 'bg-[var(--color-surface-card)] text-[var(--color-text-muted)] hover:bg-[var(--color-vitaly-light)] hover:text-[var(--color-vitaly-dark)]'
              }
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Estados */}
      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl bg-[var(--color-surface-card)]"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-[var(--color-sos)]">
          Erro ao carregar tratamentos. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && treatments?.length === 0 && (
        <EmptyState
          icon={<Pill className="h-10 w-10" />}
          title={
            status === 'ATIVO'
              ? 'Nenhum tratamento ativo'
              : 'Nenhum tratamento encontrado'
          }
          description="Adicione medicamentos para acompanhar doses, estoque e interações."
          action={{
            label: 'Novo tratamento',
            onClick: () => navigate(ROUTE_PATHS.TREATMENT_NEW),
          }}
        />
      )}

      {!isLoading && !isError && treatments && treatments.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {treatments.map((t) => (
            <TreatmentCard key={t.id} treatment={t} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Empty state reutilizável
// ─────────────────────────────────────────────────────────────

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div
      className="
        flex flex-col items-center gap-3 rounded-2xl
        border-2 border-dashed border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)] p-10 text-center
      "
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
        {icon}
      </span>
      <p className="text-base font-semibold text-[var(--color-text-main)]">
        {title}
      </p>
      <p className="max-w-sm text-sm text-[var(--color-text-muted)]">
        {description}
      </p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="
            mt-2 inline-flex items-center gap-2 rounded-xl
            bg-[var(--color-vitaly-primary)] px-4 py-2.5
            text-sm font-bold text-white transition
            hover:bg-[var(--color-vitaly-dark)]
          "
        >
          <Plus className="h-4 w-4" />
          {action.label}
        </button>
      )}
    </div>
  );
}