// src/components/ui/Modal.tsx
import React, { useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div
        className={cn(
          'relative z-10 w-full max-w-lg overflow-hidden rounded-2xl',
          'border border-[var(--color-border-subtle)]',
          'bg-[var(--color-surface-card)] shadow-xl',
          'max-h-[90vh] overflow-y-auto',
          className,
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] p-5 sm:p-6">
            <div className="min-w-0">
              {title && (
                <h3 className="text-lg font-bold text-[var(--color-text-main)] sm:text-xl">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="
                shrink-0 rounded-lg p-2 text-[var(--color-text-muted)]
                transition hover:bg-[var(--color-surface-bg)]
                hover:text-[var(--color-text-main)]
              "
            >
              ✕
            </button>
          </div>
        )}

        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
};