import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Truck } from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import {
  buttonRowClass,
  secondaryButtonClass,
} from '@/components/ui/formStyles';
import { useResolveSos } from '@/hooks/useSos';
import type { SosEvent } from '@/types';

interface SosResolveDialogProps {
  event: SosEvent;
  onClose: () => void;
}

type ResolveAction = 'SOCORRO_A_CAMINHO' | 'RESOLVIDO' | 'FALSO_ALARME';

const OPTIONS: {
  value: ResolveAction;
  label: string;
  description: string;
  tone: string;
  Icon: typeof CheckCircle2;
}[] = [
  {
    value: 'SOCORRO_A_CAMINHO',
    label: 'Socorro a caminho',
    description: 'Alguém já está indo ajudar.',
    tone: 'border-blue-300 bg-blue-50 text-blue-800',
    Icon: Truck,
  },
  {
    value: 'RESOLVIDO',
    label: 'Resolvido',
    description: 'A situação foi resolvida com segurança.',
    tone: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    Icon: CheckCircle2,
  },
  {
    value: 'FALSO_ALARME',
    label: 'Falso alarme',
    description: 'Foi um acionamento por engano.',
    tone: 'border-amber-300 bg-amber-50 text-amber-800',
    Icon: AlertTriangle,
  },
];

export function SosResolveDialog({ event, onClose }: SosResolveDialogProps) {
  const [selected, setSelected] = useState<ResolveAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resolve = useResolveSos();

  const handleConfirm = async () => {
    if (!selected) return;
    setError(null);

    try {
      await resolve.mutateAsync({ id: event.id, status: selected });
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Erro ao atualizar. Tente novamente.';
      setError(msg);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Atualizar status do SOS"
      description="Informe o que está acontecendo agora."
    >
      <div className="space-y-4">
        <ul className="space-y-2">
          {OPTIONS.map((opt) => {
            const Icon = opt.Icon;
            const isSelected = selected === opt.value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  onClick={() => setSelected(opt.value)}
                  className={`
                    flex w-full items-start gap-3 rounded-xl border-2 p-3 text-left transition
                    ${
                      isSelected
                        ? opt.tone
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-text-main)] hover:border-[var(--color-vitaly-border)]'
                    }
                  `}
                >
                  <span className="mt-0.5 shrink-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">
                      {opt.label}
                    </span>
                    <span className="mt-0.5 block text-xs opacity-80">
                      {opt.description}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[var(--color-sos)]">
            {error}
          </div>
        )}

        <div className={buttonRowClass}>
          <button
            type="button"
            onClick={onClose}
            disabled={resolve.isPending}
            className={secondaryButtonClass}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selected || resolve.isPending}
            className="
              flex flex-1 items-center justify-center gap-2 rounded-xl
              bg-[var(--color-vitaly-primary)] px-4 py-3 text-sm font-bold text-white
              transition hover:bg-[var(--color-vitaly-dark)]
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            {resolve.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando…
              </>
            ) : (
              'Confirmar'
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}