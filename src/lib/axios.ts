import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { PUBLIC_ROUTE_PATHS } from '@/routes/routePaths';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:80/api';
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 30000;

// Endpoints onde um 401 é **esperado** — nunca redirecionar por causa deles
const AUTH_ENDPOINTS_IGNORED: string[] = [
  '/auth/login',
  '/auth/social/login',
  '/auth/password/reset',
  '/auth/register',
  '/auth/user',       // usado na checagem inicial
  '/auth/logout',     // já é a limpeza
];

// Flag para evitar múltiplas chamadas simultâneas de cleanup
let isCleaningUp = false;

async function forceCleanupAndRedirect() {
  if (isCleaningUp) return;
  isCleaningUp = true;

  try {
    // Pede ao backend para apagar os cookies (mesmo se já estão inválidos)
    await axios.post(
      `${API_BASE_URL}/auth/logout/`,
      {},
      { withCredentials: true, timeout: 5000 },
    );
  } catch {
    // Ignora — o importante é tentar
  }

  // Redireciona para o login (recarrega a página para zerar estado)
  const currentPath = window.location.pathname;
  const isPublic = PUBLIC_ROUTE_PATHS.some((p) => currentPath.startsWith(p));

  if (!isPublic) {
    window.location.replace('/login');
  }

  // Libera a flag depois de um tempo, caso o usuário volte
  window.setTimeout(() => {
    isCleaningUp = false;
  }, 2000);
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
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url ?? '';
      const isAuthEndpoint = AUTH_ENDPOINTS_IGNORED.some((p) =>
        requestUrl.includes(p),
      );

      if (!isAuthEndpoint) {
        // 401 real numa rota protegida → limpa cookies e volta pro login
        await forceCleanupAndRedirect();
      }
    }
    return Promise.reject(error);
  },
);

export default api;