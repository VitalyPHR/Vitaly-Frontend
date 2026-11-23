import { useState } from 'react';
import {
  AlertTriangle,
  Heart,
  Loader2,
  MapPin,
  ShieldAlert,
} from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import {
  buttonRowClass,
  secondaryButtonClass,
} from '@/components/ui/formStyles';
import { useTriggerSos } from '@/hooks/useSos';
import type { SosEvent } from '@/types';

interface SosTriggerButtonProps {
  profileId: string;
  profileName: string;
  onTriggered?: (event: SosEvent) => void;
}

async function getLocation(): Promise<{
  lat: string;
  lng: string;
  accuracy: number;
} | null> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return null;
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude.toFixed(8),
          lng: pos.coords.longitude.toFixed(8),
          accuracy: Math.round(pos.coords.accuracy),
        }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8_000, maximumAge: 0 },
    );
  });
}

export function SosTriggerButton({
  profileId,
  profileName,
  onTriggered,
}: SosTriggerButtonProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<'idle' | 'locating' | 'sending'>('idle');

  const trigger = useTriggerSos();

  const handleOpen = () => {
    setError(null);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setError(null);
    setStage('locating');
    const loc = await getLocation();
    setStage('sending');

    try {
      const event = await trigger.mutateAsync({
        profile_id: profileId,
        trigger_source: 'APP_BUTTON',
        latitude: loc?.lat ?? null,
        longitude: loc?.lng ?? null,
        accuracy_meters: loc?.accuracy ?? null,
      });
      setConfirmOpen(false);
      setStage('idle');
      onTriggered?.(event);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail ?? 'Não foi possível acionar o SOS. Tente novamente.';
      setError(msg);
      setStage('idle');
    }
  };

  const isWorking = stage !== 'idle';
  const stageLabel =
    stage === 'locating'
      ? 'Obtendo localização…'
      : stage === 'sending'
      ? 'Acionando socorro…'
      : '';

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        disabled={isWorking}
        className="
          group relative flex w-full flex-col items-center gap-3
          overflow-hidden rounded-3xl
          bg-gradient-to-br from-[var(--color-sos)] to-[var(--color-sos-hover)]
          px-6 py-10 text-white shadow-xl transition
          hover:shadow-2xl hover:brightness-110
          active:scale-[0.99]
          focus-visible:outline-2 focus-visible:outline-offset-4
          focus-visible:outline-[var(--color-sos)]
          disabled:cursor-wait disabled:opacity-80
        "
      >
        <span className="pointer-events-none absolute inset-0 opacity-10">
          <span className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white" />
          <span className="absolute -bottom-12 -left-8 h-48 w-48 rounded-full bg-white" />
        </span>

        <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white/20 ring-4 ring-white/30">
          {isWorking ? (
            <Loader2 className="h-10 w-10 animate-spin" />
          ) : (
            <ShieldAlert className="h-10 w-10" strokeWidth={2.5} />
          )}
        </span>

        <span className="relative text-center">
          <span className="block text-2xl font-black tracking-tight sm:text-3xl">
            {isWorking ? stageLabel : 'Acionar SOS'}
          </span>
          <span className="mt-1 block text-sm font-medium text-white/85">
            {isWorking
              ? 'Aguarde…'
              : 'Notifica contatos e serviços de emergência'}
          </span>
        </span>
      </button>

      {/* Confirmação */}
      <Modal
        isOpen={confirmOpen}
        onClose={() => !isWorking && setConfirmOpen(false)}
        title="Confirmar acionamento do SOS?"
        description={`Você está prestes a notificar os contatos de emergência de ${profileName}.`}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--color-sos)]/30 bg-[var(--color-critical-bg)] p-4">
            <p className="flex items-start gap-2 text-sm font-semibold text-[var(--color-sos)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Só use em emergência real
            </p>
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-text-main)]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                Sua localização será compartilhada com os contatos
              </li>
              <li className="flex items-start gap-2">
                <Heart className="mt-0.5 h-4 w-4 shrink-0" />
                Os contatos cadastrados serão notificados
              </li>
              <li className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                Se foi engano, você poderá marcar como &quot;Falso alarme&quot;
              </li>
            </ul>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[var(--color-sos)]">
              {error}
            </div>
          )}

          <div className={buttonRowClass}>
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              disabled={isWorking}
              className={secondaryButtonClass}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isWorking}
              className="
                flex flex-1 items-center justify-center gap-2 rounded-xl
                bg-[var(--color-sos)] px-4 py-3 text-sm font-bold text-white
                transition hover:bg-[var(--color-sos-hover)]
                disabled:cursor-wait disabled:opacity-60
              "
            >
              {isWorking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {stageLabel}
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  Sim, acionar socorro
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}