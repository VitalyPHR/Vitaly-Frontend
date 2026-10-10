import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  FileText,
  Home,
  Menu,
  Pill,
  type LucideIcon,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';

type NavItem =
  | { kind: 'link'; to: string; label: string; icon: LucideIcon; danger?: boolean }
  | { kind: 'action'; label: string; icon: LucideIcon; onClick: () => void };

interface AppBottomNavProps {
  onOpenDrawer: () => void;
}

export function AppBottomNav({ onOpenDrawer }: AppBottomNavProps) {
  const items: NavItem[] = [
    { kind: 'link', to: ROUTE_PATHS.DASHBOARD, label: 'Início', icon: Home },
    { kind: 'link', to: ROUTE_PATHS.PRONTUARIOS, label: 'Prontuário', icon: FileText },
    { kind: 'link', to: ROUTE_PATHS.TREATMENTS, label: 'Tratamentos', icon: Pill },
    {
      kind: 'link',
      to: ROUTE_PATHS.EMERGENCY_SOS,
      label: 'SOS',
      icon: AlertTriangle,
      danger: true,
    },
    { kind: 'action', label: 'Mais', icon: Menu, onClick: onOpenDrawer },
  ];

  return (
    <>
      {/* MOBILE: bottom nav */}
      <nav
        aria-label="Navegação principal"
        className="
          fixed bottom-0 left-0 right-0 z-30
          border-t border-[var(--color-border-subtle)]
          bg-[var(--color-surface-card)]
          shadow-[0_-4px_12px_rgba(0,0,0,0.04)]
          pb-[env(safe-area-inset-bottom)]
          lg:hidden
        "
      >
        <ul className="mx-auto flex max-w-3xl items-stretch justify-around">
          {items.map((item) => {
            const Icon = item.icon;

            if (item.kind === 'action') {
              return (
                <li key={item.label} className="flex-1">
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="
                      flex h-16 w-full flex-col items-center justify-center gap-1
                      text-[11px] font-semibold
                      text-[var(--color-text-muted)] transition
                      hover:text-[var(--color-vitaly-primary)]
                    "
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            }

            return (
              <li key={item.to} className="relative flex-1">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `
                      relative flex h-16 flex-col items-center justify-center gap-1
                      text-[11px] font-semibold transition
                      ${
                        item.danger
                          ? isActive
                            ? 'text-[var(--color-sos)]'
                            : 'text-[var(--color-sos)]/80'
                          : isActive
                          ? 'text-[var(--color-vitaly-primary)]'
                          : 'text-[var(--color-text-muted)]'
                      }
                    `
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Indicador verde no topo do item ativo */}
                      {isActive && !item.danger && (
                        <span
                          className="
                            absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2
                            rounded-b-full bg-[var(--color-vitaly-primary)]
                          "
                          aria-hidden
                        />
                      )}
                      {isActive && item.danger && (
                        <span
                          className="
                            absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2
                            rounded-b-full bg-[var(--color-sos)]
                          "
                          aria-hidden
                        />
                      )}

                      {/* SOS ganha um círculo destacado */}
                      {item.danger ? (
                        <span
                          className={`
                            flex h-9 w-9 items-center justify-center rounded-full
                            transition
                            ${
                              isActive
                                ? 'bg-[var(--color-sos)] text-white'
                                : 'bg-red-50 text-[var(--color-sos)]'
                            }
                          `}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}