import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Pill,
  Pencil,
  Pause,
  Play,
  Trash2,
  Clock,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Package,
} from 'lucide-react';

import {
  useTreatment,
  useUpdateTreatment,
  useDeleteTreatment,
  useConfirmDose,
} from '@/hooks/useTreatments';
import { Pagination, getPageNumberFromUrl } from '@/components/ui/Pagination';
import {
  useTreatmentSchedules,
  useTreatmentSchedulesPaginated,
} from '@/hooks/useTreatmentSchedules';
import { useProfileInteractions } from '@/hooks/useProfileInteractions';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { Modal } from '@/components/ui/Modal';
import {
  inputClass,
  labelClass,
  errorClass,
  buttonRowClass,
  secondaryButtonClass,
  primaryButtonClass,
} from '@/components/ui/formStyles';
import {
  calcStockStatus,
  describeSchedule,
  medicationDisplayName,
} from '@/utils/treatmentHelpers';
import type {
  Treatment,
  TreatmentStatus,
  TreatmentSchedule,
  TreatmentStockStatus,
  MedicationInteraction,
} from '@/types';
import { SourceDocumentLink } from '@/components/documents/SourceDocumentLink';
import { MedicationInteractionAlert } from '@/components/treatments/MedicationInteractionAlert';
import { MedicationThumbnail } from '@/components/treatments/MedicationThumbnail';
import { useMedicationInteractionsWithProfile } from '@/hooks/useMedicationInteractions';
import { treatmentService } from '@/services/treatmentService';

// ─────────────────────────────────────────────────────────────
// Helpers de data
// ─────────────────────────────────────────────────────────────

function relativeDayLabel(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86_400_000);

  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  if (diff === -1) return 'Ontem';
  if (diff > 1 && diff <= 7) {
    return d.toLocaleDateString('pt-BR', { weekday: 'long' });
  }
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

const UPCOMING_PAGE_SIZE = 6;

