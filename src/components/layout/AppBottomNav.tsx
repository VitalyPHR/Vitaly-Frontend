import { NavLink } from 'react-router-dom';
import {
  FileText,
  Home,
  Menu,
  Pill,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

import { ROUTE_PATHS } from '@/routes/routePaths';

type NavItem =
  | { kind: 'link'; to: string; label: string; icon: LucideIcon }
  | { kind: 'action'; label: string; icon: LucideIcon; onClick: () => void };

interface AppBottomNavProps {
  onOpenDrawer: () => void;
}

export function AppBottomNav({ onOpenDrawer }: AppBottomNavProps) {
  const items: NavItem[] = [
    { kind: 'link', to: ROUTE_PATHS.DASHBOARD, label: 'Início', icon: Home },
    { kind: 'link', to: ROUTE_PATHS.PRONTUARIOS, label: 'Prontuário', icon: FileText },
    { kind: 'link', to: ROUTE_PATHS.TREATMENTS, label: 'Medicamentos', icon: Pill },
    {
      kind: 'link',
      to: ROUTE_PATHS.EMERGENCY_PROFILE,
      label: 'Emergência',
      icon: ShieldCheck,
    },
    { kind: 'action', label: 'Menu', icon: Menu, onClick: onOpenDrawer },
  ];

  return (
    <nav
      aria-label="Navegação principal mobile"
      className="
        fixed bottom-0 left-0 right-0 z-30
        border-t border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)]/95 backdrop-blur-md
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
                    text-xs font-medium
                    text-[var(--color-text-muted)] transition
                    hover:text-[var(--color-vitaly-primary)]
                  "
                >
                  <Icon className="h-5 w-5" aria-hidden />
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
                    text-xs transition
                    ${
                      isActive
                        ? 'font-semibold text-[var(--color-vitaly-primary)]'
                        : 'font-medium text-[var(--color-text-muted)]'
                    }
                  `
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="
                          absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2
                          rounded-b-full bg-[var(--color-vitaly-primary)]
                        "
                        aria-hidden
                      />
                    )}
                    <Icon className="h-5 w-5" aria-hidden />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
