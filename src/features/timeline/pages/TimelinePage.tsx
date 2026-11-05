import { useMemo, useState } from 'react';
import { generatePath, Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Pill,
  RefreshCw,
} from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { useMedicationTimeline } from '../hooks/useMedicationTimeline';
import {
  groupTakenDoses,
  localDayKey,
  type TimelineEntry,
} from '../utils/medicationTimeline';

const cardClass =
  'rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-2xs';

export function TimelinePage() {
  const { activeProfile } = useProfile();
  const [filter, setFilter] = useState({ profileId: '', day: '' });
  const selectedDay = filter.profileId === activeProfile?.id ? filter.day : '';
  const query = useMedicationTimeline(activeProfile?.id);
  const days = useMemo(
    () => groupTakenDoses(query.data ?? [], selectedDay),
    [query.data, selectedDay],
  );
  const doseCount = days.reduce((total, day) => total + day.entries.length, 0);
  const setDay = (day: string) =>
    setFilter({ profileId: activeProfile?.id ?? '', day });

  return (
    <div className="space-y-6 pb-6 text-[var(--color-text-main)]">
      {/* Cabeçalho */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-vitaly-primary)]">
            Lembretes e Histórico
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Linha do Tempo de Doses
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Registro cronológico de medicamentos confirmados por{' '}
            <strong className="font-semibold text-[var(--color-text-secondary)]">
              {activeProfile?.full_name ?? 'paciente'}
            </strong>
            .
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={ROUTE_PATHS.TREATMENTS}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]"
          >
            <Pill className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
            Ver medicamentos
          </Link>

          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50"
            onClick={() => void query.refetch()}
            disabled={!activeProfile || query.isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${query.isFetching ? 'motion-safe:animate-spin' : ''}`}
              aria-hidden
            />
            {query.isFetching ? 'Atualizando…' : 'Atualizar'}
          </button>
        </div>
      </header>

      {/* Barra Unificada de Filtro por Data + Resumo */}
      <section
        aria-label="Filtrar histórico por data"
        className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-4`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="timeline-date"
              className="text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              Data:
            </label>
            <input
              id="timeline-date"
              type="date"
              value={selectedDay}
              onChange={(event) => setDay(event.target.value)}
              disabled={!activeProfile}
              className="h-10 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3 text-xs text-[var(--color-text-main)] focus:border-[var(--color-vitaly-primary)] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setDay(localDayKey(new Date()))}
            disabled={!activeProfile}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-vitaly-light)] hover:text-[var(--color-vitaly-primary)]"
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            Hoje
          </button>

          {selectedDay && (
            <button
              type="button"
              onClick={() => setDay('')}
              disabled={!activeProfile}
              className="inline-flex h-10 items-center rounded-xl px-3 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
            >
              Mostrar todos os dias
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-[var(--color-surface-bg)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          <span>
            <strong>{doseCount}</strong> {doseCount === 1 ? 'dose confirmada' : 'doses confirmadas'} em{' '}
            <strong>{days.length}</strong> {days.length === 1 ? 'dia' : 'dias'}
          </span>
        </div>
      </section>

      {/* Conteúdo */}
      {!activeProfile ? (
        <div className={`${cardClass} p-8 text-center`} role="status">
          <h2 className="text-sm font-semibold">Selecione um perfil</h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Escolha um paciente no cabeçalho para consultar a linha do tempo.
          </p>
        </div>
      ) : query.isPending ? (
        <div
          className="space-y-3"
          role="status"
          aria-label="Carregando histórico"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              aria-hidden
              className="h-24 rounded-2xl bg-[var(--color-surface-card)] motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : query.isError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800"
        >
          <p className="font-semibold">
            Não foi possível carregar a linha do tempo.
          </p>
          <button
            type="button"
            className="mt-3 min-h-10 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-red-700 shadow-2xs"
            onClick={() => void query.refetch()}
          >
            Tentar novamente
          </button>
        </div>
      ) : days.length === 0 ? (
        <div
          className={`${cardClass} flex flex-col items-center px-6 py-12 text-center`}
        >
          <span className="mb-3 rounded-2xl bg-[var(--color-vitaly-light)] p-3.5 text-[var(--color-vitaly-primary)]">
            <Pill className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="text-base font-semibold">
            {selectedDay
              ? 'Nenhuma dose registrada nesta data'
              : 'Nenhuma dose confirmada até o momento'}
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--color-text-muted)] sm:text-sm">
            Assim que você confirmar a tomada de um medicamento no painel ou na
            tela de tratamentos, o registro aparecerá aqui.
          </p>
          <Link
            to={ROUTE_PATHS.TREATMENTS}
            className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--color-vitaly-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-vitaly-dark)]"
          >
            Ir para medicamentos
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      ) : (
        <ol className="space-y-6" aria-label="Medicamentos tomados por dia">
          {days.map(({ day, entries }) => (
            <li key={day} className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/60 px-5 py-3">
                <h3
                  id={`timeline-day-${day}`}
                  className="text-sm font-semibold capitalize text-[var(--color-text-main)]"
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
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  {entries.length}{' '}
                  {entries.length === 1 ? 'dose tomada' : 'doses tomadas'}
                </span>
              </div>

              <ol
                className="divide-y divide-[var(--color-border-subtle)] px-5"
                aria-label="Doses do dia"
              >
                {entries.map((entry) => (
                  <DoseEntry key={entry.schedule.id} entry={entry} />
                ))}
              </ol>
            </li>
          ))}
        </ol>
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
    <li className="flex flex-wrap items-center justify-between gap-3 py-3.5">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="flex w-20 shrink-0 items-center gap-1.5">
          <Clock3
            className="h-3.5 w-3.5 text-[var(--color-vitaly-primary)]"
            aria-hidden
          />
          <time
            dateTime={date.toISOString()}
            className="text-sm font-bold tabular-nums text-[var(--color-text-main)]"
          >
            {date.toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </time>
        </div>

        <div className="min-w-0 flex-1">
          <Link
            to={generatePath(ROUTE_PATHS.TREATMENT_DETAIL, {
              id: schedule.treatment,
            })}
            className="block truncate text-sm font-semibold text-[var(--color-text-main)] hover:text-[var(--color-vitaly-primary)] hover:underline"
          >
            {schedule.medication_name ||
              schedule.custom_medication_name ||
              'Medicamento'}
          </Link>
          <p className="truncate text-xs text-[var(--color-text-muted)]">
            {schedule.dosage_instruction || 'Dosagem não informada'}
            {!hasTakenTime ? ' · Horário previsto' : ''}
          </p>
        </div>
      </div>

      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
        Confirmada
      </span>
    </li>
  );
}
