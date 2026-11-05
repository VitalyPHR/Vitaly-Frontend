import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  HeartPulse,
  PhoneCall,
  Printer,
  QrCode,
  ShieldAlert,
} from 'lucide-react';

import {
  decodeCriticalProfileSnapshot,
  EmergencyCriticalCardView,
} from '@/components/emergency/EmergencyCriticalCardView';
import { ROUTE_PATHS } from '@/routes/routePaths';

export function EmergencyPublicCardPage() {
  const [searchParams] = useSearchParams();
  const encodedData = searchParams.get('d');

  const snapshot = useMemo(
    () => decodeCriticalProfileSnapshot(encodedData),
    [encodedData]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-6 text-[#0F172A] sm:px-6 lg:py-10">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Top Emergency Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-xs print:hidden">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                Vitaly HealthTech • Acesso Público de Emergência
              </p>
              <h1 className="text-base font-bold text-[#0F172A]">
                Ficha Médica Crítica do Paciente
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="tel:192"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-red-700"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Ligar SAMU (192)
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Imprimir Ficha
            </button>
          </div>
        </header>

        {/* Main Critical Profile View or Fallback */}
        {snapshot ? (
          <EmergencyCriticalCardView data={snapshot} isPublicView />
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-xs">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              QR Code sem dados ou link incompleto
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
              Não foi possível decodificar as informações médicas críticas deste
              link. Caso você seja o titular da conta, gere um novo QR Code no
              painel de emergência.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                to={ROUTE_PATHS.EMERGENCY_QRCODE}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                Ir para Meu QR Code
              </Link>
              <Link
                to={ROUTE_PATHS.LOGIN}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC]"
              >
                Acessar Vitaly
              </Link>
            </div>
          </div>
        )}

        {/* Emergency Numbers Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-3.5 text-xs text-[#64748B] print:hidden">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-red-600" aria-hidden="true" />
            <span>
              Em caso de emergência médica grave, acione imediatamente o serviço
              de resgate local.
            </span>
          </div>
          <div className="flex items-center gap-3 font-semibold text-[#0F172A]">
            <a href="tel:192" className="hover:underline">
              SAMU: 192
            </a>
            <span>•</span>
            <a href="tel:193" className="hover:underline">
              Bombeiros: 193
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

