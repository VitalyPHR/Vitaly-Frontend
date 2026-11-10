import { useContext } from 'react';
import { LogoutContext } from '@/contexts/LogoutContext';

export function useLogoutModal() {
  const ctx = useContext(LogoutContext);
  if (!ctx) {
    throw new Error('useLogoutModal must be used within a LogoutProvider');
  }
  return ctx;
}