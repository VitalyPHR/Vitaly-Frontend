import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { DrawerContent } from './DrawerContent';

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Sidebar recolhível exibida em desktop (≥ lg).
 * Reutiliza a estrutura de navegação unificada com suporte ao modo compacto (72px).
 */
export function AppSidebar({ collapsed, onToggleCollapse }: AppSidebarProps) {
  return (
    <aside
      aria-label="Navegação principal"
      className={`
        app-sidebar sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 self-start
        flex-col overflow-x-hidden overflow-y-auto
        border-r border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)]
        transition-[width] duration-200 ease-out
        lg:flex
        ${collapsed ? 'w-[72px]' : 'w-64'}
      `}
    >
      <div
        className={`flex items-center border-b border-[var(--color-border-subtle)] px-3 py-2 ${
          collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        {!collapsed && (
          <span className="px-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Menu Clínico
          </span>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
          title={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-bg)] hover:text-[var(--color-text-main)]"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>

      <div className="min-h-0 flex-1">
        <DrawerContent variant="desktop" collapsed={collapsed} />
      </div>
    </aside>
  );
}
