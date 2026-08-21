// src/components/ui/Button.tsx
import { type ComponentProps } from 'react';

interface ButtonProps extends ComponentProps<'button'> {
  /** Define a aparência visual do botão. */
  variant?: 'primary' | 'secondary' | 'outline';
  /** Define a altura e o tamanho do texto do botão. */
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loadingText?: string;
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading,
  loadingText = 'Enviando...',
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  // Classes compartilhadas garantem que todas as variantes tenham o mesmo comportamento.
  const baseStyles = 'w-full rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-vitaly-primary text-white hover:bg-vitaly-dark shadow-md hover:shadow-vitaly-primary/20 active:scale-[0.99]',
    secondary: 'bg-vitaly-light text-vitaly-dark hover:bg-vitaly-border active:scale-[0.99]',
    outline: 'border border-border-subtle bg-white hover:bg-surface-bg font-semibold text-text-main',
  };
  const sizes = {
    sm: 'min-h-10 px-3 text-xs',
    md: 'min-h-12 px-4 text-sm',
    lg: 'min-h-14 px-6 text-base',
  };

  return <button className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`} disabled={disabled || isLoading} {...props}>
    {isLoading ? loadingText : children}
  </button>;
}