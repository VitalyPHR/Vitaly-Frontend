import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { PUBLIC_ROUTE_PATHS } from '@/routes/routePaths';
import { bypassAuth } from '@/config/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:80/api';
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 30000;

// Endpoints onde um 401 é esperado (login errado, sem sessão ainda, etc.)
const AUTH_ENDPOINTS_IGNORED: string[] = [
  '/auth/login',
  '/auth/social/login',
  '/auth/password/reset',
  '/auth/register',
  '/auth/user',
];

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
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      const requestUrl = error.config?.url ?? '';

      const isPublicRoute = PUBLIC_ROUTE_PATHS.some((p: string) =>
        currentPath.startsWith(p)
      );
      const isAuthEndpoint = AUTH_ENDPOINTS_IGNORED.some((p: string) =>
        requestUrl.includes(p)
      );

      if (!bypassAuth && !isPublicRoute && !isAuthEndpoint) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
