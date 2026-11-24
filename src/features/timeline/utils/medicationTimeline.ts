import type { TreatmentSchedule } from '@/types';
import type { ScheduleFilters } from '@/services/treatmentService';
import type { PaginatedResponse } from '@/types';

export interface TimelineEntry {
  schedule: TreatmentSchedule;
  date: Date;
  hasTakenTime: boolean;
}

export interface TimelineDay {
  day: string;
  entries: TimelineEntry[];
}

export function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Use the actual administration date; legacy confirmations may only have a scheduled date. */
export function groupTakenDoses(
  schedules: TreatmentSchedule[],
  selectedDay = ''
): TimelineDay[] {
  const days = new Map<string, TimelineEntry[]>();
  const seen = new Set<string>();

  for (const schedule of schedules) {
    if (schedule.status !== 'TOMADO' || seen.has(schedule.id)) continue;
    seen.add(schedule.id);
    const taken = schedule.taken_datetime
      ? new Date(schedule.taken_datetime)
      : null;
    const hasTakenTime = taken !== null && Number.isFinite(taken.getTime());
    const date = hasTakenTime ? taken! : new Date(schedule.scheduled_datetime);
    if (!Number.isFinite(date.getTime())) continue;
    const day = localDayKey(date);
    if (selectedDay && day !== selectedDay) continue;
    const entries = days.get(day) ?? [];
    entries.push({ schedule, date, hasTakenTime });
    days.set(day, entries);
  }

  return [...days.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, entries]) => ({
      day,
      entries: entries.sort((a, b) => b.date.getTime() - a.date.getTime()),
    }));
}

type SchedulePageLoader = (
  filters: ScheduleFilters
) => Promise<PaginatedResponse<TreatmentSchedule> | TreatmentSchedule[]>;

/** Fetch every page so filtering by taken date never hides records behind pagination. */
export async function loadTakenSchedules(
  profileId: string,
  loadPage: SchedulePageLoader,
  signal?: AbortSignal
): Promise<TreatmentSchedule[]> {
  return loadScheduleHistory(profileId, { status: 'TOMADO' }, loadPage, signal);
}

export async function loadScheduleHistory(
  profileId: string,
  filters: Pick<ScheduleFilters, 'status' | 'from_date' | 'to_date'>,
  loadPage: SchedulePageLoader,
  signal?: AbortSignal
): Promise<TreatmentSchedule[]> {
  const schedules = new Map<string, TreatmentSchedule>();
  const visited = new Set<string>();
  let pageUrl: string | undefined;

  do {
    signal?.throwIfAborted();
    const page = await loadPage({
      profile_id: profileId,
      ...filters,
      ordering: '-scheduled_datetime',
      page_size: 100,
      ...(pageUrl ? { pageUrl } : {}),
    });
    signal?.throwIfAborted();
    const results = Array.isArray(page) ? page : page.results;
    for (const schedule of results) {
      if (!filters.status || schedule.status === filters.status) {
        schedules.set(schedule.id, schedule);
      }
    }
    const next = Array.isArray(page) ? null : page.next;
    if (next && visited.has(next)) {
      throw new Error('Não foi possível carregar todo o histórico de doses.');
    }
    if (next) visited.add(next);
    pageUrl = next || undefined;
  } while (pageUrl);

  return [...schedules.values()];
}