function todayISODate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function timeOfDay(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function deltaLabel(iso: string, now: number): string {
  const target = new Date(iso).getTime();
  const diffMs = target - now;
  const min = Math.round(Math.abs(diffMs) / 60_000);
  const future = diffMs > 0;
  const prefix = future ? 'em' : 'há';
  if (min < 1) return 'agora';
  if (min < 60) return `${prefix} ${min}min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${prefix} ${h}h`;
  return `${prefix} ${Math.floor(h / 24)}d`;
}

// ─────────────────────────────────────────────────────────────
// Constantes
// ─────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────
// Página
// ─────────────────────────────────────────────────────────────

export function TreatmentDetailPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const { activeProfile } = useProfile();

  const { data: treatment, isLoading, isError } = useTreatment(id);

  // ── Upcoming doses: URL-driven pagination ────────────
  // `undefined` = primeira página (sem pageUrl)
  // Qualquer outro valor = URL `next`/`previous` retornada pelo backend
  const [upcomingPageUrl, setUpcomingPageUrl] = useState<string | undefined>(
    undefined,
  );
  // Tamanho real da página (o backend pode ignorar nosso `page_size`)
  const [observedPageSize, setObservedPageSize] = useState<number | null>(null);

  const upcomingQuery = useTreatmentSchedulesPaginated({
    ...(id ? { treatment_id: id } : {}),
    status: 'PENDENTE',
    from_date: todayISODate(),
    ordering: 'scheduled_datetime',
    page_size: UPCOMING_PAGE_SIZE,
    pageUrl: upcomingPageUrl,
  });

  // ── History (últimas 50, filtrado no client) ─────────
  const { data: allSchedules = [] } = useTreatmentSchedules(
    id
      ? { treatment_id: id, ordering: '-scheduled_datetime', page_size: 50 }
      : {},
  );

  const {
  interactions: relatedInteractions,
  allInteractions,
} = useMedicationInteractionsWithProfile(
  treatment?.medication_principle,
  treatment?.profile,
  treatment?.medication,
);

  const treatmentProfileId = treatment?.profile ?? activeProfile?.id ?? '';
  const updateMutation = useUpdateTreatment(treatmentProfileId);
  const deleteMutation = useDeleteTreatment(treatmentProfileId);
  const confirmMutation = useConfirmDose(treatmentProfileId);

  const [editOpen, setEditOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Tick a cada 30s para atualizar "em Xh" / "há Xmin"
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  // Auto-dismiss feedback
  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(t);
  }, [feedback]);

  // Reset de paginação ao trocar de tratamento
  useEffect(() => {
    setUpcomingPageUrl(undefined);
    setObservedPageSize(null);
  }, [id]);

  // Congela o tamanho real da página a partir da primeira resposta
  useEffect(() => {
    if (observedPageSize === null && upcomingQuery.data?.results.length) {
      setObservedPageSize(upcomingQuery.data.results.length);
    }
  }, [upcomingQuery.data, observedPageSize]);

  // Fallback: se a página atual virou vazia mas há `previous`,
  // volta pra página anterior
  useEffect(() => {
    const data = upcomingQuery.data;
    if (data && data.results.length === 0 && data.count > 0 && data.previous) {
      setUpcomingPageUrl(data.previous);
    }
  }, [upcomingQuery.data]);

  // Fallback: se o backend retornou 404 (página deixou de existir),
  // volta pra primeira
  useEffect(() => {
    const err = upcomingQuery.error as { response?: { status?: number } } | null;
    if (err?.response?.status === 404 && upcomingPageUrl !== undefined) {
      setUpcomingPageUrl(undefined);
    }
  }, [upcomingQuery.error, upcomingPageUrl]);

  useEffect(() => {
  const nextUrl = upcomingQuery.data?.next;
  if (!nextUrl) return;

  // Extrai os params da URL igual o hook faz
  const queryString = nextUrl.split('?')[1] ?? '';
  const pageParams: Record<string, string> = {};
  new URLSearchParams(queryString).forEach((v, k) => {
    pageParams[k] = v;
  });

  const prefetchParams = {
    ...(id ? { treatment_id: id } : {}),
    status: 'PENDENTE' as const,
    from_date: todayISODate(),
    ordering: 'scheduled_datetime' as const,
    page_size: UPCOMING_PAGE_SIZE,
    ...pageParams,
  };

  queryClient.prefetchQuery({
    queryKey: ['treatment-schedules', 'paginated', prefetchParams],
    queryFn: () => treatmentService.listSchedulesPaginated(prefetchParams),
    staleTime: 1000 * 60,
  });
}, [upcomingQuery.data?.next, id, queryClient]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-6 w-32 animate-pulse rounded bg-[var(--color-surface-card)]" />
        <div className="h-56 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
        <div className="h-24 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
        <div className="h-56 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
      </div>
    );
  }

  if (isError || !treatment) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-10 text-center">
          <XCircle className="h-10 w-10 text-[var(--color-sos)]" />
          <p className="text-base font-semibold text-[var(--color-text-main)]">
            Tratamento não encontrado
          </p>
          <button
            type="button"
            onClick={() => navigate(ROUTE_PATHS.TREATMENTS)}
            className="mt-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--color-vitaly-dark)]"
          >
            Voltar para tratamentos
          </button>
        </div>
      </div>
    );
  }

  const stock = calcStockStatus(treatment);
  const name = medicationDisplayName(treatment);
  const isPaused = treatment.status === 'PAUSADO';
  const isConcluded = treatment.status === 'CONCLUIDO';

  // ── Dados derivados ──────────────────────────────────
  const upcomingSchedules = upcomingQuery.data?.results ?? [];
  const upcomingTotal = upcomingQuery.data?.count ?? 0;

  // Paginação derivada da resposta do backend
  const currentPage = getPageNumberFromUrl(upcomingPageUrl);
  const effectivePageSize = observedPageSize ?? UPCOMING_PAGE_SIZE;
  const totalPages = Math.max(
    1,
    Math.ceil(upcomingTotal / effectivePageSize),
  );
  const hasNext = !!upcomingQuery.data?.next;
  const hasPrevious = !!upcomingQuery.data?.previous;

  const history = allSchedules
    .filter((s) => s.status !== 'PENDENTE')
    .slice(0, 20);

  // ── Actions ────────────────────────────────────────────
  const handleConfirm = async (scheduleId: string) => {
    try {
      await confirmMutation.mutateAsync({
        treatmentId: treatment.id,
        scheduleId,
      });
      setFeedback({ type: 'success', message: 'Dose confirmada com sucesso!' });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Erro ao confirmar dose.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      // Invalida sempre (mesmo em erro, o backend pode ter mudado status)
      await queryClient.invalidateQueries({
        queryKey: ['treatment-schedules'],
      });
    }
  };

  const handleToggleStatus = async () => {
    const nextStatus: TreatmentStatus = isPaused ? 'ATIVO' : 'PAUSADO';
    try {
      await updateMutation.mutateAsync({
        id: treatment.id,
        payload: { status: nextStatus },
      });
      setFeedback({
        type: 'success',
        message: isPaused ? 'Tratamento retomado.' : 'Tratamento pausado.',
      });
    } catch {
      setFeedback({ type: 'error', message: 'Erro ao atualizar status.' });
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Excluir o tratamento "${name}"? Esta ação não pode ser desfeita.`,
      )
    )
      return;
    try {
      await deleteMutation.mutateAsync(treatment.id);
      navigate(ROUTE_PATHS.TREATMENTS);
    } catch {
      setFeedback({ type: 'error', message: 'Erro ao excluir tratamento.' });
    }
  };

  return (
    <div className="space-y-5 pb-6 text-text-main">
      {/* Header */}
      <button
        type="button"
        onClick={() => navigate(ROUTE_PATHS.TREATMENTS)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-vitaly-primary hover:underline sm:text-sm"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Voltar para tratamentos
      </button>

      {/* Feedback */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-vitaly-border bg-vitaly-light text-vitaly-dark'
              : 'clinical-error'
          }`}
        >
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Grid de 2 colunas no desktop */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Coluna Esquerda (5 col): Ficha do Medicamento, Estoque e Interações */}
        <div className="space-y-5 lg:col-span-5">
          {/* Card principal */}
          <div className="clinical-panel rounded-xl border border-border-subtle bg-surface-card p-5">
            <div className="flex items-start gap-3">
              <MedicationThumbnail medication={treatment} size="lg" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-text-main">
                    {name}
                  </h1>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_TONE[treatment.status]}`}
                  >
                    {STATUS_LABEL[treatment.status]}
                  </span>
                  {treatment.is_prn && (
                    <span className="badge-info rounded-full px-2.5 py-0.5 text-xs font-semibold">
                      Se necessário
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-text-muted">
                  {treatment.dosage_instruction}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3.5 border-t border-border-subtle pt-4 sm:grid-cols-2">
              <MetaItem
                label="Agendamento"
                value={describeSchedule(treatment)}
              />
              {treatment.prescribing_doctor_name && (
                <MetaItem
                  label="Médico prescritor"
                  value={treatment.prescribing_doctor_name}
                />
              )}
              <MetaItem
                label="Início"
                value={new Date(treatment.start_datetime).toLocaleString(
                  'pt-BR',
                  {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  }
                )}
              />
              {treatment.end_datetime && (
                <MetaItem
                  label="Término"
                  value={new Date(treatment.end_datetime).toLocaleDateString(
                    'pt-BR'
                  )}
                />
              )}
              {treatment.administration_route && (
                <MetaItem
                  label="Via"
                  value={treatment.administration_route}
                />
              )}
              <MetaItem
                label="Janela de tolerância"
                value={`${treatment.tolerance_window_minutes} min`}
              />
            </div>

            {treatment.source_document && (
              <div className="mt-4 border-t border-border-subtle pt-4">
                <SourceDocumentLink
                  documentId={treatment.source_document}
                  variant="card"
                />
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2 border-t border-border-subtle pt-4">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-vitaly-light/40 sm:text-sm"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Editar
              </button>
              {!isConcluded && (
                <button
                  type="button"
                  onClick={handleToggleStatus}
                  disabled={updateMutation.isPending}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-vitaly-light/40 disabled:opacity-50 sm:text-sm"
                >
                  {isPaused ? (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {isPaused ? 'Retomar' : 'Pausar'}
                </button>
              )}
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-critical transition hover:border-critical hover:bg-critical-bg disabled:opacity-50 sm:text-sm"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Excluir
              </button>
            </div>
          </div>

          {/* Estoque */}
          {(treatment.inventory_remaining_units != null ||
            treatment.inventory_total_units != null) && (
            <StockSection treatment={treatment} status={stock} />
          )}

          {/* Interações */}
          {treatment.medication_principle && (
            <MedicationInteractionAlert
              interactions={relatedInteractions}
              fallbackInteractions={allInteractions}
              targetPrinciple={treatment.medication_principle}
              medicationName={name}
              showEmpty
              variant="card"
            />
          )}
        </div>

        {/* Coluna Direita (7 col): Próximas doses e Histórico */}
        <div className="space-y-5 lg:col-span-7">
          {!isConcluded && (
            <SchedulesSection
              title="Próximas doses"
              subtitle={
                upcomingQuery.isLoading
                  ? 'Carregando…'
                  : `${upcomingTotal} pendente${upcomingTotal === 1 ? '' : 's'}`
              }
              schedules={upcomingSchedules}
              now={now}
              onConfirm={handleConfirm}
              isConfirming={confirmMutation.isPending}
              emptyMessage="Nenhuma dose pendente no momento."
              footer={
                upcomingQuery.data && upcomingTotal > 0 ? (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    hasNext={hasNext}
                    hasPrevious={hasPrevious}
                    onNext={() => {
                      if (upcomingQuery.data?.next) {
                        setUpcomingPageUrl(upcomingQuery.data.next);
                      }
                    }}
                    onPrevious={() => {
                      if (upcomingQuery.data?.previous) {
                        setUpcomingPageUrl(upcomingQuery.data.previous);
                      }
                    }}
                  />
                ) : null
              }
            />
          )}

          {history.length > 0 && (
            <SchedulesSection
              title="Histórico de doses"
              subtitle={`Últimas ${history.length} registradas`}
              schedules={history}
              now={now}
              isHistory
            />
          )}
        </div>
      </div>

<<<<<<< HEAD
      {/* Estoque */}
      {(treatment.inventory_remaining_units != null ||
        treatment.inventory_total_units != null) && (
        <StockSection treatment={treatment} status={stock} />
      )}

      <div className='mb-4'>
        {/* Interações */}
        {treatment.medication_principle && (
          <MedicationInteractionAlert
            interactions={relatedInteractions}
            fallbackInteractions={allInteractions}
            targetPrinciple={treatment.medication_principle}
            medicationName={name}
            showEmpty
            variant="card"
          />
        )}
      </div>

      {/* Próximas doses (paginadas) */}
      {!isConcluded && (
        <SchedulesSection
          title="Próximas doses"
          subtitle={
            upcomingTotal > 0
              ? `${upcomingTotal} pendente${upcomingTotal === 1 ? '' : 's'}`
              : undefined
          }
          schedules={upcomingSchedules}
          now={now}
          onConfirm={handleConfirm}
          isConfirming={confirmMutation.isPending}
          isFetching={upcomingQuery.isFetching && !upcomingQuery.isPlaceholderData}  // ⬅️
          emptyMessage="Nenhuma dose pendente no momento."
          footer={
            upcomingQuery.data && upcomingTotal > 0 ? (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                hasNext={hasNext}
                hasPrevious={hasPrevious}
                onNext={() => {
                  if (upcomingQuery.data?.next) {
                    setUpcomingPageUrl(upcomingQuery.data.next);
                  }
                }}
                onPrevious={() => {
                  if (upcomingQuery.data?.previous) {
                    setUpcomingPageUrl(upcomingQuery.data.previous);
                  }
                }}
              />
            ) : null
          }
        />
      )}

      {/* Histórico */}
      {history.length > 0 && (
        <SchedulesSection
          title="Histórico de doses"
          subtitle={`Últimas ${history.length}`}
          schedules={history}
          now={now}
          isHistory
        />
      )}

=======
>>>>>>> d9f4855cb5ece3c49339ba364989315ca833d9bf
      {/* Modal de edição rápida */}
      {editOpen && (
        <EditTreatmentModal
          treatment={treatment}
          onClose={() => setEditOpen(false)}
          onSave={async (payload) => {
            await updateMutation.mutateAsync({ id: treatment.id, payload });
            setFeedback({ type: 'success', message: 'Tratamento atualizado.' });
            setEditOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────

function MetaItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-text-muted">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-text-main tabular-nums">
        {value}
      </p>
    </div>
  );
}

function StockSection({
  treatment,
  status,
}: {
  treatment: Treatment;
  status: TreatmentStockStatus;
}) {
  const total = treatment.inventory_total_units ?? 0;
  const remaining = treatment.inventory_remaining_units ?? 0;
  const percent = total > 0 ? Math.round((remaining / total) * 100) : 0;

  const barTone =
    status === 'esgotado'
      ? 'bg-sos'
      : status === 'estoque_baixo'
        ? 'bg-warning'
        : 'bg-vitaly-primary';

  return (
    <section className="clinical-panel rounded-xl border border-border-subtle bg-surface-card p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight text-text-main">
          Estoque
        </h2>
        <span className="text-xs font-medium tabular-nums text-text-muted">
          {remaining} / {total} unidades
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-bg)]">
        <div
          className={`h-full rounded-full transition-all ${barTone}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>

      {status === 'estoque_baixo' && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Estoque baixo (limite de alerta:{' '}
            {treatment.inventory_alert_threshold ?? '—'}).
          </span>
        </div>
      )}

      {status === 'esgotado' && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-[var(--color-sos)]">
          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>Estoque esgotado. Reponha antes de continuar o tratamento.</span>
        </div>
      )}
    </section>
  );
}

