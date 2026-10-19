import { Plus, X, Clock } from 'lucide-react';

interface TimeListInputProps {
  value: string[]; // ["08:00", "20:00"]
  onChange: (next: string[]) => void;
}

export function TimeListInput({ value, onChange }: TimeListInputProps) {
  const update = (index: number, time: string) => {
    const next = [...value];
    next[index] = time;
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const add = () => {
    onChange([...value, '']);
  };

  return (
    <div className="space-y-2">
      {value.map((time, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3">
            <Clock className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
            <input
              type="time"
              value={time}
              onChange={(e) => update(i, e.target.value)}
              className="h-12 w-full bg-transparent text-sm text-[var(--color-text-main)] outline-none"
              required
            />
          </div>
          <button
            type="button"
            onClick={() => remove(i)}
            disabled={value.length === 1}
            aria-label="Remover horário"
            className="
              flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
              border border-[var(--color-border-subtle)]
              text-[var(--color-text-muted)] transition
              hover:border-red-200 hover:bg-red-50 hover:text-[var(--color-sos)]
              disabled:cursor-not-allowed disabled:opacity-40
            "
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="
          inline-flex items-center gap-1.5 rounded-xl border border-dashed
          border-[var(--color-border-subtle)] px-3 py-2 text-xs font-semibold
          text-[var(--color-vitaly-primary)] transition
          hover:border-[var(--color-vitaly-border)]
          hover:bg-[var(--color-vitaly-light)]/40
        "
      >
        <Plus className="h-3.5 w-3.5" />
        Adicionar horário
      </button>
    </div>
  );
}