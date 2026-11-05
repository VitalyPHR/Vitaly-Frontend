import { type ComponentProps } from 'react';

interface AuthButtonProps extends ComponentProps<'button'> {
  /**
   * - `primary`: fundo teal clínico (#0f766e), texto branco
   * - `glass`: superfície clara com borda sutil (para login social e ações secundárias)
   */
  variant?: 'primary' | 'glass';
  isLoading?: boolean;
  loadingText?: string;
}

export function AuthButton({
  variant = 'primary',
  isLoading,
  loadingText = 'Enviando...',
  children,
  className = '',
  disabled,
  ...props
}: AuthButtonProps) {
  const base = `
    flex h-11 w-full items-center justify-center gap-2.5
    rounded-xl px-4 text-sm font-semibold transition
    cursor-pointer
    focus-visible:outline-2 focus-visible:outline-offset-2
    disabled:cursor-not-allowed disabled:opacity-60
  `;

  const variants = {
    primary: `
      bg-[#0f766e] text-white shadow-xs
      hover:bg-[#115e59]
      active:scale-[0.99]
      focus-visible:outline-[#0f766e]
    `,
    glass: `
      border border-slate-200 bg-white text-slate-700 shadow-2xs
      hover:border-slate-300 hover:bg-slate-50
      active:scale-[0.99]
      focus-visible:outline-[#0f766e]
    `,
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? loadingText : children}
    </button>
  );
}
