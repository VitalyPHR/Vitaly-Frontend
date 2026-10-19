import api from '@/lib/axios';
import type { TreatmentSchedule, TreatmentScheduleStatus } from '@/types';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type {
  Treatment,
  TreatmentStock,
  TreatmentStatus,
  CreateTreatmentPayload,
  UpdateTreatmentPayload,
  PaginatedResponse,
} from '@/types';

export interface TreatmentFilters {
  status?: TreatmentStatus;
}

export interface ScheduleFilters {
  treatment_id?: string;
  profile_id?: string;
  status?: TreatmentScheduleStatus;
  from_date?: string;
  to_date?: string;
  ordering?: 'scheduled_datetime' | '-scheduled_datetime';
  page_size?: number;
  /**
   * URL completa (next/previous) retornada pelo backend.
   * Se presente, extraímos só os query params dela e ignoramos `page`.
   */
  pageUrl?: string;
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
      '/treatments/schedules/',
      { params: filters },
    );
    return unwrapList(data);
  },

  async listSchedulesPaginated(
    filters: ScheduleFilters,
  ): Promise<PaginatedResponse<TreatmentSchedule>> {
    const { pageUrl, ...rest } = filters;

    let params: Record<string, unknown> = { ...rest };

    if (pageUrl) {
      // Extrai os query params da URL retornada pelo backend
      // (o baseURL da API é aplicado pelo axios; aqui só queremos os params)
      const queryString = pageUrl.split('?')[1] ?? '';
      const pageParams: Record<string, string> = {};
      new URLSearchParams(queryString).forEach((v, k) => {
        pageParams[k] = v;
      });

      // Merge: params da URL sobrescrevem os do rest
      params = { ...rest, ...pageParams };
    }

    const { data } = await api.get<PaginatedResponse<TreatmentSchedule>>(
      '/treatments/schedules/',
      { params },
    );
    return data;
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