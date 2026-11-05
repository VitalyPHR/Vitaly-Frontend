import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';

import { AppHeader } from './AppHeader';
import { AppBottomNav } from './AppBottomNav';
import { AppDrawer } from './AppDrawer';
import { AppSidebar } from './AppSidebar';
import { CommandPaletteModal } from './CommandPaletteModal';

const SIDEBAR_STORAGE_KEY = 'vitaly:sidebar-collapsed';

export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Atalho global Ctrl+K / Cmd+K para abrir a Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app-shell min-h-screen bg-[var(--color-surface-bg)] text-[var(--color-text-main)]">
      <a
        href="#app-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[var(--color-vitaly-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Ir para o conteúdo principal
      </a>

      <AppHeader
        onOpenDrawer={() => setDrawerOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <CommandPaletteModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
      />

      <div className="flex w-full">
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebar}
        />

        <main
          id="app-content"
          tabIndex={-1}
          className="app-main min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-10"
        >
          <div className="mx-auto w-full max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>

      <AppBottomNav onOpenDrawer={() => setDrawerOpen(true)} />
    </div>
  );
}
