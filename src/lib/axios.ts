import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { PUBLIC_ROUTE_PATHS } from '@/routes/routePaths';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 30000;

/**
 * Endpoints onde NUNCA se tenta refresh nem se redireciona.
 * Motivo: são as rotas que produzem o próprio 401 legítimo.
 */
const AUTH_ENDPOINTS_NEVER_REFRESH: string[] = [
  '/auth/login',
  '/auth/social/login',
  '/auth/password/reset',
  '/auth/register',
  '/auth/logout',
  '/auth/token/refresh',
];

/**
 * Endpoints onde se tenta refresh, mas se falhar NÃO redireciona.
 * Usado pela checagem inicial de sessão (`/auth/user/`).
 * O AuthProvider trata 401 aqui como "sem sessão" e limpa o estado.
 */
const AUTH_ENDPOINTS_SILENT_REFRESH: string[] = ['/auth/user'];

// Flag para evitar múltiplos cleanups simultâneos
let isCleaningUp = false;

// Promise do refresh em andamento — se N requests falharem juntos,
// todos aguardam a MESMA promessa e o backend só recebe 1 chamada.
let refreshPromise: Promise<void> | null = null;

async function forceCleanupAndRedirect() {
  if (isCleaningUp) return;
  isCleaningUp = true;

  try {
    await axios.post(
      `${API_BASE_URL}/auth/logout/`,
      {},
      { withCredentials: true, timeout: 5000 },
    );
  } catch {
    // Ignora — o importante é tentar
  }

  const currentPath = window.location.pathname;
  const isPublic = PUBLIC_ROUTE_PATHS.some((p) => currentPath.startsWith(p));

  if (!isPublic) {
    window.location.replace('/login');
  }

  window.setTimeout(() => {
    isCleaningUp = false;
  }, 2000);
}

async function tryRefresh(): Promise<boolean> {
  // Se já tem refresh em andamento, espera ele
  if (refreshPromise) {
    try {
      await refreshPromise;
      return true;
    } catch {
      return false;
    }
  }

  // Inicia um novo refresh
  refreshPromise = (async () => {
    await axios.post(
      `${API_BASE_URL}/auth/token/refresh/`,
      {},
      { withCredentials: true, timeout: 10_000 },
    );
  })();

  try {
    await refreshPromise;
    return true;
  } catch {
    return false;
  } finally {
    refreshPromise = null;
  }
}

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => config,
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url ?? '';
    const isNeverRefresh = AUTH_ENDPOINTS_NEVER_REFRESH.some((p) =>
      requestUrl.includes(p),
    );
    const isSilentRefresh = AUTH_ENDPOINTS_SILENT_REFRESH.some((p) =>
      requestUrl.includes(p),
    );

    // 1) Endpoints de auth puros — não tenta refresh, não redireciona
    if (isNeverRefresh) {
      return Promise.reject(error);
    }

    // 2) Já tentamos refresh nesta request e mesmo assim deu 401
    if (originalRequest._retry) {
      if (!isSilentRefresh) {
        await forceCleanupAndRedirect();
      }
      return Promise.reject(error);
    }

    // 3) Primeira tentativa — marca e tenta refresh
    originalRequest._retry = true;

    const refreshed = await tryRefresh();

    if (!refreshed) {
      if (!isSilentRefresh) {
        await forceCleanupAndRedirect();
      }
      return Promise.reject(error);
    }

    // Refresh ok → repete a request original com os cookies novos
    return api(originalRequest);
  },
);

export default api;