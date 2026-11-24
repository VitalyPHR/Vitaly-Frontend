import { useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

import type { ResolvedInteraction } from '@/hooks/useMedicationInteractions';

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

const PAGE_SIZE = 5;

interface MedicationInteractionAlertProps {
  interactions: ResolvedInteraction[];
  fallbackInteractions?: ResolvedInteraction[];
  targetPrinciple?: string;
  medicationName?: string;
  isLoading?: boolean;
  showEmpty?: boolean;
  variant?: 'card' | 'banner';
}

export function MedicationInteractionAlert({
  interactions,
  fallbackInteractions,
  targetPrinciple,
  medicationName,
  isLoading = false,
  showEmpty = false,
  variant = 'card',
}: MedicationInteractionAlertProps) {
  const hasRelevant = interactions.length > 0;
  const fallback = !hasRelevant ? fallbackInteractions ?? [] : [];
  const isFallback = !hasRelevant && fallback.length > 0;
  const list = hasRelevant ? interactions : fallback;

  // Reset página quando a lista muda (troca de medicamento etc.)
  const listKey = list.map((i) => i.raw.id).join(',');
  const [pagination, setPagination] = useState({ listKey, page: 1 });
  const page = pagination.listKey === listKey ? pagination.page : 1;
  if (pagination.listKey !== listKey) setPagination({ listKey, page: 1 });
  const setPage = (next: number) => setPagination({ listKey, page: next });

  if (isLoading) {
    return (
      <div className="h-16 animate-pulse rounded-xl bg-[var(--color-surface-bg)]" />
    );
  }

  if (list.length === 0) {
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

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const paginated = list.slice(start, start + PAGE_SIZE);

  const hasCritical = list.some(
    (i) => i.raw.severity === 'GRAVE' || i.raw.severity === 'MODERADA',
  );
  const tone = hasCritical
    ? 'border-red-200 bg-red-50/50'
    : 'border-amber-200 bg-amber-50/50';
  const iconTone = hasCritical
    ? 'bg-red-100 text-red-700'
    : 'bg-amber-100 text-amber-800';

  const displayName = targetPrinciple || medicationName || 'Medicamento';

  const title = isFallback
    ? `${displayName} tem ${fallback.length} interação${fallback.length === 1 ? '' : 'ões'} conhecida${fallback.length === 1 ? '' : 's'}`
    : `${displayName} interage com ${interactions.length === 1 ? 'outro medicamento' : 'outros medicamentos'}`;

  const subtitle = isFallback
    ? 'Estas são interações gerais do princípio ativo. Adicione outros medicamentos para ver quais afetam este perfil.'
    : variant === 'banner'
    ? 'Revise com cuidado antes de salvar.'
    : 'Consulte um profissional antes de combinar.';

  return (
    <section
      className={`rounded-2xl border-2 p-4 sm:p-5 ${tone}`}
      role="alert"
    >
      <header className="mb-3 flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
        >
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-[var(--color-text-main)]">
            {title}
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">{subtitle}</p>
        </div>
        <span className="ml-auto rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold text-[var(--color-text-main)]">
          {list.length}
        </span>
      </header>

      <ul className="space-y-2">
        {paginated.map((item) => {
          const cfg = SEVERITY_CONFIG[item.raw.severity];
          const { Icon } = cfg;
          const otherPrinciple = item.otherPrinciple;
          const otherCommercial = item.otherCommercialName;
          const showCommercial =
            otherCommercial &&
            otherCommercial.toLowerCase() !== otherPrinciple.toLowerCase();

          return (
            <li
              key={item.raw.id}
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
                      ↔ {otherPrinciple}
                    </span>
                    {showCommercial && (
                      <span className="text-xs text-[var(--color-text-muted)]">
                        ({otherCommercial})
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${cfg.bg} ${cfg.text}`}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  {item.raw.description && (
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {item.raw.description}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {totalPages > 1 && (
        <nav
          aria-label="Paginação de interações"
          className="mt-3 flex items-center justify-between gap-2 border-t border-white/50 pt-3"
        >
          <button
            type="button"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="
              inline-flex items-center gap-1 rounded-lg border
              border-[var(--color-border-subtle)] bg-white/80 px-2.5 py-1.5
              text-[11px] font-semibold text-[var(--color-text-main)]
              transition hover:border-[var(--color-vitaly-border)]
              disabled:cursor-not-allowed disabled:opacity-40
            "
            aria-label="Página anterior"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Anterior
          </button>

          <span className="text-[11px] font-medium tabular-nums text-[var(--color-text-muted)]">
            Página {currentPage} de {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="
              inline-flex items-center gap-1 rounded-lg border
              border-[var(--color-border-subtle)] bg-white/80 px-2.5 py-1.5
              text-[11px] font-semibold text-[var(--color-text-main)]
              transition hover:border-[var(--color-vitaly-border)]
              disabled:cursor-not-allowed disabled:opacity-40
            "
            aria-label="Próxima página"
          >
            Próxima
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </section>
  );
}
