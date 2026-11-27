import { createContext } from 'react';

export interface LogoutContextData {
  openLogout: () => void;
}

export const LogoutContext = createContext<LogoutContextData | undefined>(
  undefined,
);