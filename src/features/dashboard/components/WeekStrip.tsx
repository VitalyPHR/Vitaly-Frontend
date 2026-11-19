import {
  formatPortugueseDate,
  type DayAdherenceStatus,
  type WeekDayInfo,
} from '../utils/dashboardHelpers';

interface WeekStripProps {
  days: WeekDayInfo[];
  selectedDateKey: string;
  statusByDay: Record<string, DayAdherenceStatus>;
  onSelectDate: (dateKey: string) => void;
}

const STATUS_LABEL: Record<DayAdherenceStatus, string> = {
  complete: 'todas as doses concluídas',
  pending: 'doses pendentes',
  missed: 'dose não tomada ou atrasada',
  future: 'dia futuro',
  empty: 'sem doses registradas',
};

function getDotClass(status: DayAdherenceStatus, isSelected: boolean): string {
  if (isSelected) {
    switch (status) {
      case 'complete':
        return 'bg-emerald-200';
      case 'pending':
        return 'bg-amber-300';
      case 'missed':
        return 'bg-red-200';
      case 'future':
      case 'empty':
      default:
        return 'bg-white/45';
    }
  }

  switch (status) {
    case 'complete':
      return 'bg-success';
    case 'pending':
      return 'bg-warning';
    case 'missed':
      return 'bg-sos';
    case 'future':
    case 'empty':
    default:
      return 'bg-border-subtle';
  }
}

export function WeekStrip({
  days,
  selectedDateKey,
  statusByDay,
  onSelectDate,
}: WeekStripProps) {
  return (
    <div
      role="group"
      aria-label="Navegação rápida por dias da semana"
      className="border-b border-border-subtle bg-surface-bg/45 px-4 py-3 sm:px-6"
    >
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {days.map((day) => {
          const isSelected = day.key === selectedDateKey;
          const status = statusByDay[day.key] ?? (day.isFuture ? 'future' : 'empty');
          const dotClass = getDotClass(status, isSelected);
          const fullLabel = `${formatPortugueseDate(day.date)} — ${STATUS_LABEL[status]}`;

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => onSelectDate(day.key)}
              aria-pressed={isSelected}
              aria-current={day.isToday ? 'date' : undefined}
              aria-label={fullLabel}
              className={`
                group flex min-h-[58px] flex-col items-center justify-center gap-1
                rounded-[10px] border px-1 py-2 transition
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-vitaly-primary
                ${
                  isSelected
                    ? 'border-vitaly-primary bg-vitaly-primary text-white shadow-xs'
                    : day.isToday
                      ? 'border-vitaly-border bg-vitaly-light/65 text-vitaly-dark hover:bg-vitaly-light'
                      : 'border-transparent bg-transparent text-text-main hover:border-border-subtle hover:bg-surface-card'
                }
              `}
            >
              <span
                className={`text-xs font-medium leading-none ${
                  isSelected
                    ? 'text-white/85'
                    : day.isToday
                      ? 'text-vitaly-dark'
                      : 'text-text-muted'
                }`}
              >
                {day.shortWeekday}
              </span>
              <span
                className={`text-sm font-semibold leading-none tabular-nums ${
                  isSelected ? 'text-white' : 'text-text-main'
                }`}
              >
                {day.dayNumber}
              </span>
              <span
                aria-hidden="true"
                className={`mt-0.5 h-1.5 w-1.5 rounded-full transition ${dotClass}`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
