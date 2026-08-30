import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthContext, type User, type RegisterData } from './AuthContext';
import { authService } from '@/services/authService';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(true);

  // ============================================================
  // 1. Buscar perfil do usuário usando React Query
  // ============================================================
  const {
    data: user,
    refetch: refetchProfile,
    isFetching,
  } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      try {
        const data = await authService.getProfile();
        console.log("DADOS DO PERFIL: ",data);
        // Ajuste conforme a resposta do backend
        return data as User;
      } catch (err) {
        // Se der 401, significa que não está autenticado
        return null;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutos
    enabled: true, // sempre tenta buscar ao montar
  });

  // ============================================================
  // 2. Controlar estado de loading
  // ============================================================
  useEffect(() => {
    // Quando a query terminar (sucesso ou erro), paramos o loading
    if (!isFetching) {
      setIsLoading(false);
    }
  }, [isFetching]);

  // ============================================================
  // 3. Funções de autenticação
  // ============================================================
  const login = useCallback(
    async (email: string, password: string): Promise<User | null> => {
      const response = await authService.login(email, password);
      console.log("DADOS APÓS LOGIN: ", response);
      
      const { data } = await refetchProfile();
      console.log("DADOS DO PERFIL APÓS LOGIN: ", data);
      
      return (data ?? null) as User | null;
    },
    [refetchProfile]
  );

  const loginWithGoogle = useCallback(
    async (accessToken: string, idToken?: string): Promise<User | null> => {
      const response = await authService.socialLogin('google', accessToken, idToken);
      console.log('DADOS APÓS LOGIN SOCIAL: ', response);

      const { data } = await refetchProfile();
      console.log('DADOS DO PERFIL APÓS LOGIN SOCIAL: ', data);

      return (data ?? null) as User | null;
    },
    [refetchProfile]
  );

  const register = useCallback(async (data: RegisterData) => {
    const response = await authService.register(data);
    // Não faz login automático (a menos que queira)
    console.log("USUÁRIO REGISTRADO?: ", response);
    
    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      queryClient.setQueryData(['profile'], null);
      queryClient.invalidateQueries();
    }
  }, [queryClient]);

  const fetchProfile = useCallback(async (): Promise<User | null> => {
    const { data } = await refetchProfile();
    return (data ?? null) as User | null;
  }, [refetchProfile]);

  // ============================================================
  // 4. Valor do contexto
  // ============================================================
  const isAuthenticated = !!user;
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