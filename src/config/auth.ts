// Libera a navegacao apenas no servidor de desenvolvimento do Vite.
export const bypassAuth =
  import.meta.env.DEV && import.meta.env.VITE_BYPASS_AUTH === 'true';
