import { useQuery } from '@tanstack/react-query';

// Função mock para simular uma chamada API
const fetchExample = async () => {
  // Simula delay de rede
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    message: 'React Query está funcionando! 🚀',
    timestamp: new Date().toISOString(),
  };
};

export function useExampleQuery() {
  return useQuery({
    queryKey: ['example'],
    queryFn: fetchExample,
  });
}