import { type ReactNode } from 'react';

export interface TabItem<K extends string = string> {
  key: K;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

interface TabsProps<K extends string = string> {
  items: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  /** Rótulo acessível do grupo de abas */
  ariaLabel?: string;
  className?: string;
}

export function Tabs<K extends string = string>({
  items,
  value,
  onChange,
  ariaLabel = 'Abas',
  className = '',
}: TabsProps<K>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`
        clinical-tabs flex gap-1 overflow-x-auto
        [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
        ${className}
      `}
    >
      {items.map((item) => {
        const isActive = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${item.key}`}
            id={`tab-${item.key}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item.key)}
            onKeyDown={(event) => {
              const index = items.findIndex((tab) => tab.key === item.key);
              let next: number;
              if (event.key === 'ArrowRight') next = (index + 1) % items.length;
              else if (event.key === 'ArrowLeft')
                next = (index + items.length - 1) % items.length;
              else if (event.key === 'Home') next = 0;
              else if (event.key === 'End') next = items.length - 1;
              else return;
              event.preventDefault();
              onChange(items[next].key);
              const tabs = event.currentTarget.parentElement
                ?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
              tabs?.[next]?.focus();
            }}
            className={`
              group relative flex shrink-0 items-center gap-2
              rounded-lg px-4 py-2 text-sm font-semibold
              transition
              focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-vitaly-primary
              ${
                isActive
                  ? 'bg-vitaly-primary text-white'
                  : 'bg-surface-card text-text-muted hover:bg-vitaly-light hover:text-vitaly-dark'
              }
            `}
          >
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge !== 0 && (
              <span
                className={`
                  rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums
                  ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-elevated text-text-muted'
                  }
                `}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface TabPanelProps {
  tabKey: string;
  activeKey: string;
  children: ReactNode;
}

export function TabPanel({ tabKey, activeKey, children }: TabPanelProps) {
  const isActive = tabKey === activeKey;
  return (
    <div
      role="tabpanel"
      id={`tabpanel-${tabKey}`}
      aria-labelledby={`tab-${tabKey}`}
      hidden={!isActive}
    >
      {isActive ? children : null}
    </div>
  );
}
