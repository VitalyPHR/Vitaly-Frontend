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
        app-sidebar sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 self-start
        flex-col overflow-hidden
        border-r border-border-subtle
        bg-surface-card
        lg:flex
      "
    >
      <DrawerContent variant="desktop" />
    </aside>
  );
}
