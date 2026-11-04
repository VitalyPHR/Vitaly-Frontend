import { useMemo, useState } from 'react';
import { generatePath, Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCheck,
  Clock3,
  History,
  Pill,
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
  'clinical-panel rounded-2xl border border-border-subtle bg-surface-card';
const control =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold transition-colors hover:bg-vitaly-light disabled:cursor-wait disabled:opacity-60';

export function TimelinePage() {
  const { activeProfile } = useProfile();
  // Keep a date choice scoped to its profile when switching between family members.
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
    <div className="space-y-6 pb-4 text-text-main">
      <header className="page-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="page-eyebrow mb-2">Histórico do cuidado</p>
          <h1 className="text-2xl font-bold sm:text-3xl">Linha do tempo</h1>
          <p className="mt-2 text-sm text-text-muted">
            Acompanhe os medicamentos tomados, organizados por dia.
          </p>
        </div>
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

      <div className="dashboard-profile flex items-start gap-3 rounded-xl border border-vitaly-border bg-vitaly-light px-4 py-3 text-sm">
        <History
          className="mt-0.5 h-5 w-5 shrink-0 text-vitaly-primary"
          aria-hidden="true"
        />
        <p className="min-w-0 break-words">
          <span className="text-text-muted">Perfil em acompanhamento: </span>
          <strong className="font-semibold">
            {activeProfile?.full_name ?? 'Selecione um perfil no header'}
          </strong>
        </p>
      </div>

      <section
        aria-label="Filtrar histórico"
        className={`${panel} flex flex-wrap items-end gap-3 p-5`}
      >
        <div className="w-full min-w-0 sm:w-56">
          <label
            htmlFor="timeline-date"
            className="mb-2 block text-sm font-semibold"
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
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          Hoje
        </button>
        <button
          type="button"
          className={control}
          onClick={() => setDay('')}
          disabled={!activeProfile}
          aria-pressed={!selectedDay}
        >
          Todos os dias
        </button>
      </section>

      {!activeProfile ? (
        <div className={`${panel} p-8 text-center`} role="status">
          <h2 className="font-semibold">Selecione um perfil</h2>
          <p className="mt-2 text-sm text-text-muted">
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
              className="h-24 rounded-xl bg-surface-bg motion-safe:animate-pulse"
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
            <h2 className="flex items-center gap-2 font-semibold">
              <CheckCheck
                className="h-5 w-5 text-vitaly-primary"
                aria-hidden="true"
              />
              Doses tomadas
            </h2>
            <p className="text-sm text-text-muted">
              {doseCount} {doseCount === 1 ? 'dose' : 'doses'} em {days.length}{' '}
              {days.length === 1 ? 'dia' : 'dias'}
            </p>
          </div>
          {hasEstimatedDates && (
            <p className="text-sm text-text-muted">
              Registros sem horário de tomada aparecem na data prevista, com
              essa indicação.
            </p>
          )}
          {days.length === 0 ? (
            <div
              className={`${panel} flex flex-col items-center px-6 py-12 text-center`}
            >
              <span className="mb-4 rounded-2xl bg-vitaly-light p-4 text-vitaly-primary">
                <Pill className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold">
                {selectedDay
                  ? 'Nenhuma dose tomada neste dia'
                  : 'Seu histórico começa com o primeiro registro'}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-text-muted">
                As doses confirmadas nos tratamentos aparecerão aqui
                automaticamente.
              </p>
              <Link to={ROUTE_PATHS.TREATMENTS} className={`${control} mt-5`}>
                Ver tratamentos{' '}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ol className="space-y-8" aria-label="Medicamentos tomados por dia">
              {days.map(({ day, entries }) => (
                <li key={day}>
                  <section
                    aria-labelledby={`timeline-day-${day}`}
                    className="relative border-l-2 border-vitaly-border pl-5 sm:pl-8"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[7px] top-2 h-3 w-3 rounded-full bg-vitaly-primary ring-4 ring-surface-bg"
                    />
                    <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3
                        id={`timeline-day-${day}`}
                        className="text-lg font-semibold capitalize"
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
                      <span className="text-sm text-text-muted">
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex shrink-0 items-center gap-2 text-sm sm:w-32">
          <Clock3 className="h-4 w-4 text-text-muted" aria-hidden="true" />
          <div>
            <time
              dateTime={date.toISOString()}
              className="text-lg font-semibold tabular-nums"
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
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
              id: schedule.treatment,
            })}
            className="inline-flex min-h-11 items-center gap-2 break-words font-semibold text-vitaly-primary hover:underline"
          >
            {schedule.medication_name ||
              schedule.custom_medication_name ||
              'Medicamento'}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <p className="break-words text-sm text-text-muted">
            {schedule.dosage_instruction || 'Dosagem não informada'}
          </p>
          {!hasTakenTime && (
            <p className="mt-1 text-xs text-text-muted">
              Tomada confirmada sem registro do horário.
            </p>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-vitaly-light px-3 py-1.5 text-sm font-medium text-vitaly-primary sm:self-center">
          <Check className="h-4 w-4" aria-hidden="true" />
          Tomada
        </span>
      </div>
    </li>
  );
}
