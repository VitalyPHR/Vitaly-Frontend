import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { AccessAuditLog, AuditAction } from '@/types';
import type { PaginatedResponse } from '@/types'

export interface AuditFilters {
  profile_id?: string;
  action?: AuditAction;
  resource_type?: string;
  from_date?: string;
  to_date?: string;
}

export const auditService = {
  async list(filters: AuditFilters = {}): Promise<AccessAuditLog[]> {
    const { data } = await api.get<ListResponse<AccessAuditLog>>(
      '/audit-logs/',
      { params: filters },
    );
    return unwrapList(data);
  },

  async get(id: string): Promise<AccessAuditLog> {
    const { data } = await api.get<AccessAuditLog>(`/audit-logs/${id}/`);
    return data;
  },

  /**
   * Versão paginada — retorna count/next/previous/results.
   * Usada quando a tela precisa mostrar navegação entre páginas.
   */
  async listPaginated(filters: AuditFilters = {}): Promise<
    PaginatedResponse<AccessAuditLog>
  > {
    const { data } = await api.get<PaginatedResponse<AccessAuditLog>>(
      '/audit-logs/',
      { params: filters },
    );
    return data;
  },
};