import { useQuery } from '@tanstack/react-query';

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
  return useQuery({
    queryKey: ['treatment-schedules', 'paginated', filters],
    queryFn: () => treatmentService.listSchedulesPaginated(filters),
    enabled: !!(filters.treatment_id || filters.profile_id),
    staleTime: 1000 * 60,
  });
}