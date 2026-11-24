import { useMemo, useState } from 'react';
import { generatePath, Link } from 'react-router-dom';
import {
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { inputClass } from '@/components/ui/formStyles';
import { useMedicationTimeline } from '../hooks/useMedicationTimeline';
import {
  groupTakenDoses,
  localDayKey,
  type TimelineEntry,
} from '../utils/medicationTimeline';

const panel =
  'clinical-panel rounded-xl border border-border-subtle bg-surface-card';
const control =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold transition-colors hover:bg-vitaly-light disabled:cursor-wait disabled:opacity-60';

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
  if (!trimmed) return 'Dosagem não informada';
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const num = Number(trimmed.replace(',', '.'));
    return num === 1 ? '1 comprimido' : `${trimmed} comprimidos`;
  }
  return trimmed;
}

export function TimelinePage() {
  const { activeProfile } = useProfile();
  const [filter, setFilter] = useState({ profileId: '', day: '' });
  const selectedDay = filter.profileId === activeProfile?.id ? filter.day : '';
  const query = useMedicationTimeline(activeProfile?.id);
  const days = useMemo(
    () => groupTakenDoses(query.data ?? [], selectedDay),
    [query.data, selectedDay]
  );
  const doseCount = days.reduce((total, day) => total + day.entries.length, 0);
  const hasEstimatedDates = days.some((day) =>
    day.entries.some((entry) => !entry.hasTakenTime)
  );
  const setDay = (day: string) =>
    setFilter({ profileId: activeProfile?.id ?? '', day });

  return (
    <div className="space-y-6 pb-6 text-text-main">
      <header className="page-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Linha do tempo
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Histórico cronológico dos medicamentos tomados por{' '}
            <strong className="font-semibold capitalize text-text-main">
              {formatDisplayName(activeProfile?.full_name) || 'seu perfil'}
            </strong>
            .
          </p>
        </div>
        <Link
          to={ROUTE_PATHS.CONSULTATION_REPORT}
          className={`${control} bg-surface-card`}
        >
          Relatório para consulta
        </Link>
        <button
          type="button"
          className={`${control} bg-surface-card`}
          onClick={() => void query.refetch()}
          disabled={!activeProfile || query.isFetching}
        >
          <RefreshCw
            className={`h-4 w-4 ${query.isFetching ? 'motion-safe:animate-spin' : ''}`}
            aria-hidden="true"
          />
          {query.isFetching ? 'Atualizando…' : 'Atualizar'}
        </button>
      </header>

      <section
        aria-label="Filtrar histórico"
        className={`${panel} flex flex-wrap items-end gap-3 p-5`}
      >
        <div className="w-full min-w-0 sm:w-56">
          <label
            htmlFor="timeline-date"
            className="mb-1.5 block text-xs font-semibold text-text-muted"
          >
            Consultar um dia
          </label>
          <input
            id="timeline-date"
            type="date"
            value={selectedDay}
            onChange={(event) => setDay(event.target.value)}
            disabled={!activeProfile}
            className={inputClass}
          />
        </div>
        <button
          type="button"
          className={control}
          onClick={() => setDay(localDayKey(new Date()))}
          disabled={!activeProfile}
        >
          Hoje
        </button>
        <button
          type="button"
          className={`${control} ${!selectedDay ? 'border-vitaly-border bg-vitaly-light text-vitaly-primary' : ''}`}
          onClick={() => setDay('')}
          disabled={!activeProfile}
          aria-pressed={!selectedDay}
        >
          Todos os dias
        </button>
      </section>

      {!activeProfile ? (
        <div className={`${panel} p-8 text-center`} role="status">
          <h2 className="text-base font-semibold tracking-tight">
            Selecione um perfil
          </h2>
          <p className="mt-1.5 text-sm text-text-muted">
            Escolha uma pessoa no topo da tela para consultar o histórico.
          </p>
        </div>
      ) : query.isPending ? (
        <div
          className={`${panel} space-y-4 p-6`}
          role="status"
          aria-label="Carregando histórico"
        >
          <p className="text-sm text-text-muted">
            Carregando os medicamentos tomados…
          </p>
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="h-20 rounded-xl bg-surface-bg motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : query.isError ? (
        <div role="alert" className="clinical-error rounded-xl border p-6">
          <h2 className="font-semibold">
            Não foi possível atualizar a linha do tempo
          </h2>
          <p className="mt-2 text-sm">
            Tente carregar novamente para consultar o histórico completo.
          </p>
          <button
            type="button"
            className={`${control} mt-4`}
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <>
          <div
            className="flex flex-wrap items-center justify-between gap-3"
            aria-live="polite"
            aria-atomic="true"
          >
            <h2 className="text-base font-semibold tracking-tight text-text-main">
              Doses tomadas
            </h2>
            <p className="text-sm text-text-muted tabular-nums">
              {doseCount} {doseCount === 1 ? 'dose' : 'doses'} em {days.length}{' '}
              {days.length === 1 ? 'dia' : 'dias'}
            </p>
          </div>
          {hasEstimatedDates && (
            <p className="text-xs text-text-muted sm:text-sm">
              Registros sem horário de tomada aparecem na data prevista, com
              essa indicação.
            </p>
          )}
          {days.length === 0 ? (
            <div
              className={`${panel} flex flex-col items-center px-6 py-10 text-center`}
            >
              <h2 className="text-base font-semibold tracking-tight text-text-main">
                {selectedDay
                  ? 'Nenhuma dose tomada neste dia'
                  : 'Seu histórico começa com o primeiro registro'}
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-text-muted sm:text-sm">
                As doses confirmadas nos tratamentos aparecerão aqui
                automaticamente.
              </p>
              <Link
                to={ROUTE_PATHS.TREATMENTS}
                className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-bg px-3.5 py-2 text-xs font-semibold text-vitaly-primary transition hover:bg-vitaly-light"
              >
                Ver tratamentos{' '}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ol className="space-y-8" aria-label="Medicamentos tomados por dia">
              {days.map(({ day, entries }) => (
                <li key={day}>
                  <section
                    aria-labelledby={`timeline-day-${day}`}
                    className="relative border-l border-vitaly-border pl-5 sm:pl-8"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[6px] top-2 h-3 w-3 rounded-full bg-vitaly-primary ring-4 ring-surface-bg"
                    />
                    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3
                        id={`timeline-day-${day}`}
                        className="text-base font-semibold tracking-tight capitalize sm:text-lg"
                      >
                        <time dateTime={day}>
                          {entries[0].date.toLocaleDateString('pt-BR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </time>
                      </h3>
                      <span className="rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-text-muted tabular-nums">
                        {entries.length}{' '}
                        {entries.length === 1 ? 'dose tomada' : 'doses tomadas'}
                      </span>
                    </div>
                    <ol className="space-y-3" aria-label="Doses do dia">
                      {entries.map((entry) => (
                        <DoseEntry key={entry.schedule.id} entry={entry} />
                      ))}
                    </ol>
                  </section>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}

function DoseEntry({
  entry: { schedule, date, hasTakenTime },
}: {
  entry: TimelineEntry;
}) {
  return (
    <li className={`${panel} p-4 sm:p-5`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="shrink-0 sm:w-32">
          <time
            dateTime={date.toISOString()}
            className="text-base font-semibold tabular-nums text-text-main"
          >
            {date.toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </time>
          <p className="text-xs text-text-muted">
            {hasTakenTime ? 'Horário da tomada' : 'Horário previsto'}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
              id: schedule.treatment,
            })}
            className="inline-flex items-center gap-1.5 break-words text-sm font-semibold text-vitaly-primary hover:underline"
          >
            {schedule.medication_name ||
              schedule.custom_medication_name ||
              'Medicamento'}
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
          <p className="mt-0.5 break-words text-xs text-text-muted tabular-nums">
            {formatDosage(schedule.dosage_instruction)}
          </p>
          {!hasTakenTime && (
            <p className="mt-1 text-xs text-text-muted">
              Tomada confirmada sem registro do horário.
            </p>
          )}
        </div>
        <span className="badge-success inline-flex items-center self-start rounded-full px-2.5 py-0.5 text-xs font-semibold sm:self-center">
          Tomada
        </span>
      </div>
    </li>
  );
}
