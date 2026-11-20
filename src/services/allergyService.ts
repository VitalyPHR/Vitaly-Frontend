import api from '@/lib/axios';
import type { PaginatedResponse } from '@/lib/apiHelpers';

export type AllergenKind = 'CLASS' | 'SUBSTANCE';
export type Severity = 'LEVE' | 'MODERADA' | 'GRAVE';
export const severityLabels: Record<Severity, string> = { LEVE: 'Leve', MODERADA: 'Moderada', GRAVE: 'Grave' };

export interface Allergen {
  id: number;
  name: string;
  kind: AllergenKind;
}

export interface AllergyInput {
  allergen: number | null;
  allergen_name: string;
  severity: Severity | null;
  reaction_notes: string | null;
}

export interface Allergy extends AllergyInput {
  id: string;
  profile: string;
  catalog_name: string | null;
  kind: AllergenKind | null;
}

interface MedicationMatch {
  id: string;
  commercial_name: string;
  active_principle: string;
  matched_substance: string;
  source: string;
  reason?: string;
}

interface Matches extends PaginatedResponse<MedicationMatch> {
  coverage: 'partial' | 'unidentified';
  source: string;
}

export const allergyService = {
  async list(profileId: string) {
    return (await api.get<Allergy[]>('/allergies/', { params: { profile_id: profileId } })).data;
  },
  async search(query: string, signal: AbortSignal) {
    return (await api.get<Allergen[]>('/allergies/catalog/', { params: { q: query }, signal })).data;
  },
  async save(profileId: string, input: AllergyInput, id?: string) {
    return (id
      ? await api.patch<Allergy>(`/allergies/${id}/`, input)
      : await api.post<Allergy>('/allergies/', { profile: profileId, ...input })).data;
  },
  async remove(id: string) {
    await api.delete(`/allergies/${id}/`);
  },
  async medications(id: string, page: number) {
    return (await api.get<Matches>(`/allergies/${id}/medications/`, { params: { page } })).data;
  },
};
