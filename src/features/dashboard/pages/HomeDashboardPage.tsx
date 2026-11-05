import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clock3,
  Droplets,
  FileText,
  FolderOpen,
  Heart,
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
import { useTreatments, useConfirmDose } from '@/hooks/useTreatments';
import { useTreatmentSchedules } from '@/hooks/useTreatmentSchedules';
import { useEmergencyProfile } from '@/hooks/useEmergency';
import { useProfileInteractions } from '@/hooks/useProfileInteractions';
import { ROUTE_PATHS } from '@/routes/routePaths';
import type { TreatmentSchedule, TreatmentScheduleStatus } from '@/types';

const PROFILE_LABEL: Record<string, string> = {
  TITULAR: 'Paciente Titular',
  DEPENDENTE_CRIANCA: 'Dependente · Criança',
  DEPENDENTE_IDOSO: 'Dependente · Idoso',
};

const DOSE_STATUS: Record<
  TreatmentScheduleStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  TOMADO: {
    label: 'Confirmada',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
  PENDENTE: {
    label: 'No horário',
    badgeClass:
      'bg-[var(--color-surface-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border-subtle)]',
    dotClass: 'bg-teal-600',
  },
  ATRASADO: {
    label: 'Em atraso',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-600',
  },
  FALHADO: {
    label: 'Não tomada',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
  },
};

const cardClass =
  'rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-2xs';

