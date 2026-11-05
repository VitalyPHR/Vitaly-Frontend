import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Pill, Plus, Search, UserCircle } from 'lucide-react';

import { useTreatments } from '@/hooks/useTreatments';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { TreatmentCard } from '@/components/treatments/TreatmentCard';
import { TreatmentQuickDrawer } from '@/components/treatments/TreatmentQuickDrawer';
import type { Treatment, TreatmentStatus } from '@/types';
import { useProfileInteractions } from '@/hooks/useProfileInteractions';
import { InteractionAlerts } from '@/components/treatments/InteractionAlerts';
import { medicationDisplayName } from '@/utils/treatmentHelpers';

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
  const [search, setSearch] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState<Treatment | null>(
    null,
  );

  const {
    data: treatments,
    isLoading,
    isError,
  } = useTreatments(activeProfile?.id, status === 'ALL' ? {} : { status });

  const { interactions } = useProfileInteractions(activeProfile?.id);

  const filteredTreatments = useMemo(() => {
    const list = treatments ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((t) => {
      const name = medicationDisplayName(t).toLowerCase();
      const dosage = (t.dosage_instruction ?? '').toLowerCase();
      const doctor = (t.prescribing_doctor_name ?? '').toLowerCase();
      return name.includes(q) || dosage.includes(q) || doctor.includes(q);
    });
  }, [treatments, search]);

  if (!activeProfile) {
    return (
      <EmptyState
        icon={<UserCircle className="h-10 w-10" />}
        title="Selecione um perfil"
        description="Escolha um paciente no cabeçalho para visualizar e gerenciar os medicamentos."
      />
    );
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Cabeçalho da Página */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-vitaly-primary)]">
            Gestão de Medicamentos
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-main)] sm:text-3xl">
            Tratamentos e Posologia
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Acompanhe horários, estoque e prescrições de{' '}
            <strong className="font-semibold text-[var(--color-text-secondary)]">
              {activeProfile.full_name}
            </strong>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.TIMELINE)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-subtle)]"
          >
            <CalendarDays className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
            Linha do tempo
          </button>

          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.TREATMENT_NEW)}
            className="
              inline-flex min-h-11 items-center gap-2 rounded-xl
              bg-[var(--color-vitaly-primary)] px-4 py-2.5
              text-sm font-semibold text-white shadow-2xs transition
              hover:bg-[var(--color-vitaly-dark)]
            "
          >
            <Plus className="h-4 w-4" />
            Novo medicamento
          </button>
        </div>
      </header>

      {/* Alertas Críticos de Interação Medicamentosa */}
      <InteractionAlerts interactions={interactions} />

      {/* Barra de Filtros + Busca Rápida */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Filtrar tratamentos por status"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-1"
        >
          {FILTERS.map((f) => {
            const active = status === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatus(f.key)}
                className={`
                  min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition
                  ${
                    active
                      ? 'bg-[var(--color-vitaly-primary)] text-white shadow-2xs'
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]'
                  }
                `}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por nome, dose ou médico…"
            aria-label="Filtrar medicamentos"
            className="h-10 w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] pl-9 pr-3.5 text-xs text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-vitaly-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Estados de Carregamento / Erro / Lista */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-[var(--color-sos)]">
          Não foi possível carregar a lista de medicamentos. Tente novamente.
        </div>
      )}

      {!isLoading && !isError && filteredTreatments.length === 0 && (
        <EmptyState
          icon={<Pill className="h-8 w-8" />}
          title={
            search.trim()
              ? `Nenhum medicamento encontrado para "${search}"`
              : status === 'ATIVO'
                ? 'Nenhum medicamento ativo'
                : 'Nenhum medicamento neste filtro'
          }
          description="Cadastre seus medicamentos para controlar horários, estoque e alertas de interação."
          action={
            !search.trim()
              ? {
                  label: 'Cadastrar medicamento',
                  onClick: () => navigate(ROUTE_PATHS.TREATMENT_NEW),
                }
              : undefined
          }
        />
      )}

      {!isLoading && !isError && filteredTreatments.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTreatments.map((t) => (
            <TreatmentCard
              key={t.id}
              treatment={t}
              onOpenDetails={(item) => setSelectedTreatment(item)}
            />
          ))}
        </div>
      )}

      {/* Gaveta Lateral de Divulgação Progressiva */}
      <TreatmentQuickDrawer
        treatment={selectedTreatment}
        interactions={interactions}
        onClose={() => setSelectedTreatment(null)}
      />
    </div>
  );
}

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
        border border-dashed border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)] p-10 text-center
      "
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
        {icon}
      </span>
      <p className="text-base font-semibold text-[var(--color-text-main)]">
        {title}
      </p>
      <p className="max-w-sm text-xs leading-relaxed text-[var(--color-text-muted)] sm:text-sm">
        {description}
      </p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="
            mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl
            bg-[var(--color-vitaly-primary)] px-4 py-2.5
            text-xs font-semibold text-white transition
            hover:bg-[var(--color-vitaly-dark)] sm:text-sm
          "
        >
          <Plus className="h-4 w-4" />
          {action.label}
        </button>
      )}
    </div>
  );
}
