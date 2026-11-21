import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  MapPin,
} from 'lucide-react';

import type { SosEvent, SosStatus } from '@/types';

const STATUS_META: Record<
  Exclude<SosStatus, 'ALERTA_DISPARADO' | 'SOCORRO_A_CAMINHO'>,
  { label: string; tone: string; Icon: typeof CheckCircle2 }
> = {
  RESOLVIDO: {
    label: 'Resolvido',
    tone: 'bg-emerald-50 text-emerald-700',
    Icon: CheckCircle2,
  },
  FALSO_ALARME: {
    label: 'Falso alarme',
    tone: 'bg-amber-50 text-amber-800',
    Icon: AlertTriangle,
  },
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

interface SosEventHistoryProps {
  events: SosEvent[];
}

export function SosEventHistory({ events }: SosEventHistoryProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-6 py-8 text-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          Nenhum evento SOS no histórico.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {events.map((event) => {
        const meta =
          event.status === 'RESOLVIDO' || event.status === 'FALSO_ALARME'
            ? STATUS_META[event.status]
            : STATUS_META.RESOLVIDO;
        const Icon = meta.Icon;
        const hasLocation = event.latitude && event.longitude;

        return (
          <li
            key={event.id}
            className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-3"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.tone}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--color-text-main)]">
                    {meta.label}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                    <Calendar className="h-3 w-3" />
                    {formatDateTime(event.event_datetime)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {event.notifications.length} contato
                  {event.notifications.length === 1 ? '' : 's'} notificado
                  {event.notifications.length === 1 ? '' : 's'}
                  {event.resolved_by_email && (
                    <> · resolvido por {event.resolved_by_email}</>
                  )}
                </p>

                {hasLocation && (
                  <a
                    href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-vitaly-primary)] hover:underline"
                  >
                    <MapPin className="h-3 w-3" />
                    Ver no mapa
                    <ChevronRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}