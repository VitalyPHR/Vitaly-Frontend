import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type {
  EmergencyProfile,
  EmergencyContact,
  UpdateEmergencyProfilePayload,
  EmergencyProfilePublic,
  TriggerSosPayload,
  SosEvent,
  SosStatus,
  SosNotificationsReport
} from '@/types';

export interface CreateEmergencyContactPayload {
  contact_name: string;
  phone_number: string;
  phone_secondary?: string | null;
  relationship?: string | null;
  priority_order?: number;
}

export type UpdateEmergencyContactPayload =
  Partial<CreateEmergencyContactPayload>;

export const emergencyService = {
  /** Perfil crítico + contatos aninhados. Cria default se não existir? Não — o backend só retorna. */
  async getProfile(profileId: string): Promise<EmergencyProfile> {
    const { data } = await api.get<EmergencyProfile>(
      `/emergency/profiles/${profileId}/`
    );
    return data;
  },

  async getPublicProfile(token: string): Promise<EmergencyProfilePublic> {
  const { data } = await api.get<EmergencyProfilePublic>(
    `/public/emergency/${token}/`,
  );
  return data;
},

  /** PATCH — cria se não existir, atualiza se existir. */
  async updateProfile(
    profileId: string,
    payload: UpdateEmergencyProfilePayload
  ): Promise<EmergencyProfile> {
    const { data } = await api.patch<EmergencyProfile>(
      `/emergency/profiles/${profileId}/`,
      payload
    );
    return data;
  },

  // ── CONTATOS ──────────────────────────────────────────────
  async listContacts(profileId: string): Promise<EmergencyContact[]> {
    const { data } = await api.get<ListResponse<EmergencyContact>>(
      `/emergency/profiles/${profileId}/contacts/`
    );
    return unwrapList(data);
  },

  async createContact(
    profileId: string,
    payload: CreateEmergencyContactPayload
  ): Promise<EmergencyContact> {
    const { data } = await api.post<EmergencyContact>(
      `/emergency/profiles/${profileId}/contacts/`,
      payload
    );
    return data;
  },

  async updateContact(
    contactId: string,
    payload: UpdateEmergencyContactPayload
  ): Promise<EmergencyContact> {
    const { data } = await api.patch<EmergencyContact>(
      `/emergency/contacts/${contactId}/`,
      payload
    );
    return data;
  },

  async deleteContact(contactId: string): Promise<void> {
    await api.delete(`/emergency/contacts/${contactId}/`);
  },

  /** Retorna a URL absoluta do QR Code (PNG). */
  qrcodeUrl(profileId: string): string {
    return `${api.defaults.baseURL}/emergency/profiles/${profileId}/qrcode/`;
  },

  /** Baixa o QR Code autenticado como arquivo PNG. */
  async downloadQrcode(profileId: string): Promise<Blob> {
    const { data } = await api.get<Blob>(
      `/emergency/profiles/${profileId}/qrcode/`,
      { responseType: 'blob' }
    );
    return data;
  },

    // ── SOS ──────────────────────────────────────────────────
  async triggerSos(payload: TriggerSosPayload): Promise<SosEvent> {
    const { data } = await api.post<SosEvent>(
      '/emergency/sos/trigger/',
      payload,
    );
    return data;
  },

  async listSosEvents(
    filters: { profile_id?: string; status?: SosStatus } = {},
  ): Promise<SosEvent[]> {
    const { data } = await api.get<ListResponse<SosEvent>>(
      '/emergency/sos/events/',
      { params: filters },
    );
    return unwrapList(data);
  },

  async getSosEvent(id: string): Promise<SosEvent> {
    const { data } = await api.get<SosEvent>(`/emergency/sos/events/${id}/`);
    return data;
  },

  async resolveSosEvent(
    id: string,
    status: 'RESOLVIDO' | 'FALSO_ALARME' | 'SOCORRO_A_CAMINHO',
  ): Promise<SosEvent> {
    const { data } = await api.patch<SosEvent>(
      `/emergency/sos/events/${id}/resolve/`,
      { status },
    );
    return data;
  },

  async getSosNotificationsReport(
    id: string,
  ): Promise<SosNotificationsReport> {
    const { data } = await api.get<SosNotificationsReport>(
      `/emergency/sos/events/${id}/notifications/`,
    );
    return data;
  },
};
