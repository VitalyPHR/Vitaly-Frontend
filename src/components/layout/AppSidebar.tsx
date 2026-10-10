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
        sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0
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