export function HomeDashboardPage() {
  const { user } = useAuth();
  const { activeProfile, availableProfiles, setActiveProfile } = useProfile();
  const [now, setNow] = useState(() => new Date());
  const [completedOpen, setCompletedOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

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
  const emergency = useEmergencyProfile(activeProfile?.id);
  const { interactions } = useProfileInteractions(activeProfile?.id);
  const confirmMutation = useConfirmDose(activeProfile?.id ?? '');

  const schedules = doses.data ?? [];
  const takenList = schedules.filter((dose) => dose.status === 'TOMADO');
  const actionableList = schedules.filter((dose) => dose.status !== 'TOMADO');
  const lateCount = schedules.filter(
    (dose) => dose.status === 'ATRASADO' || (dose.status === 'PENDENTE' && dose.is_late),
  ).length;
  const pendingCount = schedules.filter(
    (dose) => dose.status === 'PENDENTE' || dose.status === 'ATRASADO',
  ).length;

  const progress = schedules.length
    ? Math.round((takenList.length / schedules.length) * 100)
    : 0;

  const criticalInteractions = interactions.filter(
    (i) => i.severity === 'GRAVE' || i.severity === 'MODERADA',
  );

  const dependents = availableProfiles.filter(
    (profile) => profile.profile_type !== 'TITULAR',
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

  const handleQuickConfirm = async (dose: TreatmentSchedule) => {
    if (!activeProfile) return;
    setConfirmingId(dose.id);
    try {
      await confirmMutation.mutateAsync({
        treatmentId: dose.treatment,
        scheduleId: dose.id,
      });
    } catch {
      // Caso ocorra erro, o usuário pode abrir os detalhes do tratamento
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-6 text-[var(--color-text-main)]">
      {/* 1. CABEÇALHO CLÍNICO COMPACTO COM ADESÃO DIÁRIA */}
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-vitaly-primary)]">
              Visão Geral do Dia
            </span>
            {activeProfile && (
              <>
                <span className="text-slate-300">•</span>
                <span className="rounded-md bg-[var(--color-vitaly-light)] px-2 py-0.5 text-xs font-medium text-[var(--color-vitaly-primary)]">
                  {activeProfile.full_name} (
                  {PROFILE_LABEL[activeProfile.profile_type] ??
                    activeProfile.profile_type}
                  )
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {now.toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {/* Barra de Adesão + Ação Primária */}
        <div className="flex flex-wrap items-center gap-3">
          {dosesReady && schedules.length > 0 && (
            <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-3.5 py-2">
              <div className="min-w-[120px]">
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--color-text-muted)]">
                    Adesão hoje
                  </span>
                  <span className="font-bold tabular-nums text-[var(--color-text-main)]">
                    {takenList.length}/{schedules.length} ({progress}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Progresso de doses tomadas hoje"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-subtle)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--color-vitaly-primary)] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          <Link
            to={ROUTE_PATHS.TREATMENT_NEW}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-[var(--color-vitaly-dark)]"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Novo medicamento
          </Link>
        </div>
      </header>

      {/* 2. BANNER DE ALERTA CRÍTICO (Exibido apenas se houver atraso ou interação grave) */}
      {(lateCount > 0 || criticalInteractions.length > 0) && (
        <section
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-amber-900"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <AlertTriangle className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold">
                Atenção necessária na rotina de hoje
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                {lateCount > 0 &&
                  `${lateCount} ${lateCount === 1 ? 'dose está em atraso' : 'doses estão em atraso'}. `}
                {criticalInteractions.length > 0 &&
                  `${criticalInteractions.length} ${criticalInteractions.length === 1 ? 'interação medicamentosa requer' : 'interações medicamentosas requerem'} revisão.`}
              </p>
            </div>
          </div>
          <Link
            to={ROUTE_PATHS.TREATMENTS}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-2xs transition hover:bg-amber-100/60"
          >
            Revisar medicamentos
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </section>
      )}

      {/* 3. FAIXA DE INDICADORES RÁPIDOS (Minimalista e Escaneável) */}
      <section
        aria-label="Resumo numérico da rotina"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <KpiPill
          icon={Pill}
          label="Medicamentos ativos"
          value={
            activeProfile && treatments.isSuccess
              ? String(treatments.data.length)
              : '—'
          }
          to={ROUTE_PATHS.TREATMENTS}
        />
        <KpiPill
          icon={Clock3}
          label="Pendentes hoje"
          value={dosesReady ? String(pendingCount) : '—'}
          tone={lateCount > 0 ? 'warning' : 'default'}
          subtitle={lateCount > 0 ? `${lateCount} em atraso` : 'Programadas'}
          to={ROUTE_PATHS.TREATMENTS}
        />
        <KpiPill
          icon={CircleCheck}
          label="Confirmadas hoje"
          value={dosesReady ? String(takenList.length) : '—'}
          tone="success"
          subtitle={
            dosesReady && schedules.length > 0
              ? `de ${schedules.length} previstas`
              : undefined
          }
          to={ROUTE_PATHS.TIMELINE}
        />
        <KpiPill
          icon={FileText}
          label="Prontuário digital"
          value="Acessar"
          subtitle="Exames, vacinas e laudos"
          to={ROUTE_PATHS.PRONTUARIOS}
        />
      </section>

      {/* 4. GRID PRINCIPAL (Coluna de Horários 68% + Coluna Contextual 32%) */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* COLUNA ESQUERDA: AGENDA DO DIA + ACESSO RÁPIDO */}
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="routine-title" className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
                  <CalendarDays className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <h2 id="routine-title" className="text-base font-semibold">
                    Próximos horários de hoje
                  </h2>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Confirme as doses diretamente ou consulte a posologia
                  </p>
                </div>
              </div>
              <Link
                to={ROUTE_PATHS.TIMELINE}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
              >
                Histórico completo
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>

            {!activeProfile || doses.isPending ? (
              <div role="status" className="space-y-3 p-5">
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    aria-hidden
                    className="h-16 rounded-xl bg-[var(--color-surface-subtle)] motion-safe:animate-pulse"
                  />
                ))}
              </div>
            ) : doses.isError ? (
              <div role="alert" className="p-6 text-center">
                <p className="text-sm text-[var(--color-text-muted)]">
                  Não foi possível carregar os horários de hoje.
                </p>
                <button
                  type="button"
                  onClick={() => void doses.refetch()}
                  className="mt-3 min-h-11 rounded-xl border border-[var(--color-border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:bg-[var(--color-vitaly-light)]"
                >
                  Tentar novamente
                </button>
              </div>
            ) : schedules.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <span className="mb-3 rounded-2xl bg-[var(--color-vitaly-light)] p-3.5 text-[var(--color-vitaly-primary)]">
                  <Pill className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="text-sm font-semibold">
                  Nenhuma dose programada para hoje
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--color-text-muted)]">
                  Cadastre seus medicamentos de uso contínuo ou temporário para
                  receber lembretes de horário.
                </p>
                <Link
                  to={ROUTE_PATHS.TREATMENT_NEW}
                  className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-vitaly-dark)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  Cadastrar medicamento
                </Link>
              </div>
            ) : (
              <div>
                {/* Lista de Doses Pendentes / Atrasadas (Foco Primário) */}
                {actionableList.length === 0 ? (
                  <div className="flex items-center gap-3 px-5 py-6 text-sm text-emerald-800 bg-emerald-50/40">
                    <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-semibold">
                        Todas as doses de hoje foram concluídas!
                      </p>
                      <p className="text-xs text-emerald-700">
                        Você confirmou {takenList.length}{' '}
                        {takenList.length === 1 ? 'dose' : 'doses'} programadas
                        para hoje.
                      </p>
                    </div>
                  </div>
                ) : (
                  <ul className="divide-y divide-[var(--color-border-subtle)] px-5">
                    {actionableList.map((dose) => (
                      <DoseRow
                        key={dose.id}
                        dose={dose}
                        isConfirming={confirmingId === dose.id}
                        onConfirm={() => void handleQuickConfirm(dose)}
                      />
                    ))}
                  </ul>
                )}

                {/* Divulgação Progressiva: Accordion de Doses Concluídas */}
                {takenList.length > 0 && (
                  <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/60">
                    <button
                      type="button"
                      onClick={() => setCompletedOpen((v) => !v)}
                      aria-expanded={completedOpen}
                      className="flex min-h-11 w-full items-center justify-between px-5 py-2.5 text-left text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-subtle)]"
                    >
                      <span className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Doses já tomadas hoje ({takenList.length})
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[var(--color-text-muted)] transition-transform ${
                          completedOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {completedOpen && (
                      <ul className="divide-y divide-[var(--color-border-subtle)] border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-5">
                        {takenList.map((dose) => (
                          <DoseRow
                            key={dose.id}
                            dose={dose}
                            isConfirming={false}
                          />
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Navegação Rápida por Pilares */}
          <section aria-labelledby="quick-access-title">
            <h2
              id="quick-access-title"
              className="mb-3 text-sm font-semibold text-[var(--color-text-secondary)]"
            >
              Acesso rápido às áreas clínicas
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <QuickLink
                icon={FileText}
                label="Prontuário Digital"
                description="Exames laboratoriais, vacinas e histórico clínico"
                to={ROUTE_PATHS.PRONTUARIOS}
              />
              <QuickLink
                icon={FolderOpen}
                label="Receitas e Documentos"
                description="Arquivos PDF, laudos e receitas digitalizadas"
                to={ROUTE_PATHS.DOCUMENTS}
              />
              <QuickLink
                icon={QrCode}
                label="QR Code de Emergência"
                description="Cartão rápido para pronto-atendimento"
                to={ROUTE_PATHS.EMERGENCY_QRCODE}
              />
              <QuickLink
                icon={Heart}
                label="Compartilhamento e Cuidadores"
                description="Permissões de acesso para familiares e médicos"
                to={ROUTE_PATHS.CAREGIVER_DASHBOARD}
              />
            </div>
          </section>
        </div>

        {/* COLUNA DIREITA: FICHA DE EMERGÊNCIA + FAMÍLIA */}
        <div className="space-y-5">
          {/* Card 1: Resumo do Perfil de Emergência */}
          <section
            aria-labelledby="emergency-card-title"
            className={`${cardClass} overflow-hidden`}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 text-[var(--color-vitaly-primary)]"
                  aria-hidden
                />
                <h2
                  id="emergency-card-title"
                  className="text-sm font-semibold"
                >
                  Ficha de Emergência
                </h2>
              </div>
              <Link
                to={ROUTE_PATHS.EMERGENCY_PROFILE}
                className="text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
              >
                Editar
              </Link>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between rounded-xl bg-[var(--color-surface-bg)] px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                  <Droplets className="h-4 w-4 text-red-600" aria-hidden />
                  Tipo sanguíneo
                </span>
                <span className="text-sm font-bold text-[var(--color-text-main)]">
                  {emergency.data?.blood_type &&
                  emergency.data.blood_type !== 'DESCONHECIDO'
                    ? emergency.data.blood_type
                    : 'Não informado'}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--color-border-subtle)] p-3.5">
                <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
                  Alergias registradas
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {emergency.data?.allergies_list?.trim() ||
                    'Nenhuma alergia informada até o momento.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to={ROUTE_PATHS.EMERGENCY_QRCODE}
                  className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]"
                >
                  <QrCode className="h-3.5 w-3.5 text-[var(--color-vitaly-primary)]" />
                  QR Code
                </Link>
                <Link
                  to={ROUTE_PATHS.EMERGENCY_SOS}
                  className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  SOS Rápido
                </Link>
              </div>
            </div>
          </section>

          {/* Card 2: Quem Você Cuida (Troca rápida de perfil / Dependentes) */}
          <section
            aria-labelledby="family-title"
            className={`${cardClass} p-5`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users
                  className="h-4 w-4 text-[var(--color-vitaly-primary)]"
                  aria-hidden
                />
                <h2 id="family-title" className="text-sm font-semibold">
                  Pacientes e Dependentes
                </h2>
              </div>
              <span className="rounded-full bg-[var(--color-surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                {availableProfiles.length}
              </span>
            </div>

            {dependents.length > 0 ? (
              <ul className="space-y-1.5">
                {dependents.map((profile) => {
                  const isSelected = profile.id === activeProfile?.id;
                  return (
                    <li
                      key={profile.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-transparent p-2 transition hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-bg)]"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveProfile(profile)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          aria-hidden
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isSelected
                              ? 'bg-[var(--color-vitaly-primary)] text-white'
                              : 'bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]'
                          }`}
                        >
                          {profile.full_name
                            .trim()
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-[var(--color-text-main)]">
                            {profile.full_name}
                          </span>
                          <span className="block text-xs text-[var(--color-text-muted)]">
                            {PROFILE_LABEL[profile.profile_type]}
                          </span>
                        </span>
                      </button>
                      <Link
                        to={generatePath(ROUTE_PATHS.DEPENDENT_DETAIL, {
                          id: profile.id,
                        })}
                        aria-label={`Abrir ficha de ${profile.full_name}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-card)] hover:text-[var(--color-vitaly-primary)]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                Cadastre filhos, idosos ou familiares para acompanhar seus
                medicamentos e prontuários em um só lugar.
              </p>
            )}

            <Link
              to={ROUTE_PATHS.DEPENDENTS}
              className="mt-4 flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--color-vitaly-primary)] transition hover:bg-[var(--color-vitaly-light)]"
            >
              Gerenciar dependentes
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function DoseRow({
  dose,
  isConfirming,
  onConfirm,
}: {
  dose: TreatmentSchedule;
  isConfirming: boolean;
  onConfirm?: () => void;
}) {
  const status = DOSE_STATUS[dose.status];
  const canConfirmNow =
    (dose.status === 'PENDENTE' || dose.status === 'ATRASADO') &&
    dose.can_confirm !== false &&
    !!onConfirm;

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3.5">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <time
          dateTime={dose.scheduled_datetime}
          className="w-13 shrink-0 text-base font-bold tabular-nums text-[var(--color-text-main)]"
        >
          {new Date(dose.scheduled_datetime).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>

        <div className="min-w-0 flex-1">
          <Link
            to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
              id: dose.treatment,
            })}
            className="block truncate text-sm font-semibold text-[var(--color-text-main)] hover:text-[var(--color-vitaly-primary)] hover:underline"
          >
            {dose.medication_name ||
              dose.custom_medication_name ||
              'Medicamento'}
          </Link>
          <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">
            {dose.dosage_instruction}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.label}
        </span>

        {canConfirmNow ? (
          <button
            type="button"
            disabled={isConfirming}
            onClick={onConfirm}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--color-vitaly-light)] px-3 py-1.5 text-xs font-semibold text-[var(--color-vitaly-primary)] transition hover:bg-[var(--color-vitaly-primary)] hover:text-white disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" aria-hidden />
            {isConfirming ? 'Salvando…' : 'Tomar'}
          </button>
        ) : (
          <Link
            to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
              id: dose.treatment,
            })}
            aria-label="Ver detalhes do medicamento"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text-main)]"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </li>
  );
}

