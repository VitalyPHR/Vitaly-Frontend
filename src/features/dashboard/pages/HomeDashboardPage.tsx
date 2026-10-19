import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  FileText,
  HeartPulse,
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
  TOMADO: { label: 'Tomada', style: 'bg-vitaly-light text-vitaly-primary' },
  PENDENTE: { label: 'Pendente', style: 'bg-surface-bg text-text-muted' },
  ATRASADO: { label: 'Atrasada', style: 'bg-amber-500/10 text-text-main' },
  FALHADO: { label: 'Não tomada', style: 'bg-red-500/10 text-sos' },
};
const panel =
  'rounded-2xl border border-border-subtle bg-surface-card shadow-sm';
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

  return (
    <div className="space-y-6 pb-4 text-text-main sm:space-y-8">
      <header className="flex flex-col justify-between gap-5 border-b border-border-subtle pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-vitaly-primary">
            Visão geral do cuidado
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting}
            {firstName ? `, ${firstName}` : ''}.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            Sua rotina de saúde, organizada em um só lugar.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-text-muted">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-card">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs capitalize">
              {now.toLocaleDateString('pt-BR', { weekday: 'long' })}
            </p>
            <time dateTime={today} className="font-semibold text-text-main">
              {now.toLocaleDateString('pt-BR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>
        </div>
      </header>

      <section
        aria-label="Perfil em acompanhamento"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-vitaly-border bg-vitaly-light px-4 py-3"
      >
        <div className="flex min-w-0 items-center gap-3">
          <ShieldCheck
            className="h-5 w-5 shrink-0 text-vitaly-primary"
            aria-hidden="true"
          />
          <p className="min-w-0 text-sm">
            <span className="text-text-muted">Perfil em acompanhamento: </span>
            <span className="font-semibold">
              {activeProfile?.full_name ?? 'Carregando perfil…'}
            </span>
          </p>
        </div>
        {activeProfile && (
          <span className="rounded-md bg-surface-card px-2.5 py-1 text-xs font-medium text-vitaly-primary">
            {PROFILE_LABEL[activeProfile.profile_type]}
          </span>
        )}
      </section>

      <section
        aria-label="Resumo da rotina"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <SummaryCard
          icon={Pill}
          label="Tratamentos ativos"
          value={
            activeProfile && treatments.isSuccess
              ? String(treatments.data.length)
              : '—'
          }
          description={
            treatments.isError
              ? 'Não foi possível carregar'
              : 'Acompanhar tratamentos'
          }
        />
        <SummaryCard
          icon={CalendarDays}
          label="Doses de hoje"
          value={dosesReady ? String(schedules.length) : '—'}
          description={
            doses.isError
              ? 'Não foi possível carregar'
              : 'Programadas para este perfil'
          }
        />
        <SummaryCard
          icon={CircleCheck}
          label="Doses tomadas"
          value={dosesReady ? String(taken) : '—'}
          description="Registros confirmados hoje"
        />
        <SummaryCard
          icon={Clock3}
          label="Doses pendentes"
          value={dosesReady ? String(pending) : '—'}
          description="Inclui doses em atraso"
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="routine-title" className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-vitaly-light text-vitaly-primary">
                  <Pill className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="routine-title" className="font-semibold">
                    Agenda de medicamentos
                  </h2>
                  <p className="mt-0.5 text-xs text-text-muted">
                    Horários e registros de hoje
                  </p>
                </div>
              </div>
              <Link
                to={ROUTE_PATHS.TREATMENTS}
                className={`flex items-center gap-1 text-sm font-semibold text-vitaly-primary hover:underline ${focus}`}
              >
                Ver tratamentos{' '}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {!activeProfile || doses.isPending ? (
              <div role="status" className="space-y-4 p-6">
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
                <span className="mb-4 rounded-2xl bg-vitaly-light p-4 text-vitaly-primary">
                  <CalendarDays className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="font-semibold">
                  Nenhuma dose agendada para hoje
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
                  Consulte seus tratamentos para acompanhar os horários ou
                  cadastrar um novo medicamento.
                </p>
                <Link
                  to={ROUTE_PATHS.TREATMENTS}
                  className={`mt-5 rounded-xl border border-border-subtle px-4 py-3 text-sm font-semibold transition hover:bg-vitaly-light ${focus}`}
                >
                  Acessar tratamentos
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
                          className={`flex flex-wrap items-center gap-3 rounded-lg py-4 transition hover:bg-surface-bg sm:gap-4 ${focus}`}
                        >
                          <time
                            dateTime={dose.scheduled_datetime}
                            className="w-14 shrink-0 text-base font-semibold tabular-nums"
                          >
                            {new Date(
                              dose.scheduled_datetime
                            ).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </time>
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${dose.status === 'TOMADO' ? 'bg-vitaly-light text-vitaly-primary' : 'bg-surface-bg text-text-muted'}`}
                          >
                            {dose.status === 'TOMADO' ? (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Pill className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-semibold">
                              {dose.medication_name ||
                                dose.custom_medication_name ||
                                'Medicamento'}
                            </p>
                            <p className="mt-1 break-words text-xs text-text-muted">
                              {dose.dosage_instruction}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.style}`}
                          >
                            {status.label}
                          </span>
                          <ChevronRight
                            className="hidden h-4 w-4 text-text-muted sm:block"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {schedules.length > 6 && (
                  <p className="px-6 pb-4 text-xs text-text-muted">
                    Exibindo 6 de {schedules.length} doses. Veja a agenda
                    completa em tratamentos.
                  </p>
                )}
                <div className="rounded-b-2xl border-t border-border-subtle bg-surface-bg/60 p-5 sm:px-6">
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="text-text-muted">Doses confirmadas</span>
                    <span className="font-semibold">
                      {taken} de {schedules.length}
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
                      className="h-full rounded-full bg-vitaly-primary"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </section>
          <section aria-labelledby="quick-access-title">
            <h2 id="quick-access-title" className="mb-4 font-semibold">
              Acesso rápido
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <QuickLink
                icon={FileText}
                label="Meu prontuário"
                description="Consulte suas informações de saúde"
                to={ROUTE_PATHS.PRONTUARIOS}
              />
              <QuickLink
                icon={CalendarDays}
                label="Agendar consulta"
                description="Organize seu próximo atendimento"
                to={ROUTE_PATHS.AGENDAR_CONSULTA}
              />
              <QuickLink
                icon={QrCode}
                label="QR Code médico"
                description="Acesse seu cartão de emergência"
                to={ROUTE_PATHS.EMERGENCY_QRCODE}
              />
              <QuickLink
                icon={ShieldCheck}
                label="Perfil crítico"
                description="Informações essenciais para atendimento"
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
              />
            </div>
          </section>
        </div>
        <div className="space-y-6">
          <Link
            to={ROUTE_PATHS.EMERGENCY_SOS}
            className={`flex min-h-14 items-center gap-3 rounded-xl border border-sos/25 bg-sos/5 px-5 py-4 text-sm font-semibold text-sos transition hover:bg-sos/10 ${focus}`}
          >
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            SOS Emergência
            <ArrowRight className="ml-auto h-4 w-4" aria-hidden="true" />
          </Link>
          <section
            className="relative overflow-hidden rounded-2xl bg-vitaly-dark p-6 text-white"
            aria-labelledby="care-title"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-[24px] border-white/5"
            />
            <HeartPulse
              className="mb-6 h-7 w-7 text-teal-200"
              aria-hidden="true"
            />
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-200">
              Sua rotina de cuidado
            </p>
            <h2 id="care-title" className="text-xl font-semibold leading-snug">
              Mais organização.
              <br />
              Mais tranquilidade.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-teal-100">
              Mantenha seus tratamentos atualizados e encontre as informações de
              que precisa em poucos passos.
            </p>
            <Link
              to={ROUTE_PATHS.TREATMENT_NEW}
              className={`relative mt-6 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-vitaly-dark transition hover:bg-teal-50 ${focus}`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo tratamento
            </Link>
          </section>
          <section
            aria-labelledby="family-title"
            className={`${panel} p-5 sm:p-6`}
          >
            <div className="mb-4 flex items-center gap-2">
              <Users
                className="h-5 w-5 text-vitaly-primary"
                aria-hidden="true"
              />
              <h2 id="family-title" className="font-semibold">
                Quem você cuida
              </h2>
            </div>
            {dependents.length ? (
              <ul className="space-y-3">
                {dependents.map((profile) => (
                  <li key={profile.id}>
                    <Link
                      to={generatePath(ROUTE_PATHS.DEPENDENT_DETAIL, {
                        id: profile.id,
                      })}
                      className={`flex items-center gap-3 rounded-xl py-2 transition hover:bg-surface-bg ${focus}`}
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-vitaly-light text-sm font-semibold text-vitaly-primary"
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
                Reúna os perfis da sua família e acompanhe cada cuidado em um só
                lugar.
              </p>
            )}
            <Link
              to={ROUTE_PATHS.DEPENDENTS}
              className={`mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-subtle px-3 py-2 text-sm font-semibold text-vitaly-primary transition hover:bg-vitaly-light ${focus}`}
            >
              Gerenciar dependentes{' '}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

interface SummaryCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  description: string;
}
function SummaryCard({
  icon: Icon,
  label,
  value,
  description,
}: SummaryCardProps) {
  return (
    <Link
      to={ROUTE_PATHS.TREATMENTS}
      className={`${panel} group p-5 transition hover:border-vitaly-border ${focus}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-text-muted">{label}</span>
        <Icon
          className="h-5 w-5 shrink-0 text-vitaly-primary"
          aria-hidden="true"
        />
      </div>
      <p className="my-3 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="flex items-center justify-between gap-2 text-xs text-text-muted">
        {description}
        <ArrowRight
          className="h-3.5 w-3.5 shrink-0 transition group-hover:text-vitaly-primary"
          aria-hidden="true"
        />
      </p>
    </Link>
  );
}
function QuickLink({
  icon: Icon,
  label,
  description,
  to,
}: Omit<SummaryCardProps, 'value'> & { to: string }) {
  return (
    <Link
      to={to}
      className={`${panel} flex items-center gap-3 p-4 transition hover:border-vitaly-border ${focus}`}
    >
      <span className="rounded-xl bg-vitaly-light p-3 text-vitaly-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="mt-1 block text-xs leading-relaxed text-text-muted">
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
