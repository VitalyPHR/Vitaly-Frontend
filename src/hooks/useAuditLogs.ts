import { useQuery } from '@tanstack/react-query';

import { auditService, type AuditFilters } from '@/services/auditService';
import { qk } from '@/lib/queryKeys';

export function useAuditLogs(filters: AuditFilters = {}) {
  return useQuery({
    queryKey: qk.auditLogs(filters),
    queryFn: () => auditService.list(filters),
  });
}