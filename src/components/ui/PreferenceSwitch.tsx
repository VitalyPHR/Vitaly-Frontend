export function PreferenceSwitch({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <h3 id={`${id}-label`} className="text-sm font-semibold text-text-main">
          {label}
        </h3>
        <p
          id={`${id}-description`}
          className="mt-0.5 max-w-lg text-xs leading-relaxed text-text-muted sm:text-sm"
        >
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        onClick={onChange}
        className="inline-flex min-h-11 min-w-12 shrink-0 items-center justify-center rounded-xl px-1"
      >
        <span
          aria-hidden="true"
          className={`relative block h-7 w-12 rounded-full border transition-colors ${checked ? 'border-vitaly-primary bg-vitaly-primary' : 'border-field-border bg-border-subtle'}`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </span>
      </button>
    </div>
  );
}
