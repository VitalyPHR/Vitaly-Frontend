// src/lib/axios.ts

import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:80/api';
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 30000;


const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  withCredentials: true, //envia cookies HttpOnly
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});


api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Você pode adicionar logs ou modificações aqui,

    // Os cookies já são enviados pelo navegador.
    return config;
  },
  (error) => Promise.reject(error)
);


api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // Se for 401 e não for uma requisição de login,
    // podemos redirecionar para login (ou disparar evento de logout)
    if (error.response?.status === 401) {
      // Evita redirecionamento em loop na rota de login
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login')) {
        // Limpa estado de autenticação (se tiver)
        // Exemplo: useAuth()?.logout();
        // Redireciona para login
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;