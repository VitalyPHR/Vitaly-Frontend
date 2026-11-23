import { useParams } from 'react-router-dom';
import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';

import { usePublicEmergency } from '@/hooks/usePublicEmergency';
import { EmergencyPublicContent } from '@/components/emergency/EmergencyPublicContent';

export function PublicEmergencyPage() {
  const { token } = useParams<{ token: string }>();
  const query = usePublicEmergency(token);

  if (query.isLoading) return <Loading />;
  if (query.isError || !query.data) return <ErrorState />;

  return (
    <main className="min-h-screen bg-[var(--color-surface-bg)]">
      <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        <EmergencyPublicContent data={query.data} publicToken={token} />
      </div>
    </main>
  );
}

function Loading() {
  return (
    <main className="min-h-screen bg-[var(--color-surface-bg)]">
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-10">
        <div className="h-24 animate-pulse rounded-2xl bg-[var(--color-critical-bg)]" />
        <div className="h-16 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
        <div className="h-32 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
        <div className="h-24 animate-pulse rounded-2xl bg-[var(--color-surface-card)]" />
      </div>
    </main>
  );
}

function ErrorState() {
  return (
    <main className="min-h-screen bg-[var(--color-surface-bg)]">
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-critical-bg)] text-[var(--color-sos)]">
          <ShieldAlert className="h-8 w-8" />
        </span>
        <h1 className="text-xl font-bold text-[var(--color-text-main)]">
          Ficha não encontrada
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          O QR Code pode ter expirado, sido revogado ou o link está incorreto.
        </p>

        <div className="mt-6 rounded-xl border border-[var(--color-sos)]/30 bg-[var(--color-critical-bg)] p-4 text-left">
          <p className="flex items-center gap-2 text-sm font-bold text-[var(--color-sos)]">
            <AlertTriangle className="h-4 w-4" />
            Em caso de emergência real
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-main)]">
            Ligue imediatamente para o SAMU (192) ou Bombeiros (193).
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href="tel:192"
              className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-bold text-white"
            >
              SAMU · 192
            </a>
            <a
              href="tel:193"
              className="rounded-xl bg-orange-600 px-4 py-3 text-center text-sm font-bold text-white"
            >
              Bombeiros · 193
            </a>
          </div>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[var(--color-text-muted)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Vitaly · Prontuário Digital
        </p>
      </div>
    </main>
  );
}