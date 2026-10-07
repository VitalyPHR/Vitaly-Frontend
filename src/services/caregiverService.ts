import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { CaregiverLink, InviteCaregiverPayload } from '@/types';

export const caregiverService = {
  /** Lista cuidadores de um perfil (paginado) */
  async listCaregiversForProfile(profileId: string): Promise<CaregiverLink[]> {
    const { data } = await api.get<ListResponse<CaregiverLink>>(
      `/caregiver/${profileId}/caregivers/`,
    );
    return unwrapList(data);
  },

  /** Convida um cuidador por email (single) */
  async inviteCaregiver(
    payload: InviteCaregiverPayload,
  ): Promise<CaregiverLink> {
    const { data } = await api.post<CaregiverLink>(
      '/caregiver/invite/',
      payload,
    );
    return data;
  },

  /** Revoga acesso de um cuidador (single) */
  async revokeCaregiver(linkId: string): Promise<CaregiverLink> {
    const { data } = await api.post<CaregiverLink>(
      `/caregiver/revoke/${linkId}/`,
    );
    return data;
  },

  /** Dependentes que EU acompanho como cuidador (paginado) */
  async listMyDependentsAsCaregiver(): Promise<CaregiverLink[]> {
    const { data } = await api.get<ListResponse<CaregiverLink>>(
      '/caregiver/my-dependents/',
    );
    return unwrapList(data);
  },
};