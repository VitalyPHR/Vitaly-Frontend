import { createContext } from 'react';

export type ThemeMode = 'PADRAO' | 'IDOSO' | 'ESCURO' | 'IDOSO_ESCURO';

export interface ThemeContextData {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleDarkMode: () => void;
  toggleElderlyMode: () => void;
  isDark: boolean;
  isElderly: boolean;
}

export const ThemeContext = createContext<ThemeContextData | undefined>(undefined);
export const STORAGE_KEY = '@vitaly:theme-mode';