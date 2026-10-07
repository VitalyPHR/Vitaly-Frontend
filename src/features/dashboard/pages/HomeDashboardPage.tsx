import {
  AlertTriangle,
  CalendarDays,
  Clock,
  FileText,
  Pill,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { ROUTE_PATHS } from '@/routes/routePaths';

const PROFILE_TYPE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  DEPENDENTE_CRIANCA: 'Dependente (criança)',
  DEPENDENTE_IDOSO: 'Dependente (idoso)',
};

function greeting(hour: number) {
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function HomeDashboardPage() {
  const { user } = useAuth();
  const { activeProfile, availableProfiles } = useProfile();

  const firstName =
    activeProfile?.full_name?.split(' ')[0] ??
    user?.email?.split('@')[0] ??
    '';

  const now = new Date();

  return (
    <>
      {/* Saudação */}
      <section className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--color-text-main)] sm:text-3xl">
          {greeting(now.getHours())}, {firstName} 👋
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {activeProfile
            ? `Você está vendo o perfil de ${activeProfile.full_name} · ${
                PROFILE_TYPE_LABEL[activeProfile.profile_type] ??
                activeProfile.profile_type
              }`
            : 'Carregando perfil…'}
        </p>
      </section>

      {/* Acesso rápido */}
      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Link
          to={ROUTE_PATHS.EMERGENCY_SOS}
          className="
            flex flex-col items-center justify-center gap-2 rounded-2xl
            border border-red-200 bg-gradient-to-br from-red-50 to-red-100
            p-5 text-center transition hover:from-red-100 hover:to-red-200
          "
        >
          <AlertTriangle className="h-7 w-7 text-[var(--color-sos)]" />
          <span className="text-sm font-bold text-[var(--color-sos)]">
            SOS Emergência
          </span>
        </Link>

        <Link
          to={ROUTE_PATHS.EMERGENCY_QRCODE}
          className="
            flex flex-col items-center justify-center gap-2 rounded-2xl
            border border-[var(--color-vitaly-border)]
            bg-[var(--color-vitaly-light)]/60 p-5 text-center
            transition hover:bg-[var(--color-vitaly-light)]
          "
        >
          <QrCode className="h-7 w-7 text-[var(--color-vitaly-primary)]" />
          <span className="text-sm font-semibold text-[var(--color-vitaly-dark)]">
            QR Code Médico
          </span>
        </Link>

        <Link
          to={ROUTE_PATHS.EMERGENCY_PROFILE}
          className="
            col-span-2 flex flex-col items-center justify-center gap-2
            rounded-2xl border border-[var(--color-vitaly-border)]
            bg-[var(--color-vitaly-light)]/60 p-5 text-center
            transition hover:bg-[var(--color-vitaly-light)]
            sm:col-span-1
          "
        >
          <ShieldCheck className="h-7 w-7 text-[var(--color-vitaly-primary)]" />
          <span className="text-sm font-semibold text-[var(--color-vitaly-dark)]">
            Perfil Crítico
          </span>
        </Link>
      </section>

      {/* Próximas doses */}
      <section className="mb-6">
        <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5">
          <header className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Pill className="h-5 w-5 text-[var(--color-vitaly-primary)]" />
              <h2 className="text-base font-bold text-[var(--color-text-main)]">
                Próximas doses de hoje
              </h2>
            </div>
            <Link
              to={ROUTE_PATHS.TIMELINE}
              className="text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
            >
              Ver linha do tempo
            </Link>
          </header>

          <ul className="divide-y divide-[var(--color-border-subtle)]">
            <li className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[var(--color-text-muted)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text-main)]">
                    08:00 · Losartana
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    50 mg · 1 comprimido
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--color-success)]/10 px-2.5 py-1 text-[11px] font-bold text-[var(--color-success)]">
                Tomada
              </span>
            </li>

            <li className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[var(--color-text-muted)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text-main)]">
                    14:00 · Metformina
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    500 mg · 1 comprimido
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--color-warning)]/10 px-2.5 py-1 text-[11px] font-bold text-[var(--color-warning)]">
                Em breve
              </span>
            </li>

            <li className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-[var(--color-text-muted)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-text-main)]">
                    22:00 · Sinvastatina
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    20 mg · 1 comprimido
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--color-border-subtle)] px-2.5 py-1 text-[11px] font-bold text-[var(--color-text-muted)]">
                Agendada
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Resumo */}
      <section className="mb-6">
        <h2 className="mb-3 text-base font-bold text-[var(--color-text-main)]">
          Resumo de saúde
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SummaryCard
            icon={<Pill className="h-5 w-5" />}
            label="Tratamentos ativos"
            value="3"
            to={ROUTE_PATHS.TREATMENTS}
          />
          <SummaryCard
            icon={<FileText className="h-5 w-5" />}
            label="Exames este mês"
            value="2"
            to={ROUTE_PATHS.DOCUMENTS}
          />
          <SummaryCard
            icon={<CalendarDays className="h-5 w-5" />}
            label="Próxima consulta"
            value="18/10"
            to={ROUTE_PATHS.AGENDAR_CONSULTA}
          />
          <SummaryCard
            icon={<Sparkles className="h-5 w-5" />}
            label="Insights da IA"
            value="2"
            to={ROUTE_PATHS.AI_DIAGNOSIS}
          />
        </div>
      </section>

      {/* Dependentes */}
      {availableProfiles.length > 1 && (
        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-5 w-5 text-[var(--color-vitaly-primary)]" />
            <h2 className="text-base font-bold text-[var(--color-text-main)]">
              Meus dependentes
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {availableProfiles
              .filter((p) => p.profile_type !== 'TITULAR')
              .map((p) => (
                <Link
                  key={p.id}
                  to={ROUTE_PATHS.DEPENDENTS}
                  className="
                    flex items-center gap-3 rounded-xl
                    border border-[var(--color-border-subtle)]
                    bg-[var(--color-surface-card)] p-4
                    transition hover:border-[var(--color-vitaly-border)]
                  "
                >
                  <span
                    className="
                      flex h-10 w-10 shrink-0 items-center justify-center
                      rounded-full bg-[var(--color-vitaly-light)]
                      text-sm font-bold text-[var(--color-vitaly-dark)]
                    "
                  >
                    {p.full_name[0]?.toUpperCase() ?? '?'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                      {p.full_name}
                    </p>
                    <p className="truncate text-xs text-[var(--color-text-muted)]">
                      {PROFILE_TYPE_LABEL[p.profile_type] ?? p.profile_type}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </section>
      )}
    </>
  );
}

interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  to: string;
}

function SummaryCard({ icon, label, value, to }: SummaryCardProps) {
  return (
    <Link
      to={to}
      className="
        flex flex-col gap-2 rounded-xl border border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)] p-4
        transition hover:border-[var(--color-vitaly-border)]
        hover:bg-[var(--color-vitaly-light)]/40
      "
    >
      <span className="text-[var(--color-vitaly-primary)]">{icon}</span>
      <span className="text-2xl font-bold text-[var(--color-text-main)]">
        {value}
      </span>
      <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
    </Link>
  );
}