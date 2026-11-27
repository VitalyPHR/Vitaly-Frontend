import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import { AppHeader } from './AppHeader';
import { AppBottomNav } from './AppBottomNav';
import { AppDrawer } from './AppDrawer';
import { AppSidebar } from './AppSidebar';
import { LogoutProvider } from '@/contexts/LogoutProvider';

export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <LogoutProvider>
      <div className="app-shell min-h-screen bg-surface-bg text-text-main">
        <AppHeader onOpenDrawer={() => setDrawerOpen(true)} />

        <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <div className="flex w-full">
          <AppSidebar />

          <main
            id="app-content"
            tabIndex={-1}
            className="app-main min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7"
          >
            <div className="mx-auto w-full max-w-[1600px]">
              <Outlet />
            </div>
          </main>
        </div>

        <AppBottomNav onOpenDrawer={() => setDrawerOpen(true)} />
      </div>
    </LogoutProvider>
  );
}
