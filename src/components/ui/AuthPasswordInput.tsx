import { useState, forwardRef, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface AuthPasswordInputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
}

/**
 * Input de senha leve e acessível com alternância de visibilidade.
 */
export const AuthPasswordInput = forwardRef<
  HTMLInputElement,
  AuthPasswordInputProps
>(({ label, id, error, className = '', ...props }, ref) => {
  const [show, setShow] = useState(false);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          ref={ref}
          type={show ? 'text' : 'password'}
          className={`
            h-11 w-full rounded-xl px-3.5 pr-11 text-sm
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
        <button
          type="button"
          aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setShow((prev) => !prev)}
          className="
            absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2
            cursor-pointer items-center justify-center rounded-lg
            text-slate-400 transition hover:bg-slate-100 hover:text-slate-700
          "
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <small className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </small>
      )}
    </div>
  );
});
AuthPasswordInput.displayName = 'AuthPasswordInput';
