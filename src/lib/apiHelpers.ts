import type { AxiosResponse } from 'axios';

/**
 * Formato de resposta paginada do DRF.
 * Ref: https://www.django-rest-framework.org/api-guide/pagination/
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/**
 * Tipagem que aceita tanto array cru quanto resposta paginada.
 * Útil quando nem todos os endpoints usam paginação.
 */
export type ListResponse<T> = T[] | PaginatedResponse<T>;

/**
 * Desempacota uma resposta de listagem do DRF.
 *
 * - Se vier paginada (`{ count, results }`), retorna `results`.
 * - Se vier array direto, retorna o array.
 *
 * Uso típico:
 *   const { data } = await api.get<ListResponse<Profile>>('/dependents/');
 *   return unwrapList(data);
 */
export function unwrapList<T>(data: ListResponse<T>): T[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && Array.isArray(data.results)) {
    return data.results;
  }
  return [];
}

/**
 * Atalho para requisições axios: pega a resposta, desempacota e devolve a lista.
 */
export async function unwrapListResponse<T>(
  promise: Promise<AxiosResponse<ListResponse<T>>>,
): Promise<T[]> {
  const { data } = await promise;
  return unwrapList(data);
}