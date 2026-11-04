import { DrawerContent } from './DrawerContent';

/**
 * Sidebar fixa exibida apenas em desktop (≥ lg).
 * Reutiliza o mesmo conteúdo do drawer mobile.
 */
export function AppSidebar() {
  return (
    <aside
      aria-label="Navegação principal"
      className="
        app-sidebar sticky top-[calc(4rem+2px)] hidden h-[calc(100dvh-4rem-2px)] w-60 shrink-0 self-start
        flex-col overflow-y-auto
        border-r border-[var(--color-border-subtle)]
        bg-[var(--color-surface-card)]
        lg:flex
      "
    >
      <DrawerContent variant="desktop" />
    </aside>
  );
}
