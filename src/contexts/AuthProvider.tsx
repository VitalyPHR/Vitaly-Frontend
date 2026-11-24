import { useCallback, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { AuthContext, type User, type RegisterData } from './AuthContext';
import { authService } from '@/services/authService';
import { qk } from '@/lib/queryKeys';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const { data: user, refetch: refetchProfile, isPending, isError } = useQuery({
    queryKey: qk.authProfile,
    queryFn: async (): Promise<User | null> => {
      try {
        return await authService.getProfile();
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const fetchProfile = useCallback(async () => {
    const { data } = await refetchProfile({ throwOnError: true });
    return data ?? null;
  }, [refetchProfile]);

  const login = useCallback(async (email: string, password: string) => {
    await authService.login(email, password);
    return fetchProfile();
  }, [fetchProfile]);

  const loginWithGoogle = useCallback(async (accessToken: string, idToken?: string) => {
    await authService.socialLogin('google', accessToken, idToken);
    return fetchProfile();
  }, [fetchProfile]);

  const register = useCallback((data: RegisterData) => authService.register(data), []);

  const logout = useCallback(async () => {
    await authService.logout();
    await queryClient.cancelQueries({ queryKey: qk.authProfile });
    queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== qk.authProfile[0] });
    queryClient.setQueryData(qk.authProfile, null);
  }, [queryClient]);

  const value = {
    user: user ?? null,
    isLoading: isPending,
    isAuthenticated: !!user,
    sessionUnavailable: isError && !user,
    login,
    loginWithGoogle,
    register,
    logout,
    fetchProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
