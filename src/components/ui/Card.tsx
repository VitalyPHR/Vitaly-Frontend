import { type ComponentProps, type ReactNode } from 'react';

interface CardProps extends ComponentProps<'section'> {
  children: ReactNode;
}

interface CardHeaderProps extends ComponentProps<'header'> {
  children: ReactNode;
}

interface CardBodyProps extends ComponentProps<'div'> {
  children: ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <section
      className={`rounded-card border border-border-subtle bg-surface-card shadow-sm ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}

// O header e o body separados deixam cada parte do card fácil de reutilizar.
function CardHeader({ children, className = '', ...props }: CardHeaderProps) {
  return (
    <header
      className={`border-b border-border-subtle px-5 py-4 ${className}`}
      {...props}
    >
      {children}
    </header>
  );
}

function CardBody({ children, className = '', ...props }: CardBodyProps) {
  return (
    <div className={`px-5 py-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Body = CardBody;
