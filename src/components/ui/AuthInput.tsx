import { type ComponentProps, forwardRef } from 'react';

interface AuthInputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
}

/**
 * Input com estilo "glass" para páginas de autenticação (fundo escuro).
 * - Texto, label e placeholder em branco
 * - Focus com anel ciano
 */
export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, id, error, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-semibold text-white"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`
          h-12 w-full rounded-xl px-4
          border border-white/20 bg-white/10
          text-white placeholder:text-white/50
          transition
          focus:border-cyan-300/60 focus:bg-white/20
          focus:outline-none focus:ring-2 focus:ring-cyan-300
          ${error ? 'border-red-400' : ''}
          ${className}
        `}
        {...props}
      />
      {error && (
        <small className="mt-1 block text-xs text-red-300">{error}</small>
      )}
    </div>
  ),
);
AuthInput.displayName = 'AuthInput';