import { useQuery } from '@tanstack/react-query';

import { auditService, type AuditFilters } from '@/services/auditService';
import { qk } from '@/lib/queryKeys';
import { useMemo } from 'react';

export function useAuditLogs(filters: AuditFilters = {}) {
  return useQuery({
    queryKey: qk.auditLogs(filters),
    queryFn: () => auditService.list(filters),
  });
}


export function useAuditLogsPaginated(filters: AuditFilters & { pageUrl?: string }) {
  const { pageUrl, ...rest } = filters;

  // Se veio pageUrl (next/previous), extrai os params dela
  const params = useMemo(() => {
    if (!pageUrl) return rest;
    const queryString = pageUrl.split('?')[1] ?? '';
    const pageParams: Record<string, string> = {};
    new URLSearchParams(queryString).forEach((v, k) => {
      pageParams[k] = v;
    });
    return { ...rest, ...pageParams };
  }, [rest, pageUrl]);

  return useQuery({
    queryKey: ['audit-logs', 'paginated', params],
    queryFn: () => auditService.listPaginated(params),
    staleTime: 1000 * 60,
  });
}