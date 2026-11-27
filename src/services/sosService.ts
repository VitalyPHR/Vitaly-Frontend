import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { SosEvent, SosStatus } from '@/types';

export interface SosFilters {
  status?: SosStatus;
}

export interface TriggerSosPayload {
  profile_id: string;
  trigger_source?: 'APP_BUTTON' | 'WEARABLE_FALL_DETECT' | 'VOICE_COMMAND';
  latitude?: string | number | null;
  longitude?: string | number | null;
  accuracy_meters?: number | null;
}

export const sosService = {
  async list(profileId: string, filters: SosFilters = {}): Promise<SosEvent[]> {
    const { data } = await api.get<ListResponse<SosEvent>>(
      '/emergency/sos/events/',
      { params: { profile_id: profileId, ...filters } },
    );
    return unwrapList(data);
  },

  async get(id: string): Promise<SosEvent> {
    const { data } = await api.get<SosEvent>(
      `/emergency/sos/events/${id}/`,
    );
    return data;
  },

  async trigger(payload: TriggerSosPayload): Promise<SosEvent> {
    const { data } = await api.post<SosEvent>(
      '/emergency/sos/trigger/',
      payload,
    );
    return data;
  },

  async resolve(
    id: string,
    status: Extract<SosStatus, 'RESOLVIDO' | 'FALSO_ALARME' | 'SOCORRO_A_CAMINHO'>,
  ): Promise<SosEvent> {
    const { data } = await api.patch<SosEvent>(
      `/emergency/sos/events/${id}/resolve/`,
      { status },
    );
    return data;
  },
};