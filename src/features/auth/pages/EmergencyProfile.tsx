import { EmergencyTab } from '@/components/caregiver/tabs/EmergencyTab';
import { useProfile } from '@/hooks/useProfile';

function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  const lowerPrepositions = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('pt-BR');
      if (index > 0 && lowerPrepositions.has(lower)) return lower;
      return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
    })
    .join(' ');
}

export function EmergencyProfilePage() {
  const { activeProfile } = useProfile();

  if (!activeProfile) {
    return (
      <div
        role="status"
        className="rounded-xl border border-border-subtle bg-surface-card p-8 text-sm text-text-muted"
      >
        Carregando perfil crítico…
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6 text-text-main">
      <header className="page-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Perfil crítico
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-muted">
            Mantenha as informações essenciais de{' '}
            <strong className="font-semibold capitalize text-text-main">
              {formatDisplayName(activeProfile.full_name)}
            </strong>{' '}
            atualizadas para orientar socorristas em uma emergência.
          </p>
        </div>

        <div
          className="emergency-info-note rounded-lg border px-3 py-1.5 text-xs font-semibold"
          role="note"
        >
          Visível no QR Code
        </div>
      </header>

      <div
        className="emergency-guidance rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm"
        role="note"
      >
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
