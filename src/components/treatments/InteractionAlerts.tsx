import { useState } from 'react';
import { AlertTriangle, AlertOctagon, Info, ChevronDown } from 'lucide-react';

import type { MedicationInteraction } from '@/types';

const SEVERITY_CONFIG = {
  GRAVE: {
    label: 'Grave',
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-700',
    iconBg: 'bg-red-100',
    Icon: AlertOctagon,
  },
  MODERADA: {
    label: 'Moderada',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    iconBg: 'bg-amber-100',
    Icon: AlertTriangle,
  },
  LEVE: {
    label: 'Leve',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    iconBg: 'bg-blue-100',
    Icon: Info,
  },
} as const;

interface InteractionAlertsProps {
  interactions: MedicationInteraction[];
}

export function InteractionAlerts({ interactions }: InteractionAlertsProps) {
  const [expanded, setExpanded] = useState(false);

  if (interactions.length === 0) return null;

  const hasCritical = interactions.some(
    (i) => i.severity === 'GRAVE' || i.severity === 'MODERADA',
  );
  const shown = expanded ? interactions : interactions.slice(0, 1);

  return (
    <section
      className={`
        mb-4 rounded-2xl border-2 p-4 sm:p-5
        ${
          hasCritical
            ? 'border-red-200 bg-red-50/50'
            : 'border-amber-200 bg-amber-50/50'
        }
      `}
      role="alert"
    >
      <header className="mb-3 flex items-start gap-3">
        <span
          className={`
            flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
            ${
              hasCritical
                ? 'bg-red-100 text-red-700'
                : 'bg-amber-100 text-amber-800'
            }
          `}
        >
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-[var(--color-text-main)]">
            {interactions.length === 1
              ? 'Interação medicamentosa detectada'
              : `${interactions.length} interações medicamentosas detectadas`}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            Entre os medicamentos ativos deste perfil. Consulte um profissional
            antes de alterar a medicação.
          </p>
        </div>
      </header>

      <ul className="space-y-3">
        {shown.map((inter) => {
          const cfg = SEVERITY_CONFIG[inter.severity];
          const { Icon } = cfg;
          return (
            <li
              key={inter.id}
              className={`rounded-xl border bg-white p-3.5 ${cfg.border}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg} ${cfg.text}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cfg.bg} ${cfg.text}`}
                  >
                    {cfg.label}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text-main)]">
                    {inter.medication_a_name}
                    <span className="mx-1.5 text-[var(--color-text-muted)]">
                      ↔
                    </span>
                    {inter.medication_b_name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    {inter.medication_a_principle} ·{' '}
                    {inter.medication_b_principle}
                  </p>
                  {inter.description && (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-main)]">
                      {inter.description}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {interactions.length > 1 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="
            mt-3 inline-flex items-center gap-1.5 text-xs font-semibold
            text-[var(--color-vitaly-primary)] hover:underline
          "
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition ${expanded ? 'rotate-180' : ''}`}
          />
          {expanded
            ? 'Mostrar menos'
            : `Ver todas as ${interactions.length} interações`}
        </button>
      )}
    </section>
  );
}