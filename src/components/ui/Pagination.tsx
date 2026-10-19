import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Extrai o número da página a partir de uma URL do backend.
 * - Sem URL → 1
 * - URL com ?page=N → N
 * - URL sem ?page → 1 (base URL é a primeira página)
 */
export function getPageNumberFromUrl(url: string | undefined | null): number {
  if (!url) return 1;
  const queryString = url.split('?')[1] ?? '';
  const page = new URLSearchParams(queryString).get('page');
  if (!page) return 1;
  const n = parseInt(page, 10);
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
}

export function Pagination({
  currentPage,
  totalPages,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const btn = `
    inline-flex items-center gap-1 rounded-xl border
    border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]
    px-3 py-2 text-xs font-semibold text-[var(--color-text-main)]
    transition hover:border-[var(--color-vitaly-border)]
    hover:bg-[var(--color-vitaly-light)]/40
    disabled:cursor-not-allowed disabled:opacity-40
    focus-visible:outline-2 focus-visible:outline-offset-2
    focus-visible:outline-[var(--color-vitaly-primary)]
  `;

  return (
    <nav
      aria-label="Paginação"
      className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] pt-4"
    >
      <button
        type="button"
        onClick={onPrevious}
        disabled={!hasPrevious}
        className={btn}
        aria-label="Página anterior"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Anterior
      </button>

      <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
        Página {currentPage} de {totalPages}
      </span>

      <button
        type="button"
        onClick={onNext}
        disabled={!hasNext}
        className={btn}
        aria-label="Próxima página"
      >
        Próxima
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
}