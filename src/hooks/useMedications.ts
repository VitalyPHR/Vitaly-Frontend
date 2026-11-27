import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { medicationService } from '@/services/medicationService';

/**
 * Autocomplete com debounce.
 * Só dispara request quando o usuário para de digitar por 300ms.
 */
export function useMedicationSearch(term: string) {
  const [debounced, setDebounced] = useState(term);

  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(term), 300);
    return () => window.clearTimeout(t);
  }, [term]);

  return useQuery({
    queryKey: ['medications', 'search', debounced],
    queryFn: () => medicationService.search({ search: debounced }),
    enabled: debounced.trim().length >= 2,
    staleTime: 1000 * 60 * 5,
  });
}