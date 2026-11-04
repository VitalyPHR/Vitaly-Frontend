import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { Medication, MedicationInteraction, PaginatedResponse } from '@/types';

export interface MedicationSearchParams {
  search?: string;
  page_size?: number;
  product_type?: string;
  prescription_type?: string;
}

export interface InteractionFilters {
  principle?: string;
  medication_id?: string;
  severity?: 'LEVE' | 'MODERADA' | 'GRAVE';
  page_size?: number;
  pageUrl?: string;
}


export const medicationService = {
  async search(params: MedicationSearchParams = {}): Promise<Medication[]> {
    const { data } = await api.get<ListResponse<Medication>>('/medications/', {
      params: { page_size: 20, ...params },
    });
    return unwrapList(data);
  },

  /** Interações de um medicamento específico.
   *  Exige `medication_id` ou `principle`. */
  async interactionsByMedication(
    medicationId: string,
  ): Promise<MedicationInteraction[]> {
    const { data } = await api.get<ListResponse<MedicationInteraction>>(
      '/interactions/',
      { params: { medication_id: medicationId } },
    );
    return unwrapList(data);
  },

  async interactionsPaginated(
    filters: InteractionFilters,
  ): Promise<PaginatedResponse<MedicationInteraction>> {
    const { pageUrl, ...rest } = filters;
    let params: Record<string, unknown> = { ...rest };

    if (pageUrl) {
      const queryString = pageUrl.split('?')[1] ?? '';
      const pageParams: Record<string, string> = {};
      new URLSearchParams(queryString).forEach((v, k) => {
        pageParams[k] = v;
      });
      params = { ...rest, ...pageParams };
    }

    const { data } = await api.get<PaginatedResponse<MedicationInteraction>>(
      '/interactions/',
      { params },
    );
    return data;
  },
};