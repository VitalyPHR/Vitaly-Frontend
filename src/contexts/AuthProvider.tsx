import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthContext, type User, type RegisterData } from './AuthContext';
import { authService } from '@/services/authService';
import axios from '@/lib/axios';


interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();

  // Flag para saber se já rodamos a tentativa inicial de autenticar
  const initialCheckDone = useRef(false);

 const {
  data: user,
  refetch: refetchProfile,
  isPending,
} = useQuery({
  queryKey: ['profile'],
  queryFn: async () => {
    try {
      const data = await authService.getProfile();
      return data as User;
    } catch (err) {
      // Se o backend retornou 401, os cookies são inválidos.
      // Pede ao backend para limpá-los (fire-and-forget).
      if (
        (err as { response?: { status?: number } })?.response?.status === 401
      ) {
        try {
          await axios.post(
            `${import.meta.env.VITE_API_BASE_URL}/auth/logout/`,
            {},
            { withCredentials: true },
          );
        } catch {
          // ignora
        }
      }
      return null;
    }
  },
  retry: false,
  staleTime: 1000 * 60 * 5,
});

  // Marca que a checagem inicial foi feita (mesmo que tenha falhado)
  useEffect(() => {
    if (!isPending) {
      initialCheckDone.current = true;
    }
  }, [isPending]);

  const isLoading = isPending && !initialCheckDone.current;

  const login = useCallback(
    async (email: string, password: string): Promise<User | null> => {
      await authService.login(email, password);
      const { data } = await refetchProfile();
      return (data ?? null) as User | null;
    },
    [refetchProfile]
  );

  const loginWithGoogle = useCallback(
    async (accessToken: string, idToken?: string): Promise<User | null> => {
      await authService.socialLogin('google', accessToken, idToken);
      const { data } = await refetchProfile();
      return (data ?? null) as User | null;
    },
    [refetchProfile]
  );

  const register = useCallback(async (data: RegisterData) => {
    return authService.register(data);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.warn('[Auth] erro ao chamar endpoint de logout:', error);
    } finally {
      queryClient.removeQueries({ queryKey: ['profile'] });
      queryClient.clear();
    }
  }, [queryClient]);

  const isAuthenticated = !!user;

  const fetchProfile = useCallback(async (): Promise<User | null> => {
    const { data } = await refetchProfile();
    return data ?? null;
  }, [refetchProfile]);

  const value = {
    user: user ?? null,
    isLoading,
    isAuthenticated,
    login,
    loginWithGoogle,
    register,
    logout,
    fetchProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}