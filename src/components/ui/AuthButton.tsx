import { type ComponentProps } from 'react';

interface AuthButtonProps extends ComponentProps<'button'> {
  /**
   * - `primary`: fundo branco, texto teal — alto contraste
   * - `glass`: fundo translúcido, texto branco — para ações secundárias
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
    flex h-12 w-full items-center justify-center gap-2
    rounded-xl text-sm font-bold transition
    cursor-pointer
    focus-visible:outline-2 focus-visible:outline-offset-2
    disabled:cursor-not-allowed disabled:opacity-60
  `;

  const variants = {
    primary: `
      bg-white text-[#0e7168] shadow-md
      hover:bg-white/90
      active:scale-[0.99]
      focus-visible:outline-white
    `,
    glass: `
      border border-white/20 bg-white/10 text-white
      hover:bg-white/20
      active:scale-[0.99]
      focus-visible:outline-white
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