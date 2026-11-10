import { useState, useCallback, type ReactNode } from 'react';

import { LogoutModal } from '@/components/auth/LogoutModal';
import { LogoutContext } from './LogoutContext';

interface LogoutProviderProps {
  children: ReactNode;
}

export function LogoutProvider({ children }: LogoutProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const openLogout = useCallback(() => setIsOpen(true), []);
  const closeLogout = useCallback(() => setIsOpen(false), []);

  return (
    <LogoutContext.Provider value={{ openLogout }}>
      {children}
      <LogoutModal isOpen={isOpen} onClose={closeLogout} />
    </LogoutContext.Provider>
  );
}