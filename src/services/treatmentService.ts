import api from '@/lib/axios';
import type { TreatmentSchedule, TreatmentScheduleStatus } from '@/types';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type {
  Treatment,
  TreatmentStock,
  TreatmentStatus,
  CreateTreatmentPayload,
  UpdateTreatmentPayload,
} from '@/types';

export interface TreatmentFilters {
  status?: TreatmentStatus;
}

export interface ScheduleFilters {
  treatment_id?: string;
  profile_id?: string;
  status?: TreatmentScheduleStatus;
  from_date?: string; // YYYY-MM-DD
  to_date?: string;   // YYYY-MM-DD
  ordering?: 'scheduled_datetime' | '-scheduled_datetime';
}

export const treatmentService = {
  async list(
    profileId: string,
    filters: TreatmentFilters = {},
  ): Promise<Treatment[]> {
    const { data } = await api.get<ListResponse<Treatment>>('/treatments/', {
      params: { profile_id: profileId, ...filters },
    });
    return unwrapList(data);
  },

  async get(id: string): Promise<Treatment> {
    const { data } = await api.get<Treatment>(`/treatments/${id}`);
    return data;
  },

  async create(payload: CreateTreatmentPayload): Promise<Treatment> {
    const { data } = await api.post<Treatment>('/treatments/', payload);
    return data;
  },

  async update(
    id: string,
    payload: UpdateTreatmentPayload,
  ): Promise<Treatment> {
    const { data } = await api.patch<Treatment>(`/treatments/${id}`, payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/treatments/${id}`);
  },

  async getStock(id: string): Promise<TreatmentStock> {
    const { data } = await api.get<TreatmentStock>(
      `/treatments/${id}/stock/`,
    );
    return data;
  },

    async listSchedules(filters: ScheduleFilters): Promise<TreatmentSchedule[]> {
    const { data } = await api.get<ListResponse<TreatmentSchedule>>(
      '/treatment-schedules/',
      { params: filters },
    );
    return unwrapList(data);
  },

  async confirmDose(
    treatmentId: string,
    scheduleId: string,
  ): Promise<{ schedule_id: string }> {
    const { data } = await api.post<{ schedule_id: string }>(
      `/treatments/${treatmentId}/confirm-dose/`,
      { schedule_id: scheduleId },
    );
    return data;
  },
};      