import type { TreatmentSchedule } from '@/types';
import { localDayKey } from './medicationTimeline';

export function consultationPeriod(now: Date) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
  return { from: localDayKey(start), to: localDayKey(now) };
}

export function consultationDoses(schedules: TreatmentSchedule[], now: Date) {
  const period = consultationPeriod(now);
  return schedules
    .flatMap((schedule) => {
      const scheduled = new Date(schedule.scheduled_datetime);
      const day = localDayKey(scheduled);
      if (
        !Number.isFinite(scheduled.getTime()) ||
        scheduled > now ||
        day < period.from ||
        day > period.to
      )
        return [];
      return [{ schedule, scheduled }];
    })
    .sort((a, b) => b.scheduled.getTime() - a.scheduled.getTime());
}
