import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  FileText,
  Moon,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Sun,
  Sunrise,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { Link, generatePath } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { useConfirmDose, useTreatments } from '@/hooks/useTreatments';
import { useTreatmentSchedules } from '@/hooks/useTreatmentSchedules';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { calcStockStatus } from '@/utils/treatmentHelpers';
import type { Treatment, TreatmentSchedule } from '@/types';
import { AgendaDoseRow } from '../components/AgendaDoseRow';
import { WeekStrip } from '../components/WeekStrip';
import {
  SHIFT_LABELS,
  SHIFT_ORDER,
  formatDisplayName,
  formatPortugueseDate,
  formatShortSelectedDate,
  formatTimeHHMM,
  getCurrentWeekDays,
  getDayAdherenceStatus,
  getShiftForDate,
  toLocalDateKey,
  type DayAdherenceStatus,
  type ShiftKey,
} from '../utils/dashboardHelpers';

const PROFILE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente · criança',
  DEPENDENTE_IDOSO: 'Dependente · idoso',
};

const SHIFT_ICONS: Record<ShiftKey, LucideIcon> = {
  MANHA: Sunrise,
  TARDE: Sun,
  NOITE: Moon,
};

const panel =
  'clinical-panel rounded-[14px] border border-border-subtle bg-surface-card';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vitaly-primary';

