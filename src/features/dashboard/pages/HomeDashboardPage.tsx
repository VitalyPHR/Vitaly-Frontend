import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  FileText,
  History,
  Pill,
  Plus,
  QrCode,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Link, generatePath } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { useTreatments } from '@/hooks/useTreatments';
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
  TOMADO: { label: 'Tomada', style: 'badge-success' },
  PENDENTE: { label: 'Pendente', style: 'dose-pending' },
  ATRASADO: { label: 'Atrasada', style: 'dose-late' },
  FALHADO: { label: 'Não tomada', style: 'dose-missed' },
};

const panel =
  'clinical-panel rounded-2xl border border-border-subtle bg-surface-card';
const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';

export function HomeDashboardPage() {
  const { user } = useAuth();
  const { activeProfile, availableProfiles } = useProfile();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const treatments = useTreatments(activeProfile?.id, { status: 'ATIVO' });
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
  const firstName =
    activeProfile?.full_name?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0];
  const greeting =
    now.getHours() < 12
      ? 'Bom dia'
      : now.getHours() < 18
        ? 'Boa tarde'
        : 'Boa noite';
  const dosesReady = !!activeProfile && doses.isSuccess;
  const nextDose = schedules.find(
    (dose) => dose.status === 'ATRASADO' || dose.status === 'PENDENTE'
  );

  return (
    <div className="space-y-6 pb-4 text-text-main sm:space-y-8">
      <section
        aria-label="Painel principal do dia"
        className="relative overflow-hidden rounded-3xl bg-vitaly-dark p-6 text-white shadow-md sm:p-8"
      >
        <div className="relative z-10 grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] lg:gap-8">
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-white/85">
                {activeProfile && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-white">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {PROFILE_LABEL[activeProfile.profile_type] ??
                      activeProfile.profile_type}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/15 px-3 py-1 tabular-nums">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  <time dateTime={today}>
                    {now.toLocaleDateString('pt-BR', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </time>
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {greeting}
                {firstName ? `, ${firstName}.` : '.'}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                {lateCount > 0
                  ? `Atenção: há ${lateCount} dose(s) em atraso aguardando registro hoje.`
                  : pending > 0
                    ? `Você tem ${pending} dose(s) programada(s) para o restante de hoje.`
                    : schedules.length > 0
                      ? 'Todas as doses programadas para hoje foram confirmadas.'
                      : 'Acompanhe seus tratamentos ativos, agenda diária e prontidão clínica.'}
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-black/20 p-4 sm:p-5">
              {nextDose ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <time
                      dateTime={nextDose.scheduled_datetime}
                      className="rounded-xl bg-white px-3.5 py-2 text-xl font-extrabold tracking-tight text-vitaly-dark tabular-nums sm:text-2xl"
                    >
                      {new Date(nextDose.scheduled_datetime).toLocaleTimeString(
                        'pt-BR',
                        {
                          hour: '2-digit',
                          minute: '2-digit',
                        }
                      )}
                    </time>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-white/75">
                        {nextDose.status === 'ATRASADO'
                          ? 'Dose em atraso · Prioridade'
                          : 'Próxima dose de hoje'}
                      </span>
                      <p className="truncate text-base font-bold text-white sm:text-lg">
                        {nextDose.medication_name ||
                          nextDose.custom_medication_name ||
                          'Medicamento'}
                      </p>
                      <p className="truncate text-xs text-white/75">
                        {nextDose.dosage_instruction}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                      id: nextDose.treatment,
                    })}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-vitaly-dark transition hover:bg-vitaly-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Ver dose
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                      <CircleCheck className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-base font-bold text-white">
                        {schedules.length > 0
                          ? 'Rotina de hoje em dia'
                          : 'Nenhuma dose pendente no momento'}
                      </p>
                      <p className="text-xs text-white/75">
                        {schedules.length > 0
                          ? `${taken} de ${schedules.length} doses registradas com sucesso.`
                          : 'Cadastre ou consulte seus medicamentos em andamento.'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={ROUTE_PATHS.TREATMENT_NEW}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-vitaly-dark transition hover:bg-vitaly-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Novo tratamento
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm sm:p-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-white/75">
                    Adesão de hoje
                  </span>
                  <p className="mt-1 text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
                    {dosesReady ? `${progress}%` : '—'}
                  </p>
                </div>
                <span className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white tabular-nums">
                  {dosesReady ? `${taken}/${schedules.length} doses` : '—'}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Progresso das doses de hoje"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/25"
              >
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
              <div>
                <dt className="text-xs text-white/75">Ativos</dt>
                <dd className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                  {activeProfile && treatments.isSuccess
                    ? treatments.data.length
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/75">Confirmadas</dt>
                <dd className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                  {dosesReady ? taken : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/75">Pendentes</dt>
                <dd className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                  {dosesReady ? pending : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="routine-title" className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vitaly-light text-vitaly-primary">
                  <Pill className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="routine-title" className="text-base font-semibold sm:text-lg">
                    Agenda de medicamentos de hoje
                  </h2>
                  <p className="mt-0.5 text-xs text-text-muted">
                    Horários e registros de {activeProfile?.full_name ?? 'seu perfil'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={ROUTE_PATHS.TREATMENT_NEW}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-vitaly-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-vitaly-dark ${focus}`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Novo tratamento
                </Link>
                <Link
                  to={ROUTE_PATHS.TREATMENTS}
                  className={`inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
                >
                  Ver todos{' '}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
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
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <span className="mb-3 rounded-2xl bg-vitaly-light p-3.5 text-vitaly-primary">
                  <CalendarDays className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold">
                  Nenhuma dose agendada para hoje
                </h3>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-text-muted">
                  Consulte seus tratamentos ativos para acompanhar os horários ou
                  cadastrar um novo medicamento.
                </p>
                <Link
                  to={ROUTE_PATHS.TREATMENTS}
                  className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle px-4 py-2.5 text-sm font-semibold transition hover:bg-vitaly-light ${focus}`}
                >
                  Acessar tratamentos
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-border-subtle px-5 sm:px-6">
                  {schedules.slice(0, 6).map((dose) => {
                    const status = DOSE_STATUS[dose.status];
                    return (
                      <li key={dose.id}>
                        <Link
                          to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
                            id: dose.treatment,
                          })}
                          className={`flex items-center gap-3 rounded-lg py-4 transition hover:bg-surface-bg/70 sm:gap-4 ${focus}`}
                        >
                          <time
                            dateTime={dose.scheduled_datetime}
                            className="w-14 shrink-0 text-base font-semibold tabular-nums text-text-main"
                          >
                            {new Date(
                              dose.scheduled_datetime
                            ).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </time>
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                              dose.status === 'TOMADO'
                                ? 'bg-vitaly-light text-vitaly-primary'
                                : 'bg-surface-elevated text-text-muted'
                            }`}
                          >
                            {dose.status === 'TOMADO' ? (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Pill className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-semibold text-text-main">
                              {dose.medication_name ||
                                dose.custom_medication_name ||
                                'Medicamento'}
                            </p>
                            <p className="mt-0.5 break-words text-xs text-text-muted">
                              {dose.dosage_instruction}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${status.style}`}
                          >
                            {status.label}
                          </span>
                          <ChevronRight
                            className="hidden h-4 w-4 shrink-0 text-text-muted sm:block"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {schedules.length > 6 && (
                  <p className="px-6 pb-4 text-xs text-text-muted tabular-nums">
                    Exibindo 6 de {schedules.length} doses. Veja a agenda
                    completa em tratamentos.
                  </p>
                )}
                <div className="rounded-b-2xl border-t border-border-subtle bg-surface-bg/60 p-5 sm:px-6">
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-text-muted">Progresso de hoje</span>
                    <span className="font-semibold tabular-nums">
                      {taken} de {schedules.length} doses confirmadas ({progress}%)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Doses confirmadas hoje"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-2 overflow-hidden rounded-full bg-border-subtle"
                  >
                    <div
                      className="h-full rounded-full bg-vitaly-primary transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </section>

          <section aria-labelledby="quick-access-title">
            <h2 id="quick-access-title" className="mb-3 text-base font-semibold">
              Acesso rápido ao prontuário
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <QuickLink
                icon={FileText}
                label="Meu prontuário"
                description="Alergias, exames e vacinas"
                to={ROUTE_PATHS.PRONTUARIOS}
              />
              <QuickLink
                icon={History}
                label="Linha do tempo"
                description="Histórico de doses tomadas"
                to={ROUTE_PATHS.TIMELINE}
              />
              <QuickLink
                icon={QrCode}
                label="QR Code médico"
                description="Cartão de leitura rápida"
                to={ROUTE_PATHS.EMERGENCY_QRCODE}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-6" aria-label="Emergência e família">
          <div className="rounded-2xl border border-[var(--color-critical)]/30 bg-[var(--color-critical-bg)] p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-text-main">
                  Prontidão e emergência
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  Acione socorro imediato ou revise os dados críticos visíveis no QR Code.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                to={ROUTE_PATHS.EMERGENCY_SOS}
                className={`flex min-h-12 items-center justify-between gap-3 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 ${focus}`}
              >
                <span className="flex items-center gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Acionar SOS Emergência
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 text-xs font-semibold text-text-main transition hover:border-vitaly-border ${focus}`}
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-vitaly-primary" aria-hidden="true" />
                  Revisar perfil crítico
                </span>
                <ChevronRight className="h-4 w-4 text-text-muted" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <section
            aria-labelledby="family-title"
            className={`${panel} p-5`}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Users
                  className="h-5 w-5 text-vitaly-primary"
                  aria-hidden="true"
                />
                <h2 id="family-title" className="text-base font-semibold">
                  Quem você cuida
                </h2>
              </div>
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
                        <span className="block truncate text-sm font-semibold">
                          {profile.full_name}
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
              <p className="text-sm leading-relaxed text-text-muted">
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
      className={`${panel} flex items-center gap-3 p-4 transition hover:border-vitaly-border ${focus}`}
    >
      <span className="rounded-xl bg-vitaly-light p-2.5 text-vitaly-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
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
