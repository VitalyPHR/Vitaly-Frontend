import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Droplets,
  HeartPulse,
  Pill,
  Syringe,
  FlaskConical,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

import { useDependentOverview } from '@/hooks/useDependentOverview';
import { ROUTE_PATHS } from '@/routes/routePaths';

interface GeneralTabProps {
  profileId: string;
}

export function GeneralTab({ profileId }: GeneralTabProps) {
  const { emergency, vaccinations, labResults, treatments } =
    useDependentOverview(profileId);

  // ── Resumo crítico (emergência) ───────────────────────────
  const emergencyData = emergency.data;
  const hasCriticalInfo =
    emergencyData &&
    (emergencyData.blood_type ||
      emergencyData.allergies_list ||
      emergencyData.chronic_conditions_list);

  return (
    <div className="space-y-4">
      {/* Resumo crítico */}
      {hasCriticalInfo && (
        <section className="rounded-2xl border-2 border-red-200 bg-red-50/50 p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-[var(--color-sos)]">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-[var(--color-text-main)]">
              Informações críticas
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {emergencyData.blood_type && (
              <CriticalItem
                icon={<Droplets className="h-4 w-4" />}
                label="Tipo sanguíneo"
                value={emergencyData.blood_type}
              />
            )}
            {emergencyData.allergies_list && (
              <CriticalItem
                icon={<AlertTriangle className="h-4 w-4" />}
                label="Alergias"
                value={emergencyData.allergies_list}
              />
            )}
            {emergencyData.chronic_conditions_list && (
              <CriticalItem
                icon={<HeartPulse className="h-4 w-4" />}
                label="Condições crônicas"
                value={emergencyData.chronic_conditions_list}
              />
            )}
          </div>
        </section>
      )}

      {/* Tratamentos ativos */}
      <SummaryCard
        icon={<Pill className="h-5 w-5" />}
        title="Tratamentos ativos"
        description={
          treatments.isLoading
            ? 'Carregando…'
            : treatments.data?.length
            ? `${treatments.data.length} em andamento`
            : 'Nenhum tratamento ativo'
        }
        to={ROUTE_PATHS.TREATMENTS}
        tone="vitaly"
      >
        {treatments.data && treatments.data.length > 0 && (
          <ul className="space-y-2">
            {treatments.data.slice(0, 3).map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate text-[var(--color-text-main)]">
                  {t.medication_name ?? t.custom_medication_name ?? '—'}
                </span>
                <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
                  {t.dosage_instruction}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SummaryCard>

      {/* Últimas vacinas */}
      <SummaryCard
        icon={<Syringe className="h-5 w-5" />}
        title="Vacinas"
        description={
          vaccinations.isLoading
            ? 'Carregando…'
            : vaccinations.data?.length
            ? `${vaccinations.data.length} registradas`
            : 'Nenhuma vacina registrada'
        }
        to={ROUTE_PATHS.DEPENDENTS}
        tone="vitaly"
      >
        {vaccinations.data && vaccinations.data.length > 0 && (
          <ul className="space-y-2">
            {vaccinations.data.slice(0, 2).map((v) => (
              <li
                key={v.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate text-[var(--color-text-main)]">
                  {v.vaccine_name} {v.dose_label ? `· ${v.dose_label}` : ''}
                </span>
                <span className="shrink-0 text-xs text-[var(--color-text-muted)]">
                  {new Date(v.administered_at).toLocaleDateString('pt-BR')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SummaryCard>

      {/* Últimos exames */}
      <SummaryCard
        icon={<FlaskConical className="h-5 w-5" />}
        title="Últimos exames"
        description={
          labResults.isLoading
            ? 'Carregando…'
            : labResults.data?.length
            ? `${labResults.data.length} resultados recentes`
            : 'Nenhum exame registrado'
        }
        to={ROUTE_PATHS.DEPENDENTS}
        tone="vitaly"
      >
        {labResults.data && labResults.data.length > 0 && (
          <ul className="space-y-2">
            {labResults.data.slice(0, 3).map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate text-[var(--color-text-main)]">
                  {l.test_name}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-[var(--color-text-muted)]">
                  {l.result_value ?? '—'} {l.result_unit ?? ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SummaryCard>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Subcomponentes
// ─────────────────────────────────────────────────────────────

function CriticalItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-red-100 bg-white p-3">
      <div className="mb-1 flex items-center gap-1.5 text-[var(--color-sos)]">
        {icon}
        <span className="text-[11px] font-bold uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className="text-sm font-medium text-[var(--color-text-main)]">
        {value}
      </p>
    </div>
  );
}

function SummaryCard({
  icon,
  title,
  description,
  to,
  children,
  tone = 'vitaly',
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  to?: string;
  children?: React.ReactNode;
  tone?: 'vitaly' | 'neutral';
}) {
  const iconTone =
    tone === 'vitaly'
      ? 'bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]'
      : 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]';

  const content = (
    <>
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--color-text-main)]">
              {title}
            </h3>
            {to && (
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
            )}
          </div>
          <p className="text-xs text-[var(--color-text-muted)]">{description}</p>
        </div>
      </div>
      {children && (
        <div className="mt-3 border-t border-[var(--color-border-subtle)] pt-3">
          {children}
        </div>
      )}
    </>
  );

  const className = `
    block rounded-2xl border border-[var(--color-border-subtle)]
    bg-[var(--color-surface-card)] p-4 transition
    hover:border-[var(--color-vitaly-border)]
  `;

  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}