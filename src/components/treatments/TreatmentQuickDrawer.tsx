import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Package,
  Pill,
  Stethoscope,
  X,
} from 'lucide-react';

import { useTreatmentSchedules } from '@/hooks/useTreatmentSchedules';
import { useConfirmDose } from '@/hooks/useTreatments';
import { SourceDocumentLink } from '@/components/documents/SourceDocumentLink';
import { StockBadge } from './StockBadge';
import {
  calcStockStatus,
  describeSchedule,
  medicationDisplayName,
} from '@/utils/treatmentHelpers';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type {
  MedicationInteraction,
  Treatment,
  TreatmentStatus,
} from '@/types';

const STATUS_LABEL: Record<TreatmentStatus, string> = {
  ATIVO: 'Ativo',
  PAUSADO: 'Pausado',
  CONCLUIDO: 'Concluído',
};

const STATUS_TONE: Record<TreatmentStatus, string> = {
  ATIVO: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAUSADO: 'bg-amber-50 text-amber-800 border-amber-200',
  CONCLUIDO:
    'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] border-[var(--color-border-subtle)]',
};

interface TreatmentQuickDrawerProps {
  treatment: Treatment | null;
  interactions: MedicationInteraction[];
  onClose: () => void;
}

export function TreatmentQuickDrawer({
  treatment,
  interactions,
  onClose,
}: TreatmentQuickDrawerProps) {
  const [openSections, setOpenSections] = useState<{
    doses: boolean;
    prescription: boolean;
    stock: boolean;
  }>({
    doses: true,
    prescription: true,
    stock: false,
  });
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  useEffect(() => {
    if (!treatment) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [treatment, onClose]);

  const { data: schedules = [], isLoading: loadingSchedules } =
    useTreatmentSchedules(
      treatment
        ? {
            treatment_id: treatment.id,
            status: 'PENDENTE',
            ordering: 'scheduled_datetime',
            page_size: 5,
          }
        : {},
    );

  const confirmMutation = useConfirmDose(treatment?.profile ?? '');

  if (!treatment) return null;

  const name = medicationDisplayName(treatment);
  const stockStatus = calcStockStatus(treatment);
  const detailPath = ROUTE_PATHS.TREATMENT_DETAIL.replace(':id', treatment.id);

  const relatedInteractions = treatment.medication
    ? interactions.filter(
        (i) =>
          i.medication_a === treatment.medication ||
          i.medication_b === treatment.medication,
      )
    : [];

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleConfirm = async (scheduleId: string) => {
    setConfirmingId(scheduleId);
    try {
      await confirmMutation.mutateAsync({
        treatmentId: treatment.id,
        scheduleId,
      });
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes de ${name}`}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-2xl animate-fadeIn">
        {/* Cabeçalho da Gaveta */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
              <Pill className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-bold text-[var(--color-text-main)]">
                  {name}
                </h2>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_TONE[treatment.status]}`}
                >
                  {STATUS_LABEL[treatment.status]}
                </span>
              </div>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {treatment.dosage_instruction}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de detalhes"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Corpo com Accordions de Divulgação Progressiva */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {/* Alerta de interação (se houver) */}
          {relatedInteractions.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  {relatedInteractions.length}{' '}
                  {relatedInteractions.length === 1
                    ? 'interação medicamentosa identificada'
                    : 'interações medicamentosas identificadas'}
                </span>
              </div>
              <ul className="mt-2 space-y-1.5 pl-6">
                {relatedInteractions.map((inter) => (
                  <li key={inter.id}>
                    <strong>
                      {inter.medication_a_name} ↔ {inter.medication_b_name}
                    </strong>
                    {inter.description ? `: ${inter.description}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Accordion 1: Próximas Doses */}
          <div className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
            <button
              type="button"
              onClick={() => toggleSection('doses')}
              aria-expanded={openSections.doses}
              className="flex min-h-12 w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[var(--color-text-main)] hover:bg-[var(--color-surface-bg)]"
            >
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
                Próximas doses programadas
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform ${
                  openSections.doses ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openSections.doses && (
              <div className="border-t border-[var(--color-border-subtle)] p-4">
                {loadingSchedules ? (
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Carregando horários…
                  </p>
                ) : schedules.length === 0 ? (
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Nenhuma dose pendente agendada para os próximos horários.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--color-border-subtle)]">
                    {schedules.slice(0, 4).map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-semibold tabular-nums text-[var(--color-text-main)]">
                            {new Date(s.scheduled_datetime).toLocaleTimeString(
                              'pt-BR',
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )}{' '}
                            <span className="text-xs font-normal text-[var(--color-text-muted)]">
                              ·{' '}
                              {new Date(
                                s.scheduled_datetime,
                              ).toLocaleDateString('pt-BR')}
                            </span>
                          </p>
                          {s.is_late && (
                            <span className="text-xs font-medium text-amber-700">
                              Dose em atraso
                            </span>
                          )}
                        </div>

                        {s.can_confirm && (
                          <button
                            type="button"
                            disabled={confirmingId === s.id}
                            onClick={() => void handleConfirm(s.id)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--color-vitaly-light)] px-3 py-1.5 text-xs font-semibold text-[var(--color-vitaly-primary)] transition hover:bg-[var(--color-vitaly-primary)] hover:text-white disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {confirmingId === s.id ? 'Salvando…' : 'Confirmar'}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Accordion 2: Posologia, Prescrição e Receita */}
          <div className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
            <button
              type="button"
              onClick={() => toggleSection('prescription')}
              aria-expanded={openSections.prescription}
              className="flex min-h-12 w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[var(--color-text-main)] hover:bg-[var(--color-surface-bg)]"
            >
              <span className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
                Posologia e prescrição clínica
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform ${
                  openSections.prescription ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openSections.prescription && (
              <div className="space-y-3 border-t border-[var(--color-border-subtle)] p-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[var(--color-text-muted)]">
                      Frequência
                    </span>
                    <p className="mt-0.5 font-semibold text-[var(--color-text-main)]">
                      {describeSchedule(treatment)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--color-text-muted)]">
                      Via de administração
                    </span>
                    <p className="mt-0.5 font-semibold text-[var(--color-text-main)]">
                      {treatment.administration_route || 'Uso oral / padrão'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--color-text-muted)]">
                      Médico prescritor
                    </span>
                    <p className="mt-0.5 font-semibold text-[var(--color-text-main)]">
                      {treatment.prescribing_doctor_name || 'Não informado'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--color-text-muted)]">
                      Janela de tolerância
                    </span>
                    <p className="mt-0.5 font-semibold text-[var(--color-text-main)]">
                      {treatment.tolerance_window_minutes} minutos
                    </p>
                  </div>
                  <div>
                    <span className="text-[var(--color-text-muted)]">
                      Início do tratamento
                    </span>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold text-[var(--color-text-main)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                      {new Date(treatment.start_datetime).toLocaleDateString(
                        'pt-BR',
                      )}
                    </p>
                  </div>
                  {treatment.end_datetime && (
                    <div>
                      <span className="text-[var(--color-text-muted)]">
                        Término previsto
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--color-text-main)]">
                        {new Date(treatment.end_datetime).toLocaleDateString(
                          'pt-BR',
                        )}
                      </p>
                    </div>
                  )}
                </div>

                {treatment.source_document && (
                  <div className="border-t border-[var(--color-border-subtle)] pt-3">
                    <SourceDocumentLink
                      documentId={treatment.source_document}
                      variant="card"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Accordion 3: Controle de Estoque */}
          <div className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
            <button
              type="button"
              onClick={() => toggleSection('stock')}
              aria-expanded={openSections.stock}
              className="flex min-h-12 w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[var(--color-text-main)] hover:bg-[var(--color-surface-bg)]"
            >
              <span className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
                Controle de estoque
              </span>
              <div className="flex items-center gap-2">
                <StockBadge
                  status={stockStatus}
                  remaining={treatment.inventory_remaining_units}
                />
                <ChevronDown
                  className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform ${
                    openSections.stock ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {openSections.stock && (
              <div className="space-y-2 border-t border-[var(--color-border-subtle)] p-4 text-xs text-[var(--color-text-secondary)]">
                <p>
                  Unidades disponíveis:{' '}
                  <strong className="font-semibold text-[var(--color-text-main)]">
                    {treatment.inventory_remaining_units ?? 'Sem controle'}
                  </strong>
                  {treatment.inventory_total_units != null &&
                    ` de ${treatment.inventory_total_units} unidades`}
                </p>
                <p>
                  Consumo por dose:{' '}
                  <strong className="font-semibold text-[var(--color-text-main)]">
                    {treatment.units_per_dose} un.
                  </strong>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rodapé da Gaveta */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] p-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
          >
            Fechar
          </button>

          <Link
            to={detailPath}
            onClick={onClose}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--color-vitaly-dark)]"
          >
            <span>Gerenciar completo e editar</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </aside>
    </div>
  );
}

