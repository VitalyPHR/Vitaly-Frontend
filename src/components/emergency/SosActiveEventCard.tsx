import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from 'lucide-react';

import { SosResolveDialog } from './SosResolveDialog';
import type { SosEvent, SosStatus } from '@/types';

const STATUS_LABEL: Record<SosStatus, string> = {
  ALERTA_DISPARADO: 'Alerta disparado',
  SOCORRO_A_CAMINHO: 'Socorro a caminho',
  RESOLVIDO: 'Resolvido',
  FALSO_ALARME: 'Falso alarme',
};

function relativeTime(iso: string): string {
  const diffMin = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (diffMin < 1) return 'agora';
  if (diffMin < 60) return `há ${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `há ${h}h`;
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

interface SosActiveEventCardProps {
  event: SosEvent;
}

export function SosActiveEventCard({ event }: SosActiveEventCardProps) {
  const [resolveOpen, setResolveOpen] = useState(false);

  const isOnTheWay = event.status === 'SOCORRO_A_CAMINHO';
  const total = event.notifications.length;
  const delivered = event.notifications.filter(
    (n) => n.delivery_status === 'ENTREGUE' || n.delivery_status === 'ENVIADO',
  ).length;
  const failed = event.notifications.filter(
    (n) => n.delivery_status === 'FALHOU',
  ).length;

  const hasLocation = event.latitude && event.longitude;
  const mapLink = hasLocation
    ? `https://www.google.com/maps?q=${event.latitude},${event.longitude}`
    : null;

  const tone = isOnTheWay
    ? 'border-blue-300 bg-blue-50/70'
    : 'border-[var(--color-sos)]/40 bg-[var(--color-critical-bg)]';
  const iconTone = isOnTheWay
    ? 'bg-blue-600 text-white'
    : 'bg-[var(--color-sos)] text-white';

  return (
    <>
      <div className={`overflow-hidden rounded-2xl border-2 ${tone}`}>
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-white/40 bg-white/60 px-4 py-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
          >
            {isOnTheWay ? (
              <Truck className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[var(--color-text-main)]">
              {STATUS_LABEL[event.status]}
            </p>
            <p className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
              <Clock className="h-3 w-3" />
              {relativeTime(event.event_datetime)}
            </p>
          </div>
        </div>

        {/* Corpo */}
        <div className="space-y-3 p-4">
          {/* Localização */}
          {mapLink && (
            <a
              href={mapLink}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-sm transition hover:bg-white"
            >
              <span className="flex items-center gap-2 font-semibold text-[var(--color-text-main)]">
                <MapPin className="h-4 w-4 text-[var(--color-sos)]" />
                Ver localização no mapa
              </span>
              <ExternalLink className="h-4 w-4 text-[var(--color-text-muted)]" />
            </a>
          )}

          {/* Contatos notificados */}
          {total > 0 && (
            <div className="rounded-xl bg-white/80 px-3 py-2">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
                <MessageCircle className="h-3.5 w-3.5" />
                Contatos notificados ({delivered}/{total})
              </p>
              <ul className="mt-2 space-y-1.5">
                {event.notifications.map((n) => (
                  <li
                    key={n.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="truncate font-medium text-[var(--color-text-main)]">
                      {n.contact_name ?? 'Contato'}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        n.delivery_status === 'FALHOU'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {n.delivery_status === 'FALHOU' ? 'Falhou' : 'Enviado'}
                    </span>
                  </li>
                ))}
              </ul>
              {failed > 0 && (
                <p className="mt-2 text-[11px] text-[var(--color-sos)]">
                  ⚠ {failed} notificaç{failed === 1 ? 'ão falhou' : 'ões falharam'}. Tente ligar
                  diretamente para os contatos.
                </p>
              )}
            </div>
          )}

          {total === 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <AlertTriangle className="mb-1 inline h-3.5 w-3.5" /> Este perfil não tem
              contatos de emergência cadastrados.
            </div>
          )}

          {/* Atalhos de ligação rápida */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href="tel:192"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              <Phone className="h-3.5 w-3.5" />
              SAMU 192
            </a>
            <a
              href="tel:193"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-orange-700"
            >
              <Phone className="h-3.5 w-3.5" />
              Bombeiros 193
            </a>
          </div>

          {/* Ação de atualizar status */}
          <button
            type="button"
            onClick={() => setResolveOpen(true)}
            className="
              w-full rounded-xl border border-[var(--color-border-subtle)]
              bg-white px-4 py-3 text-sm font-semibold text-[var(--color-text-main)]
              transition hover:border-[var(--color-vitaly-border)]
              hover:bg-[var(--color-vitaly-light)]/40
            "
          >
            Atualizar status
          </button>
        </div>
      </div>

      {resolveOpen && (
        <SosResolveDialog event={event} onClose={() => setResolveOpen(false)} />
      )}
    </>
  );
}