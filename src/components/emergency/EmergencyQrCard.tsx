import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { QrCode, Download, ExternalLink, Maximize2 } from 'lucide-react';

import {
  type CriticalProfileSnapshot,
  encodeCriticalProfileSnapshot,
} from '@/components/emergency/EmergencyCriticalCardView';
import {
  useEmergencyContacts,
  useEmergencyProfile,
} from '@/hooks/useEmergency';
import { useProfile } from '@/hooks/useProfile';
import { useTreatments } from '@/hooks/useTreatments';
import { ROUTE_PATHS } from '@/routes/routePaths';
import {
  generateQrMatrix,
  qrMatrixToPngDataUrl,
} from '@/utils/qrCodeGenerator';
import { medicationDisplayName } from '@/utils/treatmentHelpers';

interface EmergencyQrCardProps {
  profileId: string;
}

export function EmergencyQrCard({ profileId }: EmergencyQrCardProps) {
  const { activeProfile } = useProfile();
  const { data: profile } = useEmergencyProfile(profileId);
  const { data: contacts = [] } = useEmergencyContacts(profileId);
  const { data: activeTreatments = [] } = useTreatments(profileId, {
    status: 'ATIVO',
  });

  const snapshot = useMemo<CriticalProfileSnapshot>(() => {
    const activeMedsFallback =
      activeTreatments.length > 0
        ? activeTreatments
            .map((t) => `${medicationDisplayName(t)} (${t.dosage_instruction})`)
            .join(', ')
        : '';

    const rawContacts =
      contacts.length > 0 ? contacts : (profile?.contacts ?? []);

    return {
      n: activeProfile?.full_name || 'Paciente Vitaly',
      bt: profile?.blood_type || 'DESCONHECIDO',
      od: profile?.is_organ_donor ?? null,
      w: profile?.weight_kg ?? null,
      al: profile?.allergies_list || '',
      cc: profile?.chronic_conditions_list || '',
      cm: profile?.continuous_medications?.trim() || activeMedsFallback,
      sh: profile?.surgical_history || '',
      nt: profile?.additional_notes || '',
      ct: rawContacts.slice(0, 4).map((c) => ({
        n: c.contact_name || 'Contato',
        r: c.relationship || '',
        p: c.phone_number || c.phone_secondary || '',
        pr: c.priority_order === 1,
      })),
      u: profile?.last_updated_at || new Date().toISOString(),
    };
  }, [activeProfile, profile, contacts, activeTreatments]);

  const publicCardPath = useMemo(() => {
    const encoded = encodeCriticalProfileSnapshot(snapshot);
    return `${ROUTE_PATHS.EMERGENCY_PUBLIC_CARD}?d=${encodeURIComponent(
      encoded
    )}`;
  }, [snapshot]);

  const publicCardFullUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://vitaly.app';
    return `${origin}${publicCardPath}`;
  }, [publicCardPath]);

  const qrMatrix = useMemo(() => {
    try {
      return generateQrMatrix(publicCardFullUrl);
    } catch {
      return [];
    }
  }, [publicCardFullUrl]);

  const hasData = Boolean(
    profile &&
      ((profile.blood_type && profile.blood_type !== 'DESCONHECIDO') ||
        profile.allergies_list ||
        profile.chronic_conditions_list ||
        profile.continuous_medications)
  );

  const handleDownload = () => {
    if (!qrMatrix.length) return;
    const dataUrl = qrMatrixToPngDataUrl(qrMatrix, {
      size: 640,
      marginModules: 4,
      title: `VITALY • ${snapshot.n.toUpperCase()}`,
      subtitle: 'Escaneie para visualizar a Ficha Medica Critica',
    });
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `qrcode-emergencia-${profileId}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const matrixSize = qrMatrix.length;
  const quietZone = 3;
  const viewBoxSize = matrixSize + quietZone * 2;

  return (
    <section className="emergency-qr clinical-panel rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-vitaly-light)] text-[var(--color-vitaly-primary)]">
            <QrCode className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[var(--color-text-main)]">
              QR Code de emergência
            </h2>
            <p className="text-xs text-[var(--color-text-muted)]">
              Socorristas acessam o perfil crítico instantaneamente ao escanear.
            </p>
          </div>
        </div>

        <Link
          to={ROUTE_PATHS.EMERGENCY_QRCODE}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-vitaly-primary)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--color-vitaly-hover)]"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Abrir Página Completa do QR Code
        </Link>
      </div>

      <div className="emergency-qr-body flex flex-col items-center gap-5 p-5 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-3 shadow-2xs">
          {matrixSize > 0 ? (
            <svg
              viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
              shapeRendering="crispEdges"
              role="img"
              aria-label="QR Code de emergência"
              className="h-40 w-40 sm:h-44 sm:w-44"
            >
              <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
              {qrMatrix.map((row, rIdx) =>
                row.map((cell, cIdx) =>
                  cell ? (
                    <rect
                      key={`${rIdx}-${cIdx}`}
                      x={cIdx + quietZone}
                      y={rIdx + quietZone}
                      width={1}
                      height={1}
                      fill="#0F172A"
                    />
                  ) : null
                )
              )}
            </svg>
          ) : (
            <div className="flex h-40 w-40 items-center justify-center text-xs text-slate-400">
              Gerando QR…
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3 text-sm">
          {!hasData ? (
            <div className="emergency-guidance rounded-xl border p-3 text-sm">
              Preencha e salve o perfil crítico acima para que seu QR Code
              contenha tipo sanguíneo, alergias e condições médicas completas.
            </div>
          ) : (
            <p className="text-[var(--color-text-muted)]">
              Imprima, salve na tela de bloqueio do celular, ou compartilhe. Ao
              ser escaneado, o socorrista vê a Ficha Médica Crítica completa com
              alergias, medicações em uso e botões de ligação rápida para seus
              contatos de emergência.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-4 py-2 text-xs font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40"
            >
              <Download className="h-3.5 w-3.5" />
              Baixar PNG
            </button>

            <Link
              to={publicCardPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-4 py-2 text-xs font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Visualizar Ficha do Socorrista
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
