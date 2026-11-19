import { AlertCircle, Check, ChevronRight, Clock } from 'lucide-react';
import { Link, generatePath } from 'react-router-dom';
import { MedicationThumbnail } from '@/components/treatments/MedicationThumbnail';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { Treatment, TreatmentSchedule } from '@/types';
import {
  estimateLowStockAlert,
  formatTimeHHMM,
  parseDosageAndInstruction,
} from '../utils/dashboardHelpers';

interface AgendaDoseRowProps {
  dose: TreatmentSchedule;
  treatment?: Treatment;
  isFutureDay: boolean;
  isConfirming: boolean;
  onQuickConfirm: (treatmentId: string, scheduleId: string) => void;
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vitaly-primary';

export function AgendaDoseRow({
  dose,
  treatment,
  isFutureDay,
  isConfirming,
  onQuickConfirm,
}: AgendaDoseRowProps) {
  const medName =
    dose.medication_name ||
    dose.custom_medication_name ||
    treatment?.medication_name ||
    treatment?.custom_medication_name ||
    'Medicamento';

  const scheduledTime = formatTimeHHMM(dose.scheduled_datetime);
  const takenTime = formatTimeHHMM(dose.taken_datetime);
  const { dosage, instructionTag } = parseDosageAndInstruction(
    dose.dosage_instruction || treatment?.dosage_instruction,
    treatment?.administration_route
  );
  const stockAlert = estimateLowStockAlert(treatment);

  const detailUrl = generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
    id: dose.treatment,
  });

  const isTaken = dose.status === 'TOMADO';
  const isMissed = dose.status === 'FALHADO';
  const isLate = dose.status === 'ATRASADO';
  const isPending = dose.status === 'PENDENTE' || isLate;
  const canQuickConfirm = isPending && !isFutureDay;

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap sm:gap-4">
      {/* Esquerda: Horário + Miniatura 44x44 + Bloco de informações */}
      <Link
        to={detailUrl}
        className={`flex min-w-0 flex-1 items-center gap-3.5 rounded-[10px] py-0.5 transition hover:opacity-90 ${focusRing}`}
      >
        <time
          dateTime={dose.scheduled_datetime}
          className="w-12 shrink-0 text-sm font-bold tracking-tight text-text-main tabular-nums sm:w-14 sm:text-base"
        >
          {scheduledTime || '--:--'}
        </time>

        <MedicationThumbnail
          medication={{
            medication_name: dose.medication_name ?? treatment?.medication_name,
            custom_medication_name:
              dose.custom_medication_name ?? treatment?.custom_medication_name,
            medication_principle: treatment?.medication_principle,
            dosage_instruction:
              dose.dosage_instruction || treatment?.dosage_instruction,
            administration_route: treatment?.administration_route,
          }}
          size="md"
          className="rounded-[10px]"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-text-main sm:text-base">
            {medName}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-xs font-medium text-text-muted tabular-nums">
              {dosage}
            </span>

            {instructionTag && (
              <span className="inline-flex items-center rounded-md bg-surface-elevated px-2 py-0.5 text-xs font-medium text-text-muted">
                {instructionTag}
              </span>
            )}

            {stockAlert && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                  stockAlert.tone === 'critical'
                    ? 'badge-critical'
                    : 'badge-warning'
                }`}
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                {stockAlert.label}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Direita: Ação rápida / Status + Chevron */}
      <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
        {isTaken ? (
          <>
            <span className="badge-success inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums">
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Confirmada
                {takenTime ? ` · ${takenTime}` : ''}
              </span>
            </span>

            <Link
              to={detailUrl}
              aria-label={`Ver detalhes ou editar dose de ${medName}`}
              className={`flex h-10 w-10 items-center justify-center rounded-[10px] text-text-muted transition hover:bg-surface-bg hover:text-text-main ${focusRing}`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        ) : isMissed ? (
          <>
            <span className="dose-missed inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold">
              Não tomada
            </span>

            <Link
              to={detailUrl}
              aria-label={`Ver detalhes de ${medName}`}
              className={`flex h-10 w-10 items-center justify-center rounded-[10px] text-text-muted transition hover:bg-surface-bg hover:text-text-main ${focusRing}`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        ) : canQuickConfirm ? (
          <>
            {isLate && (
              <span className="dose-late inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold">
                Em atraso
              </span>
            )}

            <button
              type="button"
              disabled={isConfirming}
              onClick={() => onQuickConfirm(dose.treatment, dose.id)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-[10px] bg-vitaly-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-vitaly-dark disabled:opacity-60 sm:min-h-10 ${focusRing}`}
            >
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {isConfirming ? 'Salvando…' : 'Confirmar'}
            </button>

            <Link
              to={detailUrl}
              aria-label={`Ver detalhes de ${medName}`}
              className={`flex h-10 w-10 items-center justify-center rounded-[10px] text-text-muted transition hover:bg-surface-bg hover:text-text-main ${focusRing}`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        ) : (
          <>
            <span className="dose-pending inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium">
              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
              Programada
            </span>

            <Link
              to={detailUrl}
              aria-label={`Ver detalhes de ${medName}`}
              className={`flex h-10 w-10 items-center justify-center rounded-[10px] text-text-muted transition hover:bg-surface-bg hover:text-text-main ${focusRing}`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        )}
      </div>
    </li>
  );
}
