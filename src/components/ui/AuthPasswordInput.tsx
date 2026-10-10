import { useState, forwardRef, type ComponentProps } from 'react';
import { Icon } from '@/components/Icons';

interface AuthPasswordInputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
}

/**
 * Input de senha com botão "olho" para alternar visibilidade.
 * Mesmo estilo glass do AuthInput.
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
          className="mb-1.5 block text-sm font-semibold text-white"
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
            h-12 w-full rounded-xl px-4 pr-12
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
        <button
          type="button"
          aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setShow((prev) => !prev)}
          className="
            absolute right-3 top-1/2 -translate-y-1/2 p-2
            text-white/60 transition hover:text-white cursor-pointer
          "
        >
          <Icon name={show ? 'eye' : 'eyeSlash'} />
        </button>
      </div>
      {error && (
        <small className="mt-1 block text-xs text-red-300">{error}</small>
      )}
    </div>
  );
});
AuthPasswordInput.displayName = 'AuthPasswordInput';