export function HomeDashboardPage() {
  const { user } = useAuth();
  const { activeProfile, availableProfiles, setActiveProfile } = useProfile();
  const [now, setNow] = useState(() => new Date());
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [confirmErrorState, setConfirmErrorState] = useState<{
    profileId?: string;
    message: string;
  } | null>(null);

  const todayKey = useMemo(() => toLocalDateKey(now), [now]);
  const [dateSelection, setDateSelection] = useState<{
    profileId?: string;
    dateKey: string;
  }>(() => ({
    profileId: activeProfile?.id,
    dateKey: toLocalDateKey(new Date()),
  }));

  const selectedDateKey =
    dateSelection.profileId === activeProfile?.id
      ? dateSelection.dateKey
      : todayKey;

  const confirmError =
    confirmErrorState?.profileId === activeProfile?.id
      ? confirmErrorState?.message ?? null
      : null;

  const handleSelectDate = (dateKey: string) => {
    setDateSelection({ profileId: activeProfile?.id, dateKey });
  };

  // Atualiza relógio a cada minuto e sincroniza virada de dia se o usuário estava em hoje
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow((prev) => {
        const next = new Date();
        const prevKey = toLocalDateKey(prev);
        const nextKey = toLocalDateKey(next);
        if (prevKey !== nextKey) {
          setDateSelection((current) =>
            current.dateKey === prevKey
              ? { ...current, dateKey: nextKey }
              : current
          );
        }
        return next;
      });
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const weekDays = useMemo(() => getCurrentWeekDays(now), [now]);
  const weekStartKey = weekDays[0].key;
  const weekEndKey = weekDays[weekDays.length - 1].key;

  const treatments = useTreatments(activeProfile?.id, { status: 'ATIVO' });
  const confirmDose = useConfirmDose(activeProfile?.id ?? '');

  // Busca dedicada para hoje (garante KPIs e rotina de hoje sempre completos)
  const todayDosesQuery = useTreatmentSchedules({
    profile_id: activeProfile?.id,
    from_date: todayKey,
    to_date: todayKey,
    ordering: 'scheduled_datetime',
    page_size: 100,
  });

  // Busca da semana corrente para a Tira Semanal (Seg–Dom)
  const weekDosesQuery = useTreatmentSchedules({
    profile_id: activeProfile?.id,
    from_date: weekStartKey,
    to_date: weekEndKey,
    ordering: 'scheduled_datetime',
    page_size: 200,
  });

  // Busca específica quando o usuário seleciona um outro dia da semana
  const isViewingToday = selectedDateKey === todayKey;
  const selectedDayDosesQuery = useTreatmentSchedules({
    profile_id: isViewingToday ? undefined : activeProfile?.id,
    from_date: selectedDateKey,
    to_date: selectedDateKey,
    ordering: 'scheduled_datetime',
    page_size: 100,
  });

  // Mapa rápido treatmentId -> Treatment para miniaturas e estoque baixo
  const treatmentsById = useMemo(() => {
    const map = new Map<string, Treatment>();
    for (const item of treatments.data ?? []) {
      map.set(item.id, item);
    }
    return map;
  }, [treatments.data]);

  // Agrupamento semanal por data local para os indicadores da Tira Semanal
  const statusByDay = useMemo(() => {
    const grouped = new Map<string, TreatmentSchedule[]>();
    for (const schedule of weekDosesQuery.data ?? []) {
      const dt = new Date(schedule.scheduled_datetime);
      if (!Number.isFinite(dt.getTime())) continue;
      const key = toLocalDateKey(dt);
      const list = grouped.get(key) ?? [];
      list.push(schedule);
      grouped.set(key, list);
    }

    // Sobrescreve hoje com os dados da query dedicada de hoje quando prontos
    if (todayDosesQuery.isSuccess) {
      grouped.set(todayKey, todayDosesQuery.data);
    }

    const result: Record<string, DayAdherenceStatus> = {};
    for (const day of weekDays) {
      result[day.key] = getDayAdherenceStatus(grouped.get(day.key) ?? [], day);
    }
    return result;
  }, [weekDosesQuery.data, todayDosesQuery.isSuccess, todayDosesQuery.data, todayKey, weekDays]);

  // Dados de HOJE (sempre usados pelos 4 KPIs de resumo do dia)
  const todaySchedules = useMemo(
    () => todayDosesQuery.data ?? [],
    [todayDosesQuery.data]
  );
  const takenToday = todaySchedules.filter(
    (dose) => dose.status === 'TOMADO'
  ).length;
  const pendingTodayList = useMemo(
    () =>
      todaySchedules.filter(
        (dose) => dose.status === 'PENDENTE' || dose.status === 'ATRASADO'
      ),
    [todaySchedules]
  );
  const pendingToday = pendingTodayList.length;
  const lateTodayCount = todaySchedules.filter(
    (dose) => dose.status === 'ATRASADO'
  ).length;
  const progressToday = todaySchedules.length
    ? Math.round((takenToday / todaySchedules.length) * 100)
    : 0;

  const nextPendingDose = pendingTodayList[0] ?? null;
  const nextPendingTime = nextPendingDose
    ? formatTimeHHMM(nextPendingDose.scheduled_datetime)
    : null;
  const nextPendingMedName = nextPendingDose
    ? nextPendingDose.medication_name ||
      nextPendingDose.custom_medication_name ||
      'Medicamento'
    : null;

  const lowStockCount = useMemo(() => {
    return (treatments.data ?? []).filter((t) => {
      const st = calcStockStatus(t);
      return st === 'estoque_baixo' || st === 'esgotado';
    }).length;
  }, [treatments.data]);

  const activeTreatmentsCount =
    activeProfile && treatments.isSuccess ? treatments.data.length : null;
  const dosesReady = !!activeProfile && todayDosesQuery.isSuccess;

  // Dados do DIA SELECIONADO na Agenda
  const activeAgendaQuery = isViewingToday
    ? todayDosesQuery
    : selectedDayDosesQuery;
  const selectedDayInfo = useMemo(
    () => weekDays.find((d) => d.key === selectedDateKey) ?? weekDays[0],
    [weekDays, selectedDateKey]
  );
  const selectedSchedules = useMemo(
    () => activeAgendaQuery.data ?? [],
    [activeAgendaQuery.data]
  );

  // Agrupamento por turno (Manhã, Tarde, Noite) quando houver múltiplos itens
  const groupedSelectedSchedules = useMemo(() => {
    const groups: Record<ShiftKey, TreatmentSchedule[]> = {
      MANHA: [],
      TARDE: [],
      NOITE: [],
    };
    for (const dose of selectedSchedules) {
      groups[getShiftForDate(dose.scheduled_datetime)].push(dose);
    }
    return SHIFT_ORDER.filter((shift) => groups[shift].length > 0).map(
      (shift) => ({
        shift,
        label: SHIFT_LABELS[shift],
        items: groups[shift],
      })
    );
  }, [selectedSchedules]);

  const shouldShowShiftHeaders = selectedSchedules.length > 1;

  // Perfis e contexto do cuidador
  const dependents = availableProfiles.filter(
    (profile) => profile.profile_type !== 'TITULAR'
  );
  const titularProfile = availableProfiles.find(
    (profile) => profile.profile_type === 'TITULAR'
  );
  const isViewingDependent =
    !!activeProfile && activeProfile.profile_type !== 'TITULAR';

  const rawFirstName =
    activeProfile?.full_name?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0];
  const firstName = formatDisplayName(rawFirstName);
  const fullProfileName = formatDisplayName(activeProfile?.full_name);
  const titularFirstName = formatDisplayName(
    titularProfile?.full_name?.trim().split(/\s+/)[0]
  );

  const greeting =
    now.getHours() < 12
      ? 'Bom dia'
      : now.getHours() < 18
        ? 'Boa tarde'
        : 'Boa noite';

  const formattedTodayDate = formatPortugueseDate(now);

  const handleQuickConfirm = async (
    treatmentId: string,
    scheduleId: string
  ) => {
    if (!activeProfile || confirmingId) return;
    setConfirmingId(scheduleId);
    setConfirmErrorState(null);
    try {
      await confirmDose.mutateAsync({ treatmentId, scheduleId });
    } catch {
      setConfirmErrorState({
        profileId: activeProfile.id,
        message:
          'Não foi possível confirmar esta dose agora. Tente novamente em instantes.',
      });
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="space-y-5 pb-6 text-text-main">
      {/* 0. FAIXA DE CONTEXTO DO CUIDADOR (dinâmica quando um dependente está selecionado) */}
      {isViewingDependent && activeProfile && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-vitaly-border bg-vitaly-light/70 px-4 py-3 text-sm"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-vitaly-primary text-white"
            >
              <UserCheck className="h-4 w-4" />
            </span>
            <p className="min-w-0 text-xs text-vitaly-dark sm:text-sm">
              <span className="font-medium">Visualizando rotina de:</span>{' '}
              <strong className="font-bold text-text-main">
                {fullProfileName}
              </strong>
              <span className="mx-1.5 text-vitaly-dark/50" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center rounded-full bg-surface-card/85 px-2.5 py-0.5 text-xs font-semibold text-vitaly-dark">
                Dependente
              </span>
            </p>
          </div>

          {titularProfile && (
            <button
              type="button"
              onClick={() => setActiveProfile(titularProfile)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-[10px] border border-vitaly-border bg-surface-card px-3 py-1.5 text-xs font-semibold text-vitaly-dark transition hover:bg-surface-bg ${focus}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar para {titularFirstName || 'Titular'}
            </button>
          )}
        </div>
      )}

      {/* 1. CABEÇALHO DA PÁGINA */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            {greeting}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted sm:text-sm">
            <time
              dateTime={todayKey}
              className="font-medium text-text-main tabular-nums"
            >
              {formattedTodayDate}
            </time>
            {activeProfile && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center rounded-full bg-vitaly-light px-2.5 py-0.5 text-xs font-semibold text-vitaly-dark">
                  {PROFILE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type}
                </span>
              </>
            )}
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span
              className={`tabular-nums ${
                lateTodayCount > 0
                  ? 'font-medium text-attention'
                  : 'text-text-muted'
              }`}
            >
              {!dosesReady
                ? 'Atualizando rotina de hoje…'
                : lateTodayCount > 0
                  ? `${lateTodayCount} ${lateTodayCount === 1 ? 'dose em atraso' : 'doses em atraso'} hoje`
                  : pendingToday > 0
                    ? `${pendingToday} ${pendingToday === 1 ? 'dose pendente' : 'doses pendentes'} hoje`
                    : todaySchedules.length > 0
                      ? 'Todas as doses de hoje confirmadas'
                      : 'Nenhuma dose programada para hoje'}
            </span>
          </div>
        </div>

        <Link
          to={ROUTE_PATHS.TREATMENT_NEW}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[10px] bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo tratamento
        </Link>
      </header>

      {/* 2. LINHA DE 4 CARDS DE RESUMO (KPIs — Grid 4 colunas, gap 20px) */}
      <section
        aria-label="Indicadores do dia"
        className="grid grid-cols-2 gap-5 lg:grid-cols-4"
      >
        {/* KPI 1: Adesão de hoje */}
        <div className={`${panel} flex flex-col justify-between p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">
              Adesão de hoje
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {dosesReady ? `${progressToday}%` : '—'}
            </p>
          </div>
          <div className="mt-3.5">
            <div
              role="progressbar"
              aria-label="Progresso das doses de hoje"
              aria-valuenow={progressToday}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-surface-elevated"
            >
              <div
                className="h-full rounded-full bg-vitaly-primary transition-all duration-300"
                style={{ width: `${progressToday}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-text-muted tabular-nums">
              {!dosesReady
                ? 'Calculando progresso…'
                : todaySchedules.length === 0
                  ? 'Nenhuma dose agendada hoje'
                  : `${takenToday} de ${todaySchedules.length} ${todaySchedules.length === 1 ? 'dose concluída' : 'doses concluídas'}`}
            </p>
          </div>
        </div>

        {/* KPI 2: Próxima dose */}
        <div className={`${panel} flex flex-col justify-between p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">Próxima dose</p>
            {!dosesReady ? (
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
                —
              </p>
            ) : nextPendingTime ? (
              <div className="mt-1.5">
                <p className="text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
                  {nextPendingTime}
                </p>
                {nextPendingMedName && (
                  <p className="mt-0.5 truncate text-xs font-medium text-vitaly-dark">
                    {nextPendingMedName}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2 text-lg font-bold tracking-tight text-vitaly-primary sm:text-xl">
                Livre por hoje
              </p>
            )}
          </div>
          <p className="mt-3.5 text-xs text-text-muted tabular-nums">
            {activeTreatmentsCount === null
              ? 'Carregando tratamentos…'
              : activeTreatmentsCount === 0
                ? 'Nenhum tratamento ativo'
                : `${activeTreatmentsCount} ${activeTreatmentsCount === 1 ? 'tratamento ativo' : 'tratamentos ativos'}`}
          </p>
        </div>

        {/* KPI 3: Confirmadas */}
        <div className={`${panel} flex flex-col justify-between p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">Confirmadas</p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {dosesReady ? takenToday : '—'}
            </p>
          </div>
          <p className="mt-3.5 text-xs text-text-muted">
            Doses registradas hoje
          </p>
        </div>

        {/* KPI 4: Pendentes */}
        <div className={`${panel} flex flex-col justify-between p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">Pendentes</p>
            <p
              className={`mt-1.5 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${
                lateTodayCount > 0 ? 'text-attention' : 'text-text-main'
              }`}
            >
              {dosesReady ? pendingToday : '—'}
            </p>
          </div>
          <p
            className={`mt-3.5 text-xs tabular-nums ${
              lateTodayCount > 0 || lowStockCount > 0
                ? 'font-medium text-attention'
                : 'text-text-muted'
            }`}
          >
            {lateTodayCount > 0
              ? `${lateTodayCount} em atraso · requer atenção`
              : lowStockCount > 0
                ? `${lowStockCount} ${lowStockCount === 1 ? 'estoque baixo' : 'estoques baixos'}`
                : 'Aguardando horário'}
          </p>
        </div>
      </section>

      {/* 3. ÁREA PRINCIPAL EM 2 COLUNAS (~68% Esquerda / ~32% Direita, gap 20px) */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,68fr)_minmax(0,32fr)]">
        {/* COLUNA ESQUERDA: Rotina e Prontuário */}
        <div className="min-w-0 space-y-5">
          {/* Card: Agenda de medicamentos de hoje */}
          <section aria-labelledby="routine-title" className={`${panel} overflow-hidden`}>
            {/* Cabeçalho do Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="routine-title"
                    className="text-base font-semibold tracking-tight text-text-main"
                  >
                    {isViewingToday
                      ? 'Agenda de medicamentos de hoje'
                      : `Agenda · ${formatShortSelectedDate(selectedDayInfo.date)}`}
                  </h2>
                  {!isViewingToday && (
                    <button
                      type="button"
                      onClick={() => handleSelectDate(todayKey)}
                      className={`inline-flex items-center gap-1 rounded-full bg-vitaly-light px-2.5 py-0.5 text-xs font-semibold text-vitaly-dark transition hover:bg-vitaly-primary hover:text-white ${focus}`}
                    >
                      Voltar para hoje
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-text-muted">
                  Horários e registros de {fullProfileName || 'seu perfil'}
                </p>
              </div>

              <Link
                to={ROUTE_PATHS.TREATMENTS}
                className={`inline-flex min-h-10 items-center gap-1 rounded-[10px] px-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light sm:text-sm ${focus}`}
              >
                Ver todos
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Tira Semanal Integrada (Week Strip) */}
            <WeekStrip
              days={weekDays}
              selectedDateKey={selectedDateKey}
              statusByDay={statusByDay}
              onSelectDate={handleSelectDate}
            />

            {/* Feedback de erro na confirmação rápida */}
            {confirmError && (
              <div
                role="alert"
                className="mx-5 mt-4 flex items-center justify-between gap-3 rounded-[10px] border border-critical/30 bg-critical-bg px-3.5 py-2.5 text-xs font-medium text-critical sm:mx-6"
              >
                <span>{confirmError}</span>
                <button
                  type="button"
                  onClick={() => setConfirmErrorState(null)}
                  className="shrink-0 font-semibold underline"
                >
                  Fechar
                </button>
              </div>
            )}

            {/* Lista de Medicamentos */}
            {!activeProfile || activeAgendaQuery.isPending ? (
              <div role="status" className="space-y-3 p-5 sm:p-6">
                <p className="text-sm text-text-muted">Carregando agenda…</p>
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    aria-hidden="true"
                    className="h-16 rounded-[10px] bg-surface-bg motion-safe:animate-pulse"
                  />
                ))}
              </div>
            ) : activeAgendaQuery.isError ? (
              <div role="alert" className="p-5 sm:p-6">
                <p className="text-sm text-text-muted">
                  Não foi possível carregar a agenda deste perfil.
                </p>
                <button
                  type="button"
                  onClick={() => void activeAgendaQuery.refetch()}
                  className={`mt-3 min-h-11 rounded-[10px] px-3 text-sm font-semibold text-vitaly-primary hover:bg-vitaly-light ${focus}`}
                >
                  Tentar novamente
                </button>
              </div>
            ) : selectedSchedules.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <h3 className="text-sm font-semibold text-text-main">
                  {isViewingToday
                    ? 'Nenhuma dose agendada para hoje'
                    : `Nenhuma dose agendada para ${formatShortSelectedDate(selectedDayInfo.date)}`}
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
                  Consulte os tratamentos ativos para acompanhar os horários ou
                  cadastrar um novo medicamento.
                </p>
                <Link
                  to={ROUTE_PATHS.TREATMENTS}
                  className={`mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border border-border-subtle bg-surface-bg px-4 py-2 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-vitaly-light ${focus}`}
                >
                  Acessar tratamentos
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="px-5 py-1 sm:px-6">
                {groupedSelectedSchedules.map((group, groupIndex) => {
                  const ShiftIcon = SHIFT_ICONS[group.shift];
                  return (
                    <div
                      key={group.shift}
                      className={
                        groupIndex > 0 ? 'border-t border-border-subtle' : ''
                      }
                    >
                      {shouldShowShiftHeaders && (
                        <div className="flex items-center gap-2 pt-3.5 pb-1">
                          <ShiftIcon
                            className="h-3.5 w-3.5 text-text-muted"
                            aria-hidden="true"
                          />
                          <h3 className="text-xs font-semibold text-text-muted">
                            {group.label}
                          </h3>
                          <span className="text-xs text-text-muted/70 tabular-nums">
                            ({group.items.length})
                          </span>
                        </div>
                      )}

                      <ul className="divide-y divide-border-subtle">
                        {group.items.map((dose) => (
                          <AgendaDoseRow
                            key={dose.id}
                            dose={dose}
                            treatment={treatmentsById.get(dose.treatment)}
                            isFutureDay={selectedDayInfo.isFuture}
                            isConfirming={confirmingId === dose.id}
                            onQuickConfirm={(treatmentId, scheduleId) =>
                              void handleQuickConfirm(treatmentId, scheduleId)
                            }
                          />
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Seção: Acesso rápido ao prontuário (3 cards separados, gap 16px) */}
          <section aria-labelledby="quick-access-title">
            <h2
              id="quick-access-title"
              className="mb-3 text-sm font-semibold tracking-tight text-text-main"
            >
              Acesso rápido ao prontuário
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <QuickAccessCard
                icon={FileText}
                label="Meu prontuário"
                description="Alergias, exames e vacinas"
                to={ROUTE_PATHS.PRONTUARIOS}
              />
              <QuickAccessCard
                icon={CalendarDays}
                label="Linha do tempo"
                description="Histórico de doses tomadas"
                to={ROUTE_PATHS.TIMELINE}
              />
              <QuickAccessCard
                icon={QrCode}
                label="QR Code médico"
                description="Cartão de leitura rápida"
                to={ROUTE_PATHS.EMERGENCY_QRCODE}
              />
            </div>
          </section>
        </div>

        {/* COLUNA DIREITA (~32%): Segurança e Gestão Familiar */}
        <aside className="space-y-5" aria-label="Segurança e gestão familiar">
          {/* Card 1: Prontidão e emergência */}
          <section
            aria-labelledby="emergency-card-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <div>
              <h2
                id="emergency-card-title"
                className="text-base font-semibold tracking-tight text-text-main"
              >
                Prontidão e emergência
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                Acione socorro imediato ou revise os dados críticos visíveis no
                QR Code.
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                to={ROUTE_PATHS.EMERGENCY_SOS}
                className={`btn-sos-solid flex min-h-11 items-center justify-between gap-3 rounded-[10px] px-4 py-2.5 text-sm font-semibold text-white transition ${focus}`}
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  Acionar SOS Emergência
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-[10px] border border-border-subtle bg-surface-card px-4 py-2.5 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-vitaly-light ${focus}`}
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-vitaly-primary"
                    aria-hidden="true"
                  />
                  Revisar perfil crítico
                </span>
                <ChevronRight
                  className="h-4 w-4 text-text-muted"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>

          {/* Card 2: Quem você cuida (Gestão Familiar) */}
          <section
            aria-labelledby="family-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2
                id="family-title"
                className="text-base font-semibold tracking-tight text-text-main"
              >
                Quem você cuida
              </h2>
              <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-semibold text-text-muted tabular-nums">
                {dependents.length}
              </span>
            </div>

            {dependents.length > 0 ? (
              <ul className="divide-y divide-border-subtle">
                {dependents.map((profile) => {
                  const isActiveDependent = profile.id === activeProfile?.id;
                  const initials = profile.full_name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((name) => name[0])
                    .join('')
                    .toUpperCase();

                  return (
                    <li key={profile.id}>
                      <Link
                        to={generatePath(ROUTE_PATHS.DEPENDENT_DETAIL, {
                          id: profile.id,
                        })}
                        className={`flex items-center gap-3 rounded-[10px] px-1.5 py-3 transition hover:bg-surface-bg ${focus}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isActiveDependent
                              ? 'bg-vitaly-primary text-white'
                              : 'bg-vitaly-light text-vitaly-primary'
                          }`}
                        >
                          {initials}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-text-main">
                              {formatDisplayName(profile.full_name)}
                            </span>
                            {isActiveDependent && (
                              <span className="shrink-0 rounded-full bg-vitaly-light px-2 py-0.5 text-xs font-semibold text-vitaly-dark">
                                Em foco
                              </span>
                            )}
                          </span>
                          <span className="block text-xs text-text-muted">
                            {PROFILE_LABEL[profile.profile_type] ??
                              profile.profile_type}
                          </span>
                        </span>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-text-muted"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs leading-relaxed text-text-muted sm:text-sm">
                Adicione crianças, idosos ou familiares para acompanhar
                prontuários e medicamentos individualmente.
              </p>
            )}

            <Link
              to={ROUTE_PATHS.DEPENDENTS}
              className={`mt-4 flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-border-subtle px-3 py-2.5 text-xs font-semibold text-vitaly-primary transition hover:border-vitaly-border hover:bg-vitaly-light ${focus}`}
            >
              Gerenciar dependentes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function QuickAccessCard({
  icon: Icon,
  label,
  description,
  to,
}: {
  icon: LucideIcon;
  label: string;
  description: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className={`clinical-card-interactive group flex items-center justify-between gap-3 rounded-[14px] border border-border-subtle bg-surface-card p-5 hover:border-vitaly-border ${focus}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-vitaly-light text-vitaly-primary transition group-hover:bg-vitaly-primary group-hover:text-white"
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-text-main">
            {label}
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-text-muted">
            {description}
          </span>
        </span>
      </div>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-text-muted transition group-hover:translate-x-0.5 group-hover:text-vitaly-primary"
        aria-hidden="true"
      />
    </Link>
  );
}