interface KpiPillProps {
  icon: LucideIcon;
  label: string;
  value: string;
  subtitle?: string;
  tone?: 'default' | 'warning' | 'success';
  to: string;
}

function KpiPill({
  icon: Icon,
  label,
  value,
  subtitle,
  tone = 'default',
  to,
}: KpiPillProps) {
  const iconTone =
    tone === 'warning'
      ? 'bg-amber-50 text-amber-700'
      : tone === 'success'
        ? 'bg-emerald-50 text-emerald-700'
        : 'bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]';

  return (
    <Link
      to={to}
      className={`${cardClass} group flex items-center gap-3.5 p-4 transition hover:border-[var(--color-vitaly-border)]`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[var(--color-text-muted)]">
          {label}
        </p>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="text-xl font-bold tracking-tight tabular-nums text-[var(--color-text-main)]">
            {value}
          </span>
          {subtitle && (
            <span className="truncate text-xs text-[var(--color-text-muted)]">
              {subtitle}
            </span>
          )}
        </div>
      </div>
    </Link>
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
      className={`${cardClass} flex items-center gap-3.5 p-4 transition hover:border-[var(--color-vitaly-border)]`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--color-text-main)]">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-xs text-[var(--color-text-muted)]">
          {description}
        </span>
      </span>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
        aria-hidden
      />
    </Link>
  );
}
