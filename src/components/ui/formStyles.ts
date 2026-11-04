export const inputClass = `
  clinical-field h-12 w-full rounded-xl
  border border-[var(--color-border-subtle)]
  bg-[var(--color-surface-bg)] px-4 text-sm
  text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]
  transition
  focus:border-transparent focus:outline-none focus:ring-2
  focus:ring-[var(--color-vitaly-primary)]
  disabled:opacity-60
`;

export const labelClass = `
  mb-1.5 block text-sm font-semibold
  text-[var(--color-text-main)]
`;

export const errorClass = `
  clinical-error rounded-xl border border-red-200 bg-red-50
  px-4 py-3 text-sm text-[var(--color-sos)]
`;

export const buttonRowClass = `
  flex flex-col-reverse gap-3 pt-2 sm:flex-row
`;

export const secondaryButtonClass = `
  flex-1 rounded-xl border border-[var(--color-border-subtle)]
  bg-[var(--color-surface-card)] px-4 py-3 text-sm font-semibold
  text-[var(--color-text-main)] transition
  hover:bg-[var(--color-vitaly-light)]/40
`;

export const primaryButtonClass = `
  clinical-primary flex-1 rounded-xl bg-[var(--color-vitaly-primary)]
  px-4 py-3 text-sm font-bold text-white transition
  hover:bg-[var(--color-vitaly-dark)]
  disabled:cursor-not-allowed disabled:opacity-60
`;
