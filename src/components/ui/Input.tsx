// src/components/ui/Input.tsx
import { type ComponentProps, forwardRef } from 'react';

interface InputProps extends ComponentProps<'input'> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, className = '', ...props }, ref) => (
    <div className="w-full">
      {label && <label htmlFor={id} className="block text-sm font-semibold mb-1.5">{label}</label>}
      <input
        id={id}
        ref={ref}
        className={`w-full h-12 px-4 rounded-xl border border-border-subtle bg-surface-bg text-text-main placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-vitaly-primary focus:border-transparent transition ${className}`}
        {...props}
      />
    </div>
  )
);