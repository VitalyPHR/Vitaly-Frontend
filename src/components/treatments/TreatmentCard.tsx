import { Link } from 'react-router-dom';

import { ROUTE_PATHS } from '@/routes/routePaths';
import { StockBadge } from './StockBadge';
import { MedicationThumbnail } from './MedicationThumbnail';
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
  ATIVO: 'badge-success',
  PAUSADO: 'badge-warning',
  CONCLUIDO: 'bg-surface-bg text-text-muted',
};

function formatDosage(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (!trimmed) return 'Conforme prescrição';
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const num = Number(trimmed.replace(',', '.'));
    return num === 1 ? '1 comprimido' : `${trimmed} comprimidos`;
  }
  return trimmed;
}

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
        clinical-panel block rounded-xl border border-border-subtle
        bg-surface-card p-4 transition
        hover:border-vitaly-border
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-vitaly-primary
      "
    >
      <div className="flex items-start gap-3">
        <MedicationThumbnail medication={treatment} size="md" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold tracking-tight text-text-main">
              {name}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_TONE[treatment.status]}`}
            >
              {STATUS_LABEL[treatment.status]}
            </span>
            {treatment.is_prn && (
              <span className="badge-info rounded-full px-2 py-0.5 text-xs font-semibold">
                Se necessário
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-text-muted">
            {formatDosage(treatment.dosage_instruction)}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted tabular-nums">
            <span>{describeSchedule(treatment)}</span>

            {treatment.prescribing_doctor_name && (
              <span>· Dr(a). {treatment.prescribing_doctor_name}</span>
            )}

            <span>
              · Início{' '}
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
