import { QrCode, Download, ExternalLink } from 'lucide-react';
import { useState } from 'react';

import { emergencyService } from '@/services/emergencyService';
import { useEmergencyProfile } from '@/hooks/useEmergency';

interface EmergencyQrCardProps {
  profileId: string;
}

export function EmergencyQrCard({ profileId }: EmergencyQrCardProps) {
  const { data: profile } = useEmergencyProfile(profileId);
  const qrUrl = emergencyService.qrcodeUrl(profileId);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Se o perfil nem tem dados críticos, ainda assim mostra o card
  // mas avisa que o QR não faz sentido sem dados.
  const hasData =
    profile &&
    (profile.blood_type ||
      profile.allergies_list ||
      profile.chronic_conditions_list);

  const handleDownload = async () => {
    setDownloadError(null);
    setIsDownloading(true);

    try {
      const blob = await emergencyService.downloadQrcode(profileId);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `qrcode-${profileId}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      setDownloadError('Não foi possível baixar o QR Code. Tente novamente.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section className="emergency-qr clinical-panel rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
      <div className="flex items-center gap-3 border-b border-[var(--color-border-subtle)] p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
          <QrCode className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-[var(--color-text-main)]">
            QR Code de emergência
          </h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Socorristas acessam o perfil crítico sem precisar de login.
          </p>
        </div>
      </div>

      <div className="emergency-qr-body flex flex-col items-center gap-4 p-5 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-3">
          <img
            src={qrUrl}
            alt="QR Code de emergência"
            className="h-40 w-40 sm:h-44 sm:w-44"
            onError={(e) => {
              // Se falhar o carregamento, mostra um aviso
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement?.classList.add(
                'flex',
                'items-center',
                'justify-center',
                'h-40',
                'w-40',
                'text-xs',
                'text-red-500'
              );
              e.currentTarget.parentElement!.textContent =
                'QR Code indisponível';
            }}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-3 text-sm">
          {!hasData ? (
            <div className="emergency-guidance rounded-xl border p-3 text-sm">
              Preencha o perfil crítico acima antes de mostrar este QR Code para
              um socorrista — sem dados, ele não é útil.
            </div>
          ) : (
            <p className="text-[var(--color-text-muted)]">
              Imprima, salve na tela de bloqueio do celular, ou compartilhe. Ao
              ser escaneado, o socorrista vê apenas as informações críticas —
              nada de exames, receitas ou dados sensíveis além do necessário.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="
                inline-flex items-center gap-2 rounded-xl
                border border-[var(--color-border-subtle)]
                bg-[var(--color-surface-bg)] px-4 py-2
                text-xs font-semibold text-[var(--color-text-main)]
                transition hover:border-[var(--color-vitaly-border)]
                hover:bg-[var(--color-vitaly-light)]/40
                disabled:cursor-wait disabled:opacity-60
              "
            >
              <Download className="h-3.5 w-3.5" />
              {isDownloading ? 'Baixando…' : 'Baixar PNG'}
            </button>

            <a
              href={qrUrl}
              target="_blank"
              rel="noreferrer"
              className="
                inline-flex items-center gap-2 rounded-xl
                border border-[var(--color-border-subtle)]
                bg-[var(--color-surface-bg)] px-4 py-2
                text-xs font-semibold text-[var(--color-text-main)]
                transition hover:border-[var(--color-vitaly-border)]
                hover:bg-[var(--color-vitaly-light)]/40
              "
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Abrir em nova aba
            </a>
          </div>
          {downloadError && (
            <p role="alert" className="text-xs text-red-600">
              {downloadError}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
