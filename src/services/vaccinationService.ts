import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { VaccinationRecord } from '@/types';

export interface VaccinationFilters {
  /** Filtra vacinas cuja próxima dose é >= hoje */
  upcoming?: boolean;
  /** Nº de dias à frente (usar com upcoming=true) */
  days?: number;
}

export interface CreateVaccinationPayload {
  profile: string;
  vaccine_name: string;
  dose_label?: string | null;
  batch_number?: string | null;
  administered_at: string; // YYYY-MM-DD
  next_dose_due_at?: string | null;
  administered_at_location?: string | null;
  source_document?: string | null;
}

export type UpdateVaccinationPayload = Partial<CreateVaccinationPayload>;

export const vaccinationService = {
  async list(
    profileId: string,
    filters: VaccinationFilters = {},
  ): Promise<VaccinationRecord[]> {
    const { data } = await api.get<ListResponse<VaccinationRecord>>(
      '/vaccinations/',
      { params: { profile_id: profileId, ...filters } },
    );
    return unwrapList(data);
  },

  async get(id: string): Promise<VaccinationRecord> {
    const { data } = await api.get<VaccinationRecord>(`/vaccinations/${id}/`);
    return data;
  },

  async create(payload: CreateVaccinationPayload): Promise<VaccinationRecord> {
    const { data } = await api.post<VaccinationRecord>('/vaccinations/', payload);
    return data;
  },

  async update(
    id: string,
    payload: UpdateVaccinationPayload,
  ): Promise<VaccinationRecord> {
    const { data } = await api.patch<VaccinationRecord>(
      `/vaccinations/${id}/`,
      payload,
    );
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/vaccinations/${id}/`);
  },
};