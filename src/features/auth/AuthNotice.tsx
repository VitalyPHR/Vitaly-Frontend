import { motion } from 'framer-motion';
import { X } from 'lucide-react';

export type AuthNoticeData = { message: string; type: 'success' | 'error' };

export function AuthNotice({ notice, onDismiss }: {
  notice: AuthNoticeData | null;
  onDismiss: () => void;
}) {
  if (!notice) return null;

  const isError = notice.type === 'error';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`fixed inset-x-4 bottom-6 z-50 flex items-center gap-3 rounded-2xl border
        px-5 py-3.5 text-sm font-medium text-white shadow-2xl sm:left-auto sm:right-6 sm:max-w-sm
        ${isError ? 'border-red-400/30 bg-red-700' : 'border-emerald-400/30 bg-emerald-700'}`}
    >
      <span role={isError ? 'alert' : 'status'} className="min-w-0 flex-1">{notice.message}</span>
      <button
        type="button"
        aria-label="Fechar aviso"
        onClick={onDismiss}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
