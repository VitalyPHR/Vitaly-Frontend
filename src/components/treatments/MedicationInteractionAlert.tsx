import { useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';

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

interface MedicationInteractionAlertProps {
  interactions: MedicationInteraction[];
  /** Nome do medicamento que está sendo avaliado (opcional) */
  medicationName?: string;
  /** Mostrar skeleton durante loading */
  isLoading?: boolean;
  /** Mostrar banner verde "nenhuma interação" quando vazio */
  showEmpty?: boolean;
  /**
   * `card`     → bloco grande, para detalhes
   * `banner`   → versão mais enxuta, para forms
   */
  variant?: 'card' | 'banner';
}

export function MedicationInteractionAlert({
  interactions,
  medicationName,
  isLoading = false,
  showEmpty = false,
  variant = 'card',
}: MedicationInteractionAlertProps) {
  const [expanded, setExpanded] = useState(false);

  // Loading
  if (isLoading) {
    return (
      <div className="h-16 animate-pulse rounded-xl bg-[var(--color-surface-bg)]" />
    );
  }

  // Vazio
  if (interactions.length === 0) {
    if (!showEmpty) return null;
    return (
      <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Nenhuma interação conhecida com os medicamentos ativos deste perfil.
        </span>
      </div>
    );
  }

  const hasCritical = interactions.some(
    (i) => i.severity === 'GRAVE' || i.severity === 'MODERADA',
  );
  const shown = expanded ? interactions : interactions.slice(0, variant === 'banner' ? 1 : 2);

  const tone = hasCritical
    ? 'border-red-200 bg-red-50/50'
    : 'border-amber-200 bg-amber-50/50';
  const iconTone = hasCritical
    ? 'bg-red-100 text-red-700'
    : 'bg-amber-100 text-amber-800';

  const title = medicationName
    ? `${medicationName} interage com ${interactions.length === 1 ? 'outro medicamento' : 'outros medicamentos'}`
    : interactions.length === 1
    ? 'Interação medicamentosa detectada'
    : `${interactions.length} interações medicamentosas detectadas`;

  const subtitle = variant === 'banner'
    ? 'Revise com cuidado antes de salvar.'
    : 'Consulte um profissional antes de combinar.';

  return (
    <section className={`rounded-2xl border-2 p-4 sm:p-5 ${tone}`} role="alert">
      <header className="mb-3 flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
        >
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[var(--color-text-main)]">
            {title}
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">{subtitle}</p>
        </div>
        <span className="ml-auto rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold text-[var(--color-text-main)]">
            {interactions.length}
        </span>
      </header>

      <ul className="space-y-2">
        {shown.map((inter) => {
          const cfg = SEVERITY_CONFIG[inter.severity];
          const { Icon } = cfg;
          const otherName =
            medicationName && inter.medication_a_name === medicationName
              ? inter.medication_b_name
              : medicationName && inter.medication_b_name === medicationName
              ? inter.medication_a_name
              : null;

          return (
            <li
              key={inter.id}
              className={`rounded-xl border bg-white p-3 text-sm ${cfg.border}`}
            >
              <div className="flex items-start gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg} ${cfg.text}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--color-text-main)]">
                      {otherName ? `↔ ${otherName}` : `${inter.medication_a_name} ↔ ${inter.medication_b_name}`}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${cfg.bg} ${cfg.text}`}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  {inter.description && (
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {inter.description}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {interactions.length > shown.length && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition ${expanded ? 'rotate-180' : ''}`}
          />
          {expanded ? 'Mostrar menos' : `Ver todas as ${interactions.length}`}
        </button>
      )}
    </section>
  );
}