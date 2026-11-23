import { useQuery } from '@tanstack/react-query';

import { emergencyService } from '@/services/emergencyService';

export function usePublicEmergency(token: string | undefined) {
  return useQuery({
    queryKey: ['emergency', 'public', token],
    queryFn: () => emergencyService.getPublicProfile(token!),
    enabled: !!token,
    // Ficha crítica muda pouco — cache agressivo
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1, // QR escaneado com pressa — não fica tentando demais
  });
}