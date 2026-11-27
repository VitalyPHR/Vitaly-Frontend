import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';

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
        title="Selecione um perfil"
        description="Escolha um perfil no topo da tela para ver os tratamentos."
      />
    );
  }

  return (
    <div className="space-y-5 pb-6 text-text-main">
      {/* Header */}
      <header className="page-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Tratamentos
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Medicamentos, posologia e controle de estoque de{' '}
            <strong className="font-semibold capitalize text-text-main">
              {formatDisplayName(activeProfile.full_name)}
            </strong>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.TREATMENT_NEW)}
          className="
            inline-flex min-h-11 items-center gap-2 rounded-xl
            bg-vitaly-primary px-4 py-2.5
            text-sm font-semibold text-white transition
            hover:bg-vitaly-dark
          "
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo tratamento
        </button>
      </header>

      <InteractionAlerts interactions={interactions} />

      {/* Filtros */}
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setStatus(f.key)}
            className={`
              rounded-full px-3.5 py-2 text-xs font-semibold transition
              ${
                status === f.key
                  ? 'bg-vitaly-primary text-white'
                  : 'border border-border-subtle bg-surface-card text-text-muted hover:bg-vitaly-light hover:text-vitaly-dark'
              }
            `}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Estados */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl bg-surface-card"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="clinical-error rounded-xl border p-6 text-center text-sm">
          Erro ao carregar tratamentos. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && treatments?.length === 0 && (
        <EmptyState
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {treatments.map((t) => (
            <TreatmentCard key={t.id} treatment={t} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div
      className="
        clinical-panel flex flex-col items-center gap-2 rounded-xl
        border border-border-subtle
        bg-surface-card px-6 py-10 text-center
      "
    >
      <h2 className="text-base font-semibold tracking-tight text-text-main">
        {title}
      </h2>
      <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
        {description}
      </p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="
            mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl
            border border-border-subtle bg-surface-bg px-4 py-2
            text-xs font-semibold text-vitaly-primary transition
            hover:bg-vitaly-light
          "
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {action.label}
        </button>
      )}
    </div>
  );
}
