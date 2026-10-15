import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { LabResult } from '@/types';

export interface LabResultFilters {
  test_name?: string;
  from_date?: string; // YYYY-MM-DD
  to_date?: string; // YYYY-MM-DD
  latest?: boolean;
}

export interface CreateLabResultPayload {
  profile: string;
  test_name: string;
  result_value?: string | number | null;
  result_unit?: string | null;
  reference_range_low?: string | number | null;
  reference_range_high?: string | number | null;
  collected_at: string;
  source_document?: string | null;
}

export type UpdateLabResultPayload = Partial<CreateLabResultPayload>;

export const labResultService = {
  async list(
    profileId: string,
    filters: LabResultFilters = {},
  ): Promise<LabResult[]> {
    const { data } = await api.get<ListResponse<LabResult>>('/lab-results/', {
      params: { profile_id: profileId, ...filters },
    });
    return unwrapList(data);
  },

  async get(id: string): Promise<LabResult> {
    const { data } = await api.get<LabResult>(`/lab-results/${id}/`);
    return data;
  },

  async create(payload: CreateLabResultPayload): Promise<LabResult> {
    const { data } = await api.post<LabResult>('/lab-results/', payload);
    return data;
  },

  async update(
    id: string,
    payload: UpdateLabResultPayload,
  ): Promise<LabResult> {
    const { data } = await api.patch<LabResult>(`/lab-results/${id}/`, payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/lab-results/${id}/`);
  },
};