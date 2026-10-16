import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { Medication, MedicationInteraction } from '@/types';

export interface MedicationSearchParams {
  search?: string;
  page_size?: number;
  product_type?: string;
  prescription_type?: string;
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
};