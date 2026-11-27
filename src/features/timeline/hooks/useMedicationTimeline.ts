import { useQuery } from '@tanstack/react-query';
import { treatmentService } from '@/services/treatmentService';
import { loadTakenSchedules } from '../utils/medicationTimeline';

export function useMedicationTimeline(profileId: string | undefined) {
  return useQuery({
    queryKey: ['treatment-schedules', 'timeline', profileId],
    queryFn: ({ signal }) =>
      loadTakenSchedules(
        profileId!,
        treatmentService.listSchedulesPaginated,
        signal
      ),
    enabled: !!profileId,
    staleTime: 60_000,
  });
}
