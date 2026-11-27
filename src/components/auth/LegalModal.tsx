import { useEffect, useState, type UIEvent } from 'react';
import { TermsContent } from './TermsContent';
import { PrivacyContent } from './PrivacyContent';

export type LegalDocument = 'terms' | 'privacy';

interface LegalModalProps {
  isOpen: boolean;
  document: LegalDocument | null;
  onClose: () => void;
  onAccept: () => void;
}

const META: Record<LegalDocument, { title: string; version: string }> = {
  terms: { title: 'Termos de Uso — VITALY', version: 'v1.2 · 28/08/2026' },
  privacy: { title: 'Política de Privacidade — VITALY', version: 'v1.4 · 28/08/2026' },
};

/** Distância (px) do fim considerada "chegou no final". */
const BOTTOM_THRESHOLD = 32;

export function LegalModal({
  isOpen,
  document: doc,
  onClose,
  onAccept,
}: LegalModalProps) {
  if (!isOpen || !doc) return null;
  return <LegalModalContent key={doc} doc={doc} onClose={onClose} onAccept={onAccept} />;
}

function LegalModalContent({
  doc, onClose, onAccept,
}: Pick<LegalModalProps, 'onClose' | 'onAccept'> & { doc: LegalDocument }) {
  const [reachedBottom, setReachedBottom] = useState(false);

  // ESC fecha + trava o scroll da página de trás
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    if (reachedBottom) return;
    const el = e.currentTarget;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom <= BOTTOM_THRESHOLD) setReachedBottom(true);
  };

  const meta = META[doc];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      <div
        className="flex h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-slate-800 sm:text-lg">
              {meta.title}
            </h2>
            <p className="text-xs text-slate-400">{meta.version}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Corpo (scrollável) */}
        <div
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-6 py-6"
        >
          {doc === 'terms' ? <TermsContent /> : <PrivacyContent />}
        </div>

        {/* Rodapé */}
        <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              {reachedBottom
                ? '✓ Você leu o documento completo.'
                : 'Role até o final para habilitar o botão.'}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={onAccept}
                disabled={!reachedBottom}
                className="cursor-pointer rounded-xl bg-[#147d72] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0e5951] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Li e aceito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
