import { type ComponentProps, forwardRef } from 'react';

interface AuthInputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
}

/**
 * Input leve e acessível para páginas de autenticação.
 * - Superfície clara (#F8FAFC -> #FFFFFF no foco)
 * - Contraste elevado (Slate 900) e anel de foco Teal clínico
 */
export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(
  ({ label, id, error, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`
          h-11 w-full rounded-xl px-3.5 text-sm
          border border-slate-200 bg-slate-50/70
          text-slate-900 placeholder:text-slate-400
          transition
          hover:border-slate-300
          focus:border-[#0f766e] focus:bg-white
          focus:outline-none focus:ring-3 focus:ring-[#0f766e]/15
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : ''}
          ${className}
        `}
        {...props}
      />
      {error && (
        <small className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </small>
      )}
    </div>
  ),
);
AuthInput.displayName = 'AuthInput';
