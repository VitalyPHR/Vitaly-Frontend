import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import {
  treatmentService,
  type ScheduleFilters,
} from '@/services/treatmentService';

export function useTreatmentSchedules(filters: ScheduleFilters) {
  return useQuery({
    queryKey: ['treatment-schedules', 'list', filters],
    queryFn: () => treatmentService.listSchedules(filters),
    enabled: !!(filters.treatment_id || filters.profile_id),
    staleTime: 1000 * 60,
  });
}

export function useTreatmentSchedulesPaginated(filters: ScheduleFilters) {
  const { pageUrl, ...rest } = filters;

  const params = useMemo(() => {
    if (!pageUrl) return rest;
    const queryString = pageUrl.split('?')[1] ?? '';
    const pageParams: Record<string, string> = {};
    new URLSearchParams(queryString).forEach((v, k) => {
      pageParams[k] = v;
    });
    return { ...rest, ...pageParams };
  }, [rest, pageUrl]);

  return useQuery({
    queryKey: ['treatment-schedules', 'paginated', params],
    queryFn: () => treatmentService.listSchedulesPaginated(params),
    enabled: !!(params.treatment_id || params.profile_id),
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,   // ⬅️ AQUI
  });
}