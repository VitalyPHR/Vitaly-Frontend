import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
} from 'lucide-react';

import {
  type CriticalProfileSnapshot,
  EmergencyCriticalCardView,
  encodeCriticalProfileSnapshot,
  formatOfflineQrText,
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

type QrMode = 'url' | 'offline_text';

export function EmergencyQrCodePage() {
  const { activeProfile } = useProfile();
  const profileId = activeProfile?.id;

  const { data: emergencyProfile, isLoading: isLoadingEmergency } =
    useEmergencyProfile(profileId);
  const { data: contacts = [], isLoading: isLoadingContacts } =
    useEmergencyContacts(profileId);
  const { data: activeTreatments = [] } = useTreatments(profileId, {
    status: 'ATIVO',
  });

  const [qrMode, setQrMode] = useState<QrMode>('url');
  const [copied, setCopied] = useState(false);

  // Consolida os dados do Perfil Crítico + Tratamentos Ativos + Contatos de Emergência
  const criticalSnapshot = useMemo<CriticalProfileSnapshot>(() => {
    const activeMedsFallback =
      activeTreatments.length > 0
        ? activeTreatments
            .map((t) => `${medicationDisplayName(t)} (${t.dosage_instruction})`)
            .join(', ')
        : '';

    const continuousMeds =
      emergencyProfile?.continuous_medications?.trim() || activeMedsFallback;

    const rawContacts =
      contacts.length > 0 ? contacts : (emergencyProfile?.contacts ?? []);

    return {
      n: activeProfile?.full_name || 'Paciente Vitaly',
      bt: emergencyProfile?.blood_type || 'DESCONHECIDO',
      od: emergencyProfile?.is_organ_donor ?? null,
      w: emergencyProfile?.weight_kg ?? null,
      al: emergencyProfile?.allergies_list || '',
      cc: emergencyProfile?.chronic_conditions_list || '',
      cm: continuousMeds,
      sh: emergencyProfile?.surgical_history || '',
      nt: emergencyProfile?.additional_notes || '',
      ct: rawContacts.slice(0, 4).map((c) => ({
        n: c.contact_name || 'Contato',
        r: c.relationship || '',
        p: c.phone_number || c.phone_secondary || '',
        pr: c.priority_order === 1,
      })),
      u: emergencyProfile?.last_updated_at || new Date().toISOString(),
    };
  }, [activeProfile, emergencyProfile, contacts, activeTreatments]);

  const encodedSnapshot = useMemo(
    () => encodeCriticalProfileSnapshot(criticalSnapshot),
    [criticalSnapshot]
  );

  const publicCardPath = `${ROUTE_PATHS.EMERGENCY_PUBLIC_CARD}?d=${encodeURIComponent(
    encodedSnapshot
  )}`;

  const publicCardFullUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://vitaly.app';
    return `${origin}${publicCardPath}`;
  }, [publicCardPath]);

  const qrPayload = useMemo(() => {
    if (qrMode === 'offline_text') {
      return formatOfflineQrText(criticalSnapshot);
    }
    return publicCardFullUrl;
  }, [qrMode, criticalSnapshot, publicCardFullUrl]);

  const qrMatrix = useMemo(() => {
    try {
      return generateQrMatrix(qrPayload);
    } catch {
      return generateQrMatrix(publicCardFullUrl.slice(0, 500));
    }
  }, [qrPayload, publicCardFullUrl]);

  const hasCriticalInfo = Boolean(
    (criticalSnapshot.bt && criticalSnapshot.bt !== 'DESCONHECIDO') ||
      criticalSnapshot.al.trim() ||
      criticalSnapshot.cc.trim() ||
      criticalSnapshot.cm.trim() ||
      criticalSnapshot.ct.length > 0
  );

  const handleDownloadPng = () => {
    if (!qrMatrix.length) return;
    const subtitle =
      criticalSnapshot.bt && criticalSnapshot.bt !== 'DESCONHECIDO'
        ? `Tipo Sanguineo: ${criticalSnapshot.bt} • Escaneie em caso de emergencia`
        : 'Escaneie com a camera para abrir a Ficha Critica';

    const dataUrl = qrMatrixToPngDataUrl(qrMatrix, {
      size: 720,
      marginModules: 4,
      title: `VITALY • ${criticalSnapshot.n.toUpperCase()}`,
      subtitle,
    });

    if (!dataUrl) return;
    const link = document.createElement('a');
    const safeName = criticalSnapshot.n
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = dataUrl;
    link.download = `qrcode-emergencia-${safeName || 'paciente'}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicCardFullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!activeProfile || isLoadingEmergency || isLoadingContacts) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-border-subtle bg-surface-card p-6" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl border border-border-subtle bg-surface-card lg:col-span-5" />
          <div className="h-96 animate-pulse rounded-2xl border border-border-subtle bg-surface-card lg:col-span-7" />
        </div>
      </div>
    );
  }

  const matrixSize = qrMatrix.length;
  const quietZone = 4;
  const viewBoxSize = matrixSize + quietZone * 2;

  return (
    <div className="space-y-6 pb-8 text-text-main">
      {/* Page Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-5 print:hidden">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-700">
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            Identificação Médica de Emergência
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            QR Code & Perfil Crítico
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-text-muted">
            Gere o QR Code de emergência de{' '}
            <strong className="font-semibold text-text-main">
              {activeProfile.full_name}
            </strong>
            . Ao ser escaneado, ele exibe imediatamente o Perfil Crítico para
            socorristas e médicos sem exigir senha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={ROUTE_PATHS.EMERGENCY_PROFILE}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 text-sm font-semibold text-text-main shadow-2xs transition hover:border-vitaly-border hover:bg-surface-hover"
          >
            <Edit3 className="h-4 w-4 text-vitaly-primary" aria-hidden="true" />
            Editar Perfil Crítico
          </Link>

          <Link
            to={publicCardPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-vitaly-hover"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Simular Leitura do Socorrista
          </Link>
        </div>
      </header>

      {/* Warning Banner when Critical Profile has very little data */}
      {!hasCriticalInfo && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-4 text-amber-950 print:hidden"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-bold">
                Seu Perfil Crítico ainda possui poucos dados preenchidos
              </p>
              <p className="mt-0.5 text-amber-800">
                Cadastre tipo sanguíneo, alergias graves e contatos de
                emergência para que o QR Code seja completo em um atendimento de
                urgência.
              </p>
            </div>
          </div>
          <Link
            to={ROUTE_PATHS.EMERGENCY_PROFILE}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-700"
          >
            Preencher agora
          </Link>
        </div>
      )}

      {/* Main Two-Column Layout: Left = QR Code Generator Card | Right = Live Critical Profile */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: QR Code Generator & Controls */}
        <section
          aria-label="Gerador de QR Code"
          className="space-y-4 rounded-2xl border border-border-subtle bg-surface-card p-6 shadow-xs lg:col-span-5 lg:sticky lg:top-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-text-main">
                QR Code Pronto para Leitura
              </h2>
              <p className="text-xs text-text-muted">
                Aponte a câmera de qualquer smartphone para testar
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Ativo
            </span>
          </div>

          {/* Mode Selector Tabs */}
          <div
            role="tablist"
            aria-label="Modo de codificação do QR Code"
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-surface-bg p-1 print:hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={qrMode === 'url'}
              onClick={() => setQrMode('url')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                qrMode === 'url'
                  ? 'bg-surface-card text-vitaly-primary shadow-2xs'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              Ficha Digital (Link)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={qrMode === 'offline_text'}
              onClick={() => setQrMode('offline_text')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                qrMode === 'offline_text'
                  ? 'bg-surface-card text-vitaly-primary shadow-2xs'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              Texto Puro Offline
            </button>
          </div>

          {/* High-Contrast QR Code Visual Frame */}
          <div className="flex flex-col items-center rounded-2xl border-2 border-slate-200 bg-white p-5 text-center shadow-inner">
            <div className="mb-2 flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-red-700">
              EMERGÊNCIA MÉDICA • {criticalSnapshot.n}
            </div>

            {matrixSize > 0 ? (
              <div className="w-full max-w-[240px] rounded-xl bg-white p-2">
                <svg
                  viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={`QR Code do perfil crítico de ${criticalSnapshot.n}`}
                  className="h-auto w-full"
                >
                  <rect
                    width={viewBoxSize}
                    height={viewBoxSize}
                    fill="#FFFFFF"
                  />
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
              </div>
            ) : (
              <div className="flex h-56 w-56 items-center justify-center text-xs text-text-muted">
                Gerando QR Code…
              </div>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-800">
              <span className="rounded-md bg-red-100 px-2 py-0.5 text-red-800">
                Sangue: {criticalSnapshot.bt}
              </span>
              {criticalSnapshot.od !== null && (
                <span className="rounded-md bg-teal-100 px-2 py-0.5 text-teal-900">
                  Doador: {criticalSnapshot.od ? 'Sim' : 'Não'}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              {qrMode === 'url'
                ? 'Escaneie com a câmera do celular para abrir a Ficha Médica Crítica'
                : 'Leitura direta de texto em qualquer leitor QR sem precisar de internet'}
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 print:hidden">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-vitaly-primary px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-vitaly-hover"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Baixar PNG (Alta Res.)
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-bg px-4 py-2.5 text-xs font-bold text-text-main transition hover:border-vitaly-border hover:bg-surface-hover"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Imprimir Cartão
            </button>
          </div>

          {/* Copy Shareable Link */}
          <div className="space-y-1.5 pt-1 print:hidden">
            <label
              htmlFor="emergency-public-url"
              className="block text-xs font-semibold text-text-muted"
            >
              Link direto da Ficha Crítica (acesso sem login):
            </label>
            <div className="flex items-center gap-2">
              <input
                id="emergency-public-url"
                type="text"
                readOnly
                value={publicCardFullUrl}
                className="min-w-0 flex-1 rounded-xl border border-border-subtle bg-surface-bg px-3 py-2 text-xs text-text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-card px-3 py-2 text-xs font-semibold text-text-main transition hover:border-vitaly-border hover:bg-surface-hover"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-emerald-600"
                      aria-hidden="true"
                    />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Automatic Sync Notice */}
          <div className="flex items-start gap-2.5 rounded-xl border border-teal-100 bg-teal-50/60 p-3 text-xs text-teal-900 print:hidden">
            <Sparkles
              className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              <strong>Sincronização Inteligente:</strong> Seus medicamentos
              ativos e contatos de emergência são incluídos automaticamente no
              QR Code sempre que você atualiza seu prontuário.
            </p>
          </div>
        </section>

        {/* RIGHT COLUMN: Live Preview of the Critical Profile shown by the QR Code */}
        <section
          aria-label="Visualização do Perfil Crítico exibido pelo QR Code"
          className="space-y-3 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 print:hidden">
            <div>
              <h2 className="text-base font-bold text-text-main">
                O que aparece ao escanear o QR Code
              </h2>
              <p className="text-xs text-text-muted">
                Pré-visualização em tempo real da Ficha Médica Crítica vista
                pelo socorrista
              </p>
            </div>
            <Link
              to={ROUTE_PATHS.EMERGENCY_PROFILE}
              className="text-xs font-semibold text-vitaly-primary hover:underline"
            >
              Alterar informações →
            </Link>
          </div>

          <EmergencyCriticalCardView data={criticalSnapshot} />
        </section>
      </div>
    </div>
  );
}
