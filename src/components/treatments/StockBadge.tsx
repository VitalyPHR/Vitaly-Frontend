import { Package, PackageX, AlertCircle, MinusCircle } from 'lucide-react';
import type { TreatmentStockStatus } from '@/types';

const CONFIG: Record<
  TreatmentStockStatus,
  { label: string; className: string; Icon: typeof Package }
> = {
  estoque_ok: {
    label: 'Estoque OK',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: Package,
  },
  estoque_baixo: {
    label: 'Estoque baixo',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: AlertCircle,
  },
  esgotado: {
    label: 'Esgotado',
    className: 'bg-red-50 text-red-700 border-red-200',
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
