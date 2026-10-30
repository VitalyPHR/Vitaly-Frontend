import { Link } from 'react-router-dom';
import { Pill, Clock3, Stethoscope, CalendarDays } from 'lucide-react';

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

const STATUS_TONE: Record<TreatmentStatus, string> = {
  ATIVO: 'bg-emerald-50 text-emerald-700',
  PAUSADO: 'bg-amber-50 text-amber-700',
  CONCLUIDO: 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]',
};

interface TreatmentCardProps {
  treatment: Treatment;
}

export function TreatmentCard({ treatment }: TreatmentCardProps) {
  const stock = calcStockStatus(treatment);
  const name = medicationDisplayName(treatment);
  const detailPath = ROUTE_PATHS.TREATMENT_DETAIL.replace(':id', treatment.id);

  return (
    <Link
      to={detailPath}
      className="
        block rounded-2xl border border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)] p-4 transition
        hover:border-[var(--color-vitaly-border)]
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-[var(--color-vitaly-primary)]
      "
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)] ring-1 ring-inset ring-[var(--color-vitaly-border)]">
          <Pill className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-bold text-[var(--color-text-main)]">
              {name}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_TONE[treatment.status]}`}
            >
              {STATUS_LABEL[treatment.status]}
            </span>
            {treatment.is_prn && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                Se necessário
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            {treatment.dosage_instruction}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Clock3
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {describeSchedule(treatment)}
            </span>

            {treatment.prescribing_doctor_name && (
              <span className="inline-flex items-center gap-1">
                <Stethoscope
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {treatment.prescribing_doctor_name}
              </span>
            )}

            <span className="inline-flex items-center gap-1">
              <CalendarDays
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              início{' '}
              {new Date(treatment.start_datetime).toLocaleDateString('pt-BR')}
            </span>
          </div>

          <div className="mt-3">
            <StockBadge
              status={stock}
              remaining={treatment.inventory_remaining_units}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
