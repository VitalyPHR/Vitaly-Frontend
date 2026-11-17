import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

import { useDependentOverview } from '@/hooks/useDependentOverview';
import { ROUTE_PATHS } from '@/routes/routePaths';

interface GeneralTabProps {
  profileId: string;
}

export function GeneralTab({ profileId }: GeneralTabProps) {
  const { emergency, vaccinations, labResults, treatments } =
    useDependentOverview(profileId);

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
        <section className="critical-summary rounded-xl border border-border-subtle bg-surface-card p-5">
          <h2 className="mb-3 text-base font-semibold tracking-tight text-text-main">
            Informações críticas
          </h2>

          <div className="grid gap-3 sm:grid-cols-3">
            {emergencyData.blood_type && (
              <CriticalItem
                label="Tipo sanguíneo"
                value={emergencyData.blood_type}
              />
            )}
            {emergencyData.allergies_list && (
              <CriticalItem
                label="Alergias"
                value={emergencyData.allergies_list}
              />
            )}
            {emergencyData.chronic_conditions_list && (
              <CriticalItem
                label="Condições crônicas"
                value={emergencyData.chronic_conditions_list}
              />
            )}
          </div>
        </section>
      )}

      {/* Tratamentos ativos */}
      <SummaryCard
        title="Tratamentos ativos"
        description={
          treatments.isLoading
            ? 'Carregando…'
            : treatments.data?.length
              ? `${treatments.data.length} em andamento`
              : 'Nenhum tratamento ativo'
        }
        to={ROUTE_PATHS.TREATMENTS}
      >
        {treatments.data && treatments.data.length > 0 && (
          <ul className="divide-y divide-border-subtle">
            {treatments.data.slice(0, 3).map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0 text-sm"
              >
                <span className="truncate font-medium text-text-main">
                  {t.medication_name ?? t.custom_medication_name ?? '—'}
                </span>
                <span className="shrink-0 text-xs text-text-muted tabular-nums">
                  {t.dosage_instruction}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SummaryCard>

      {/* Últimas vacinas */}
      <SummaryCard
        title="Vacinas"
        description={
          vaccinations.isLoading
            ? 'Carregando…'
            : vaccinations.data?.length
              ? `${vaccinations.data.length} registradas`
              : 'Nenhuma vacina registrada'
        }
        to={ROUTE_PATHS.DEPENDENTS}
      >
        {vaccinations.data && vaccinations.data.length > 0 && (
          <ul className="divide-y divide-border-subtle">
            {vaccinations.data.slice(0, 2).map((v) => (
              <li
                key={v.id}
                className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0 text-sm"
              >
                <span className="truncate font-medium text-text-main">
                  {v.vaccine_name} {v.dose_label ? `· ${v.dose_label}` : ''}
                </span>
                <span className="shrink-0 text-xs text-text-muted tabular-nums">
                  {new Date(v.administered_at).toLocaleDateString('pt-BR')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SummaryCard>

      {/* Últimos exames */}
      <SummaryCard
        title="Últimos exames"
        description={
          labResults.isLoading
            ? 'Carregando…'
            : labResults.data?.length
              ? `${labResults.data.length} resultados recentes`
              : 'Nenhum exame registrado'
        }
        to={ROUTE_PATHS.DEPENDENTS}
      >
        {labResults.data && labResults.data.length > 0 && (
          <ul className="divide-y divide-border-subtle">
            {labResults.data.slice(0, 3).map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0 text-sm"
              >
                <span className="truncate font-medium text-text-main">
                  {l.test_name}
                </span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-text-main">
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

function CriticalItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="critical-summary-item rounded-xl border border-border-subtle bg-surface-bg/60 p-3.5">
      <p className="text-xs font-medium text-text-muted">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-text-main">
        {value}
      </p>
    </div>
  );
}

function SummaryCard({
  title,
  description,
  to,
  children,
}: {
  title: string;
  description: string;
  to?: string;
  children?: React.ReactNode;
}) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-text-main">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-text-muted tabular-nums">{description}</p>
        </div>
        {to && (
          <ChevronRight
            className="h-4 w-4 shrink-0 text-text-muted"
            aria-hidden="true"
          />
        )}
      </div>
      {children && (
        <div className="mt-3 border-t border-border-subtle pt-3">
          {children}
        </div>
      )}
    </>
  );

  const className = `
    block rounded-xl border border-border-subtle
    bg-surface-card p-5 transition
    hover:border-vitaly-border
  `;

  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