function InteractionsInline({
  interactions,
  name,
}: {
  interactions: MedicationInteraction[];
  name: string;
}) {
  const hasCritical = interactions.some(
    (i) => i.severity === 'GRAVE' || i.severity === 'MODERADA',
  );

  const tone = hasCritical
    ? 'border-red-200 bg-red-50/50'
    : 'border-amber-200 bg-amber-50/50';

  return (
    <section className={`mb-4 rounded-2xl border-2 p-4 sm:p-5 ${tone}`}>
      <header className="mb-3 flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            hasCritical
              ? 'bg-red-100 text-red-700'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-[var(--color-text-main)]">
            {name} interage com outros medicamentos
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Consulte um profissional antes de combinar.
          </p>
        </div>
      </header>

      <ul className="space-y-2">
        {interactions.map((inter) => {
          const other =
            inter.medication_a_name === name
              ? inter.medication_b_name
              : inter.medication_a_name;

          const sevTone =
            inter.severity === 'GRAVE'
              ? 'bg-red-100 text-red-700'
              : inter.severity === 'MODERADA'
              ? 'bg-amber-100 text-amber-800'
              : 'bg-blue-100 text-blue-800';

          return (
            <li
              key={inter.id}
              className="rounded-xl border border-[var(--color-border-subtle)] bg-white p-3 text-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--color-text-main)]">
                  ↔ {other}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${sevTone}`}
                >
                  {inter.severity}
                </span>
              </div>
              {inter.description && (
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {inter.description}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SchedulesSection({
  title,
  subtitle,
  schedules,
  now,
  onConfirm,
  isConfirming,
  isHistory,
  emptyMessage,
  isFetching,
  footer,
}: {
  title: string;
  subtitle?: string;
  schedules: TreatmentSchedule[];
  now: number;
  onConfirm?: (id: string) => void;
  isConfirming?: boolean;
  isHistory?: boolean;
  emptyMessage?: string;
  isFetching?: boolean;
  footer?: React.ReactNode;
}) {
  return (
    <section className="mb-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
      <div className="border-b border-[var(--color-border-subtle)] p-5">
        <h2 className="text-base font-bold text-[var(--color-text-main)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-[var(--color-text-muted)]">{subtitle}</p>
        )}
        {isFetching && (
          <span
            className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[var(--color-vitaly-primary)] border-t-transparent"
            aria-label="Carregando"
          />
        )}
      </div>

      <div className="p-5">
        {schedules.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--color-text-muted)]">
            {emptyMessage ?? 'Nenhum registro.'}
          </p>
        ) : (
          <ul className="space-y-2">
            {schedules.map((s) => (
              <ScheduleRow
                key={s.id}
                schedule={s}
                now={now}
                onConfirm={onConfirm}
                isConfirming={isConfirming}
                isHistory={isHistory}
              />
            ))}
          </ul>
        )}
        {footer}
      </div>
    </section>
  );
}

function ScheduleRow({
  schedule,
  now,
  onConfirm,
  isConfirming,
  isHistory,
}: {
  schedule: TreatmentSchedule;
  now: number;
  onConfirm?: (id: string) => void;
  isConfirming?: boolean;
  isHistory?: boolean;
}) {
  const isPending = schedule.status === 'PENDENTE';
  const canConfirm = isPending && schedule.can_confirm;
  const isOverdue = isPending && schedule.is_late;
  const isLost = isPending && !schedule.can_confirm;
  const isTaken = schedule.status === 'TOMADO';

  const statusLabel = isTaken
    ? 'Tomada'
    : isLost
    ? 'Perdida'
    : isOverdue
    ? 'Atrasada'
    : 'Agendada';

  const statusTone = isTaken
    ? 'bg-emerald-50 text-emerald-700'
    : isLost
    ? 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]'
    : isOverdue
    ? 'bg-amber-50 text-amber-800'
    : 'bg-blue-50 text-blue-700';

  return (
    <li
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
        isLost
          ? 'border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]'
          : 'border-[var(--color-border-subtle)]'
      }`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold text-[var(--color-text-main)]">
            {relativeDayLabel(schedule.scheduled_datetime)},{' '}
            {timeOfDay(schedule.scheduled_datetime)}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusTone}`}
          >
            {statusLabel}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          {isHistory && isTaken && schedule.taken_datetime
            ? `Tomada em ${timeOfDay(schedule.taken_datetime)}`
            : isHistory
            ? `Agendada para ${timeOfDay(schedule.scheduled_datetime)}`
            : canConfirm
            ? deltaLabel(schedule.scheduled_datetime, now)
            : isLost
            ? 'Fora da janela de tolerância'
            : ''}
        </p>
      </div>

      {!isHistory && onConfirm && (
        <button
          type="button"
          onClick={() => onConfirm(schedule.id)}
          disabled={!canConfirm || isConfirming}
          className="
            shrink-0 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2
            text-xs font-bold text-white transition
            hover:bg-[var(--color-vitaly-dark)]
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          {isConfirming ? 'Confirmando…' : 'Confirmar dose'}
        </button>
      )}
    </li>
  );
}

function EditTreatmentModal({
  treatment,
  onClose,
  onSave,
}: {
  treatment: Treatment;
  onClose: () => void;
  onSave: (payload: Partial<Treatment>) => Promise<void>;
}) {
  const [dosage, setDosage] = useState(treatment.dosage_instruction);
  const [doctor, setDoctor] = useState(treatment.prescribing_doctor_name ?? '');
  const [endDatetime, setEndDatetime] = useState(
    treatment.end_datetime
      ? new Date(treatment.end_datetime).toISOString().slice(0, 16)
      : '',
  );
  const [tolerance, setTolerance] = useState(
    String(treatment.tolerance_window_minutes),
  );
  const [stockRemaining, setStockRemaining] = useState(
    treatment.inventory_remaining_units != null
      ? String(treatment.inventory_remaining_units)
      : '',
  );
  const [stockAlert, setStockAlert] = useState(
    treatment.inventory_alert_threshold != null
      ? String(treatment.inventory_alert_threshold)
      : '',
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!dosage.trim()) {
      setError('A posologia é obrigatória.');
      return;
    }

    const payload: Partial<Treatment> = {
      dosage_instruction: dosage.trim(),
      prescribing_doctor_name: doctor.trim() || null,
      end_datetime: endDatetime ? new Date(endDatetime).toISOString() : null,
      tolerance_window_minutes: Number(tolerance) || undefined,
      inventory_remaining_units:
        stockRemaining !== '' ? Number(stockRemaining) : null,
      inventory_alert_threshold:
        stockAlert !== '' ? Number(stockAlert) : null,
    };

    try {
      setSaving(true);
      await onSave(payload);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Erro ao salvar.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Editar tratamento"
      description="Ajustes rápidos. Para alterar o agendamento completo, pause e crie um novo."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="dosage_instruction" className={labelClass}>
            Posologia *
          </label>
          <input
            id="dosage_instruction"
            type="text"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="prescribing_doctor" className={labelClass}>
            Médico prescritor
          </label>
          <input
            id="prescribing_doctor"
            type="text"
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="end_datetime" className={labelClass}>
              Término
            </label>
            <input
              id="end_datetime"
              type="datetime-local"
              value={endDatetime}
              onChange={(e) => setEndDatetime(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="tolerance" className={labelClass}>
              Tolerância (min)
            </label>
            <input
              id="tolerance"
              type="number"
              min={0}
              value={tolerance}
              onChange={(e) => setTolerance(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="stock_remaining" className={labelClass}>
              Unidades restantes
            </label>
            <input
              id="stock_remaining"
              type="number"
              min={0}
              value={stockRemaining}
              onChange={(e) => setStockRemaining(e.target.value)}
              placeholder="Vazio = sem controle"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="stock_alert" className={labelClass}>
              Alerta quando restar
            </label>
            <input
              id="stock_alert"
              type="number"
              min={0}
              value={stockAlert}
              onChange={(e) => setStockAlert(e.target.value)}
              placeholder="Ex: 5"
              className={inputClass}
            />
          </div>
        </div>

        {error && <div className={errorClass}>{error}</div>}

        <div className={buttonRowClass}>
          <button type="button" onClick={onClose} className={secondaryButtonClass}>
            Cancelar
          </button>
          <button type="submit" disabled={saving} className={primaryButtonClass}>
            {saving ? 'Salvando…' : 'Salvar alterações'}
          </button>
        </div>
      </form>
    </Modal>
  );
}