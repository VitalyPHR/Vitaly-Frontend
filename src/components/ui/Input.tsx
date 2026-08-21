// src/components/ui/Input.tsx
import { type ComponentProps, forwardRef } from 'react';

interface InputProps extends ComponentProps<'input'> {
  label?: string;
  /** Mensagem exibida quando o valor do campo é inválido. */
  error?: string;
  /** Texto auxiliar exibido quando não existe erro. */
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, error, helperText, className = '', ...props }, ref) => {
    const messageId = id ? `${id}-message` : undefined;
    const borderClass = error ? 'border-sos focus:ring-sos' : 'border-border-subtle';

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-text-main">
            {label}
          </label>
        )}

        <input
          id={id}
          ref={ref}
          aria-describedby={messageId}
          aria-invalid={Boolean(error)}
          className={`h-12 w-full rounded-xl border bg-surface-bg px-4 text-base text-text-main placeholder:text-text-muted focus:border-transparent focus:outline-none focus:ring-2 focus:ring-vitaly-primary transition ${borderClass} ${className}`}
          {...props}
        />

        {error ? (
          // A mensagem fica associada ao input para leitores de tela.
          <p id={messageId} className="mt-1.5 text-sm text-sos" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p id={messageId} className="mt-1.5 text-sm text-text-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);