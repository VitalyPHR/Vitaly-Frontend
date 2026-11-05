import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useLocation } from 'react-router-dom';

import { DrawerContent } from './DrawerContent';

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function AppDrawer({ open, onClose }: AppDrawerProps) {
  const location = useLocation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] lg:hidden"
            aria-hidden
          />

          <motion.aside
            key="panel"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu principal"
            className="
              fixed inset-y-0 left-0 z-50 flex w-[85%] max-w-xs flex-col
              bg-[var(--color-surface-card)] shadow-2xl
              lg:hidden
            "
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar menu"
              className="
                absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center
                rounded-xl text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-card)] hover:text-[var(--color-text-main)]
              "
            >
              <X className="h-5 w-5" />
            </button>

            <DrawerContent variant="mobile" onNavigate={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
