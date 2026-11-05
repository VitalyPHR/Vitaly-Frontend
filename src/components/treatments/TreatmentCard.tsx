import { Link } from 'react-router-dom';
import {
  Pill,
  Clock3,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { StockBadge } from './StockBadge';
import {
  calcStockStatus,
  describeSchedule,
  medicationDisplayName,
} from '@/utils/treatmentHelpers';
import type { Treatment, TreatmentStatus } from '@/types';

const STATUS_LABEL: Record<TreatmentStatus, string> = {
  ATIVO: 'Ativo',
  PAUSADO: 'Pausado',
  CONCLUIDO: 'Concluído',
};

const STATUS_TONE: Record<TreatmentStatus, { pill: string; dot: string }> = {
  ATIVO: {
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  PAUSADO: {
    pill: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-600',
  },
  CONCLUIDO: {
    pill: 'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] border-[var(--color-border-subtle)]',
    dot: 'bg-slate-400',
  },
};

interface TreatmentCardProps {
  treatment: Treatment;
  onOpenDetails?: (treatment: Treatment) => void;
}

/**
 * Card minimalista de medicamento com Divulgação Progressiva:
 * - Nível 1 (Card): Exibe apenas nome, posologia, horário/frequência e alerta de estoque.
 * - Nível 2 (Drawer/Página): Detalhes clínicos, médico, datas e histórico ficam sob demanda.
 */
export function TreatmentCard({
  treatment,
  onOpenDetails,
}: TreatmentCardProps) {
  const stock = calcStockStatus(treatment);
  const name = medicationDisplayName(treatment);
  const detailPath = ROUTE_PATHS.TREATMENT_DETAIL.replace(':id', treatment.id);
  const statusCfg = STATUS_TONE[treatment.status];
  const showStockAlert = stock === 'estoque_baixo' || stock === 'esgotado';

  return (
    <article
      className="
        flex flex-col justify-between rounded-2xl
        border border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)] p-5 shadow-2xs transition
        hover:border-[var(--color-vitaly-border)]
      "
    >
      <div>
        {/* Topo: Ícone + Nome + Badge de Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
              <Pill className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <Link
                to={detailPath}
                className="block truncate text-base font-bold text-[var(--color-text-main)] hover:text-[var(--color-vitaly-primary)] hover:underline"
              >
                {name}
              </Link>
              <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-text-secondary)]">
                {treatment.dosage_instruction}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusCfg.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusCfg.dot}`} />
            {STATUS_LABEL[treatment.status]}
          </span>
        </div>

        {/* Faixa Essencial: Próximos Horários / Frequência */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--color-surface-bg)] px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-secondary)]">
            <Clock3
              className="h-3.5 w-3.5 shrink-0 text-[var(--color-vitaly-primary)]"
              aria-hidden="true"
            />
            {describeSchedule(treatment)}
          </span>

          {treatment.is_prn && (
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
              Se necessário
            </span>
          )}
        </div>

        {/* Indicador de Estoque (Destaque apenas quando relevante ou controlado) */}
        {(showStockAlert || stock === 'estoque_ok') && (
          <div className="mt-3 flex items-center justify-between">
            <StockBadge
              status={stock}
              remaining={treatment.inventory_remaining_units}
            />
          </div>
        )}
      </div>

      {/* Rodapé de Ações Rápidas (Divulgação Progressiva) */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-3.5">
        {onOpenDetails ? (
          <button
            type="button"
            onClick={() => onOpenDetails(treatment)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--color-surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-vitaly-light)] hover:text-[var(--color-vitaly-primary)]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
            Resumo e doses
          </button>
        ) : (
          <span />
        )}

        <Link
          to={detailPath}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--color-vitaly-primary)] transition hover:bg-[var(--color-vitaly-light)]"
        >
          <span>Abrir ficha</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
