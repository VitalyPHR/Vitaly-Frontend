import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type {
  Profile,
  CreateDependentPayload,
  UpdateProfilePayload,
} from '@/types';

export const profileService = {
  /** Perfil TITULAR do usuário logado (não é lista) */
  async getMyProfile(): Promise<Profile> {
    const { data } = await api.get<Profile>('/profiles/me/');
    return data;
  },

  /** Atualiza o perfil titular */
  async updateMyProfile(payload: UpdateProfilePayload): Promise<Profile> {
    const { data } = await api.patch<Profile>('/profiles/me/', payload);
    return data;
  },

  /** Lista todos os dependentes do usuário logado (paginado) */
  async listDependents(): Promise<Profile[]> {
    const { data } = await api.get<ListResponse<Profile>>('/dependents/');
    return unwrapList(data);
  },

  /** Detalhe de um dependente (não é lista) */
  async getDependent(id: string): Promise<Profile> {
    const { data } = await api.get<Profile>(`/dependents/${id}/`);
    return data;
  },

  /** Cria um novo dependente */
  async createDependent(payload: CreateDependentPayload): Promise<Profile> {
    const { data } = await api.post<Profile>('/dependents/', payload);
    return data;
  },

  /** Atualiza um dependente */
  async updateDependent(
    id: string,
    payload: UpdateProfilePayload,
  ): Promise<Profile> {
    const { data } = await api.patch<Profile>(`/dependents/${id}/`, payload);
    return data;
  },

  /** Remove (soft delete) um dependente */
  async deleteDependent(id: string): Promise<void> {
    await api.delete(`/dependents/${id}/`);
  },
};