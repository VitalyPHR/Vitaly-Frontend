import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  UserCircle,
} from 'lucide-react';

import { useProfile } from '@/hooks/useProfile';
import { useSosEvents, partitionSosEvents } from '@/hooks/useSos';
import { SosTriggerButton } from '@/components/emergency/SosTriggerButton';
import { SosActiveEventCard } from '@/components/emergency/SosActiveEventCard';
import { SosEventHistory } from '@/components/emergency/SosEventHistory';
import type { SosEvent } from '@/types';

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lower = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((w, i) => {
      const l = w.toLocaleLowerCase('pt-BR');
      if (i > 0 && lower.has(l)) return l;
      return l.charAt(0).toLocaleUpperCase('pt-BR') + l.slice(1);
    })
    .join(' ');
}

export function EmergencySosPage() {
  const { activeProfile } = useProfile();
  const { data: events, isLoading } = useSosEvents(activeProfile?.id);
  const { active, history } = partitionSosEvents(events);

  const [feedback, setFeedback] = useState<string | null>(null);

  if (!activeProfile) {
    return (
      <div className="clinical-panel flex flex-col items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-6 py-10 text-center">
        <UserCircle className="h-10 w-10 text-vitaly-primary" />
        <h2 className="text-base font-semibold tracking-tight text-text-main">
          Selecione um perfil
        </h2>
        <p className="max-w-sm text-xs leading-relaxed text-text-muted sm:text-sm">
          Escolha um perfil no topo da tela para acionar o SOS.
        </p>
      </div>
    );
  }

  const handleTriggered = (event: SosEvent) => {
    setFeedback(
      `SOS acionado. ${event.notifications.length} contato${
        event.notifications.length === 1 ? '' : 's'
      } sendo notificado${event.notifications.length === 1 ? '' : 's'}.`,
    );
    window.setTimeout(() => setFeedback(null), 6000);
  };

  return (
    <div className="space-y-6 pb-6 text-text-main">
      {/* Header */}
      <header className="page-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            SOS Emergência
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-muted">
            Acione ajuda rapidamente para{' '}
            <strong className="font-semibold capitalize text-text-main">
              {formatDisplayName(activeProfile.full_name)}
            </strong>
            . Seus contatos de emergência são notificados imediatamente com
            sua localização.
          </p>
        </div>
      </header>

      {/* Feedback de trigger */}
      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Eventos ativos */}
      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-surface-card" />
      ) : active.length > 0 ? (
        <section className="space-y-3">
          {active.map((event) => (
            <SosActiveEventCard key={event.id} event={event} />
          ))}
        </section>
      ) : (
        <section>
          <SosTriggerButton
            profileId={activeProfile.id}
            profileName={formatDisplayName(activeProfile.full_name)}
            onTriggered={handleTriggered}
          />
        </section>
      )}

      {/* Info: o que acontece */}
      <section className="rounded-xl border border-border-subtle bg-surface-card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-text-main">
          <Info className="h-4 w-4 text-vitaly-primary" />
          O que acontece ao acionar?
        </h2>
        <ul className="space-y-2 text-sm text-text-muted">
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-vitaly-primary" />
            Sua localização é enviada aos contatos cadastrados
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-vitaly-primary" />
            Contatos de emergência recebem SMS e/ou e-mail com dados essenciais
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-vitaly-primary" />
            Se for engano, marque como <strong>Falso alarme</strong> na tela do evento
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-vitaly-primary" />
            O Vitaly <strong>não substitui</strong> o SAMU (192) nem Bombeiros (193)
          </li>
        </ul>
      </section>

      {/* Histórico */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-text-main">
          <Clock className="h-4 w-4 text-text-muted" />
          Histórico de eventos
        </h2>
        {isLoading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-surface-card" />
        ) : (
          <SosEventHistory events={history} />
        )}
      </section>

      {/* Aviso legal */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
        <p className="font-bold">
          <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />
          Em emergência real, ligue para o SAMU (192)
        </p>
        <p className="mt-1">
          O SOS do Vitaly notifica <strong>seus contatos pessoais</strong>. Para
          atendimento médico imediato, acione os serviços públicos de emergência.
        </p>
      </div>
    </div>
  );
}