import { Package, PackageX, AlertCircle, MinusCircle } from 'lucide-react';
import type { TreatmentStockStatus } from '@/types';

const CONFIG: Record<
  TreatmentStockStatus,
  { label: string; className: string; Icon: typeof Package }
> = {
  estoque_ok: {
    label: 'Estoque OK',
    className: 'badge-success border-transparent',
    Icon: Package,
  },
  estoque_baixo: {
    label: 'Estoque baixo',
    className: 'badge-warning border-transparent',
    Icon: AlertCircle,
  },
  esgotado: {
    label: 'Esgotado',
    className: 'badge-critical border-transparent',
    Icon: PackageX,
  },
  sem_controle: {
    label: 'Sem controle',
    className:
      'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)] border-[var(--color-border-subtle)]',
    Icon: MinusCircle,
  },
};

interface StockBadgeProps {
  status: TreatmentStockStatus;
  remaining?: number | null;
}

export function StockBadge({ status, remaining }: StockBadgeProps) {
  const { label, className, Icon } = CONFIG[status];
  const text =
    remaining != null && status !== 'sem_controle'
      ? `${remaining} restantes`
      : label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${className}`}
    >
      <Icon
        className="h-3.5 w-3.5 shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {text}
    </span>
  );
}
