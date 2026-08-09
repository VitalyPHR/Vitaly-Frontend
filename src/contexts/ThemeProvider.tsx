// src/contexts/ThemeProvider.tsx
import { useState, useEffect, type ReactNode } from 'react';
import { ThemeContext, type ThemeMode, STORAGE_KEY } from './ThemeContext';

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Estado inicial: carrega do localStorage ou usa 'PADRAO'
  const [mode, setMode] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && ['PADRAO', 'IDOSO', 'ESCURO', 'IDOSO_ESCURO'].includes(stored)) {
      return stored as ThemeMode;
    }
    return 'PADRAO';
  });

  // Persistir mudanças no localStorage e aplicar classes no HTML
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);

    // Remove todas as classes de tema primeiro
    document.documentElement.classList.remove('modo-idoso', 'modo-escuro', 'modo-idoso-escuro');

    // Aplica a classe correspondente ao modo atual
    switch (mode) {
      case 'IDOSO':
        document.documentElement.classList.add('modo-idoso');
        break;
      case 'ESCURO':
        document.documentElement.classList.add('modo-escuro');
        break;
      case 'IDOSO_ESCURO':
        document.documentElement.classList.add('modo-idoso', 'modo-escuro');
        break;
      default:
        // Padrão: nada a fazer
        break;
    }
  }, [mode]);

  // Funções auxiliares para toggles rápidos
  const toggleDarkMode = () => {
    setMode((prev) => {
      if (prev === 'PADRAO') return 'ESCURO';
      if (prev === 'IDOSO') return 'IDOSO_ESCURO';
      if (prev === 'ESCURO') return 'PADRAO';
      if (prev === 'IDOSO_ESCURO') return 'IDOSO';
      return prev;
    });
  };

  const toggleElderlyMode = () => {
    setMode((prev) => {
      if (prev === 'PADRAO') return 'IDOSO';
      if (prev === 'ESCURO') return 'IDOSO_ESCURO';
      if (prev === 'IDOSO') return 'PADRAO';
      if (prev === 'IDOSO_ESCURO') return 'ESCURO';
      return prev;
    });
  };

  const isDark = mode === 'ESCURO' || mode === 'IDOSO_ESCURO';
  const isElderly = mode === 'IDOSO' || mode === 'IDOSO_ESCURO';

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        toggleDarkMode,
        toggleElderlyMode,
        isDark,
        isElderly,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
