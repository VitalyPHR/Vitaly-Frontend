import { AlertTriangle, ShieldCheck } from 'lucide-react';

import { EmergencyTab } from '@/components/caregiver/tabs/EmergencyTab';
import { useProfile } from '@/hooks/useProfile';

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vitaly-primary';

export function EmergencyProfilePage() {
  const { activeProfile } = useProfile();

  if (!activeProfile) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border-subtle bg-surface-card p-8 text-sm text-text-muted"
      >
        Carregando perfil crítico…
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4 text-text-main">
      <header className="page-heading flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-6">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-vitaly-primary">
            Segurança e emergência
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Perfil crítico
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-text-muted">
            Mantenha as informações essenciais de {activeProfile.full_name}{' '}
            atualizadas para orientar socorristas em uma emergência.
          </p>
        </div>

        <div
          className={`emergency-info-note flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${focus}`}
          role="note"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Visível no QR Code
        </div>
      </header>

      <div
        className="emergency-guidance flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed"
        role="note"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          Informe apenas dados relevantes para atendimento imediato. O QR Code
          compartilha somente as informações deste perfil e os contatos de
          emergência cadastrados.
        </p>
      </div>

      <EmergencyTab profileId={activeProfile.id} />
    </div>
  );
}
