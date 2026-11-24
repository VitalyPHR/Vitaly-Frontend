import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type {
  CaregiverLink,
  InviteCaregiverPayload,
  CaregiverInviteInfo,
  MyPendingInvite,
} from '@/types';

export const caregiverService = {
  /** Lista cuidadores de um perfil (usado pelo owner) — paginado */
  async listCaregiversForProfile(profileId: string): Promise<CaregiverLink[]> {
    const { data } = await api.get<ListResponse<CaregiverLink>>(
      `/caregiver/${profileId}/caregivers/`,
    );
    return unwrapList(data);
  },

  /** Convida um cuidador por email */
  async inviteCaregiver(
    payload: InviteCaregiverPayload,
  ): Promise<CaregiverLink> {
    const { data } = await api.post<CaregiverLink>(
      '/caregiver/invite/',
      payload,
    );
    return data;
  },

  /** Metadados públicos de um convite (sem auth) */
  async getInviteInfo(token: string): Promise<CaregiverInviteInfo> {
    const { data } = await api.get<CaregiverInviteInfo>(
      `/caregiver/invite-info/${token}/`,
    );
    return data;
  },

  /** Aceita um convite (requer login) */
  async acceptInvite(token: string): Promise<CaregiverLink> {
    const { data } = await api.post<CaregiverLink>(
      `/caregiver/accept/${token}/`,
    );
    return data;
  },

  /** Revoga acesso de um cuidador */
  async revokeCaregiver(linkId: string): Promise<CaregiverLink> {
    const { data } = await api.post<CaregiverLink>(
      `/caregiver/revoke/${linkId}/`,
    );
    return data;
  },

  /** Convites de cuidado PENDENTES para mim (como cuidador) — paginado */
  async listMyPendingInvites(): Promise<MyPendingInvite[]> {
    const { data } = await api.get<ListResponse<MyPendingInvite>>(
      '/caregiver/my-invites/',
    );
    return unwrapList(data);
  },

  /** Dependentes que EU ACOMPANHO como cuidador ativo — paginado */
  async listMyDependentsAsCaregiver(): Promise<CaregiverLink[]> {
    const { data } = await api.get<ListResponse<CaregiverLink>>(
      '/caregiver/my-dependents/',
    );
    return unwrapList(data);
  },
};