import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { Link, generatePath } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { useConfirmDose, useTreatments } from '@/hooks/useTreatments';
import { useTreatmentSchedules } from '@/hooks/useTreatmentSchedules';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { TreatmentScheduleStatus } from '@/types';

const PROFILE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente · criança',
  DEPENDENTE_IDOSO: 'Dependente · idoso',
};

const DOSE_STATUS: Record<
  TreatmentScheduleStatus,
  { label: string; style: string }
> = {
  TOMADO: { label: 'Confirmada', style: 'badge-success' },
  PENDENTE: { label: 'Pendente', style: 'dose-pending' },
  ATRASADO: { label: 'Em atraso', style: 'dose-late' },
  FALHADO: { label: 'Não tomada', style: 'dose-missed' },
};

const panel =
  'clinical-panel rounded-xl border border-border-subtle bg-surface-card';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';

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

function formatDosage(raw?: string | null): string {
  const trimmed = raw?.trim();
  if (!trimmed) return 'Conforme prescrição';
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const num = Number(trimmed.replace(',', '.'));
    return num === 1 ? '1 comprimido' : `${trimmed} comprimidos`;
  }
  return trimmed;
}

export function HomeDashboardPage() {
  const { user } = useAuth();
  const { activeProfile, availableProfiles } = useProfile();
  const [now, setNow] = useState(() => new Date());
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const treatments = useTreatments(activeProfile?.id, { status: 'ATIVO' });
  const confirmDose = useConfirmDose(activeProfile?.id ?? '');
  const doses = useTreatmentSchedules({
    profile_id: activeProfile?.id,
    from_date: today,
    to_date: today,
    ordering: 'scheduled_datetime',
  });

  const schedules = doses.data ?? [];
  const taken = schedules.filter((dose) => dose.status === 'TOMADO').length;
  const pending = schedules.filter(
    (dose) => dose.status === 'PENDENTE' || dose.status === 'ATRASADO'
  ).length;
  const lateCount = schedules.filter((dose) => dose.status === 'ATRASADO').length;
  const progress = schedules.length
    ? Math.round((taken / schedules.length) * 100)
    : 0;
  const dependents = availableProfiles.filter(
    (profile) => profile.profile_type !== 'TITULAR'
  );
  const rawFirstName =
    activeProfile?.full_name?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0];
  const firstName = formatDisplayName(rawFirstName);
  const fullProfileName = formatDisplayName(activeProfile?.full_name);

  const greeting =
    now.getHours() < 12
      ? 'Bom dia'
      : now.getHours() < 18
        ? 'Boa tarde'
        : 'Boa noite';
  const dosesReady = !!activeProfile && doses.isSuccess;
  const activeTreatmentsCount =
    activeProfile && treatments.isSuccess ? treatments.data.length : null;

  const handleQuickConfirm = async (treatmentId: string, scheduleId: string) => {
    if (!activeProfile || confirmingId) return;
    setConfirmingId(scheduleId);
    try {
      await confirmDose.mutateAsync({ treatmentId, scheduleId });
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-6 text-text-main">
      {/* 1. CABEÇALHO LIMPO DA PÁGINA */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            {greeting}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted sm:text-sm">
            <time
              dateTime={today}
              className="font-medium capitalize text-text-main tabular-nums"
            >
              {now.toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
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
            <span className="text-text-muted tabular-nums">
              {lateCount > 0
                ? `${lateCount} dose(s) em atraso hoje`
                : pending > 0
                  ? `${pending} dose(s) programada(s) para hoje`
                  : schedules.length > 0
                    ? 'Todas as doses de hoje confirmadas'
                    : 'Rotina clínica do dia'}
            </span>
          </div>
        </div>

        <Link
          to={ROUTE_PATHS.TREATMENT_NEW}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo tratamento
        </Link>
      </header>

      {/* 2. LINHA DE 4 KPIs COMPACTOS (Hierarquia Tipográfica Suíça + Tabular Nums) */}
      <section
        aria-label="Indicadores do dia"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {/* KPI 1: Adesão de hoje */}
        <div className={`${panel} flex flex-col justify-between p-4 sm:p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">
              Adesão de hoje
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {dosesReady ? `${progress}%` : '—'}
            </p>
          </div>
          <div className="mt-3">
            <div
              role="progressbar"
              aria-label="Progresso das doses de hoje"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-surface-elevated"
            >
              <div
                className="h-full rounded-full bg-vitaly-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-text-muted tabular-nums">
              {dosesReady
                ? `${taken} de ${schedules.length} doses concluídas`
                : 'Calculando progresso…'}
            </p>
          </div>
        </div>

        {/* KPI 2: Doses ativas / Tratamentos */}
        <div className={`${panel} flex flex-col justify-between p-4 sm:p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">
              Doses ativas
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {activeTreatmentsCount !== null ? activeTreatmentsCount : '—'}
            </p>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            Tratamentos em andamento
          </p>
        </div>

        {/* KPI 3: Confirmadas */}
        <div className={`${panel} flex flex-col justify-between p-4 sm:p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">
              Confirmadas
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {dosesReady ? taken : '—'}
            </p>
          </div>
          <p className="mt-3 text-xs text-text-muted">
            Doses registradas hoje
          </p>
        </div>

        {/* KPI 4: Pendentes */}
        <div className={`${panel} flex flex-col justify-between p-4 sm:p-5`}>
          <div>
            <p className="text-xs font-medium text-text-muted">
              Pendentes
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-text-main tabular-nums sm:text-3xl">
              {dosesReady ? pending : '—'}
            </p>
          </div>
          <p className="mt-3 text-xs text-text-muted tabular-nums">
            {lateCount > 0
              ? `${lateCount} em atraso · requer atenção`
              : 'Aguardando horário'}
          </p>
        </div>
      </section>

      {/* 3. CONTEÚDO PRINCIPAL (AGENDA + ACESSO RÁPIDO) E COLUNA DIREITA FIXA (340px) */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* Agenda de medicamentos de hoje */}
          <section aria-labelledby="routine-title" className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="routine-title"
                  className="text-base font-semibold tracking-tight text-text-main"
                >
                  Agenda de medicamentos de hoje
                </h2>
                <p className="mt-0.5 text-xs text-text-muted">
                  Horários e registros de {fullProfileName || 'seu perfil'}
                </p>
              </div>

              <Link
                to={ROUTE_PATHS.TREATMENTS}
                className={`inline-flex min-h-9 items-center gap-1 px-2 text-xs font-semibold text-vitaly-primary hover:underline sm:text-sm ${focus}`}
              >
                Ver todos{' '}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {!activeProfile || doses.isPending ? (
              <div role="status" className="space-y-3 p-6">
                <p className="text-sm text-text-muted">Carregando agenda…</p>
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    aria-hidden="true"
                    className="h-14 rounded-xl bg-surface-bg motion-safe:animate-pulse"
                  />
                ))}
              </div>
            ) : doses.isError ? (
              <div role="alert" className="p-6">
                <p className="text-sm text-text-muted">
                  Não foi possível carregar a agenda deste perfil.
                </p>
                <button
                  type="button"
                  onClick={() => void doses.refetch()}
                  className={`mt-3 min-h-11 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
                >
                  Tentar novamente
                </button>
              </div>
            ) : schedules.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <h3 className="text-sm font-semibold text-text-main">
                  Nenhuma dose agendada para hoje
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
                  Consulte seus tratamentos ativos para acompanhar os horários ou
                  cadastrar um novo medicamento.
                </p>
                <Link
                  to={ROUTE_PATHS.TREATMENTS}
                  className={`mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-text-main transition hover:bg-vitaly-light ${focus}`}
                >
                  Acessar tratamentos
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-border-subtle px-5 sm:px-6">
                  {schedules.slice(0, 6).map((dose) => {
                    const status = DOSE_STATUS[dose.status];
                    const isConfirmed = dose.status === 'TOMADO';
                    const medName =
                      dose.medication_name ||
                      dose.custom_medication_name ||
                      'Medicamento';

                    return (
                      <li
                        key={dose.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3.5 sm:gap-4"
                      >
                        <Link
                          to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                            id: dose.treatment,
                          })}
                          className={`flex min-w-0 flex-1 items-baseline gap-4 rounded-lg py-1 transition hover:opacity-85 ${focus}`}
                        >
                          <time
                            dateTime={dose.scheduled_datetime}
                            className="w-12 shrink-0 text-sm font-semibold tabular-nums text-text-main"
                          >
                            {new Date(
                              dose.scheduled_datetime
                            ).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </time>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-text-main">
                              {medName}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-text-muted tabular-nums">
                              {formatDosage(dose.dosage_instruction)}
                            </p>
                          </div>
                        </Link>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.style}`}
                          >
                            {status.label}
                          </span>

                          {!isConfirmed ? (
                            <button
                              type="button"
                              disabled={confirmingId === dose.id}
                              onClick={() =>
                                void handleQuickConfirm(dose.treatment, dose.id)
                              }
                              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-vitaly-border bg-vitaly-light px-3 py-1.5 text-xs font-semibold text-vitaly-dark transition hover:border-vitaly-primary hover:bg-vitaly-primary hover:text-white disabled:opacity-60 ${focus}`}
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {confirmingId === dose.id
                                ? 'Salvando…'
                                : 'Confirmar dose'}
                            </button>
                          ) : (
                            <Link
                              to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                                id: dose.treatment,
                              })}
                              aria-label={`Ver detalhes de ${medName}`}
                              className={`flex h-9 w-9 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface-bg hover:text-text-main ${focus}`}
                            >
                              <ChevronRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {schedules.length > 6 && (
                  <p className="border-t border-border-subtle px-6 py-3 text-xs text-text-muted tabular-nums">
                    Exibindo 6 de {schedules.length} doses. Veja a agenda
                    completa em tratamentos.
                  </p>
                )}
              </>
            )}
          </section>

          {/* Acesso rápido ao prontuário */}
          <section aria-labelledby="quick-access-title">
            <h2
              id="quick-access-title"
              className="mb-3 text-sm font-semibold tracking-tight text-text-main"
            >
              Acesso rápido ao prontuário
            </h2>
            <div
              className={`${panel} grid divide-y divide-border-subtle overflow-hidden sm:grid-cols-3 sm:divide-x sm:divide-y-0`}
            >
              <QuickLink
                label="Meu prontuário"
                description="Alergias, exames e vacinas"
                to={ROUTE_PATHS.PRONTUARIOS}
              />
              <QuickLink
                label="Linha do tempo"
                description="Histórico de doses tomadas"
                to={ROUTE_PATHS.TIMELINE}
              />
              <QuickLink
                label="QR Code médico"
                description="Cartão de leitura rápida"
                to={ROUTE_PATHS.EMERGENCY_QRCODE}
              />
            </div>
          </section>
        </div>

        {/* Coluna Direita Fixa (340px no desktop): Emergência e Família */}
        <aside className="space-y-6" aria-label="Emergência e família">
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
              <p className="mt-1 text-xs leading-relaxed text-text-muted">
                Acione socorro imediato ou revise os dados críticos visíveis no QR Code.
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                to={ROUTE_PATHS.EMERGENCY_SOS}
                className={`btn-sos-solid flex min-h-11 items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${focus}`}
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Acionar SOS Emergência
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-bg/50 px-4 py-2.5 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-vitaly-light ${focus}`}
              >
                <span>Revisar perfil crítico</span>
                <ChevronRight className="h-4 w-4 text-text-muted" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Card 2: Quem você cuida */}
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

            {dependents.length ? (
              <ul className="divide-y divide-border-subtle">
                {dependents.map((profile) => (
                  <li key={profile.id}>
                    <Link
                      to={generatePath(ROUTE_PATHS.DEPENDENT_DETAIL, {
                        id: profile.id,
                      })}
                      className={`flex items-center gap-3 rounded-lg py-3 transition hover:bg-surface-bg ${focus}`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-vitaly-light text-xs font-bold text-vitaly-primary"
                      >
                        {profile.full_name
                          .trim()
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((name) => name[0])
                          .join('')
                          .toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold capitalize text-text-main">
                          {formatDisplayName(profile.full_name)}
                        </span>
                        <span className="text-xs text-text-muted">
                          {PROFILE_LABEL[profile.profile_type]}
                        </span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-text-muted"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs leading-relaxed text-text-muted sm:text-sm">
                Adicione crianças, idosos ou familiares para acompanhar prontuários e medicamentos individualmente.
              </p>
            )}
            <Link
              to={ROUTE_PATHS.DEPENDENTS}
              className={`mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-subtle px-3 py-2.5 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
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

function QuickLink({
  label,
  description,
  to,
}: {
  label: string;
  description: string;
  to: string;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center justify-between gap-3 p-4 transition hover:bg-surface-bg/70 sm:p-5 ${focus}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-text-main">
          {label}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-text-muted">
          {description}
        </span>
      </span>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-text-muted"
        aria-hidden="true"
      />
    </Link>
  );
}
