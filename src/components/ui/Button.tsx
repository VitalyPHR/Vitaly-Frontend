// src/components/ui/Button.tsx
import { type ComponentProps } from 'react';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'outline';
  isLoading?: boolean;
  loadingText?: string;
}

export function Button({ variant = 'primary', isLoading, loadingText = 'Enviando...', children, className = '', disabled, ...props }: ButtonProps) {
  const baseStyles = 'w-full h-12 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer text-sm disabled:opacity-50';
  const variants = {
    primary: 'bg-vitaly-primary text-white hover:bg-vitaly-dark shadow-md hover:shadow-vitaly-primary/20 active:scale-[0.99]',
    outline: 'border border-border-subtle bg-white hover:bg-surface-bg font-semibold text-text-main',
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} disabled={disabled || isLoading} {...props}>
      {isLoading ? loadingText : children}
    </button>
  );
}