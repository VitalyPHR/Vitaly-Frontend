import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  documentService,
  type UploadDocumentPayload,
} from '@/services/documentService';
import { qk } from '@/lib/queryKeys';

export function useDocuments(profileId: string | undefined) {
  return useQuery({
    queryKey: profileId ? qk.documents(profileId) : ['documents'],
    queryFn: () => documentService.list(profileId!),
    enabled: !!profileId,
  });
}

export function useDocument(id: string | null | undefined) {
  return useQuery({
    queryKey: ['documents', 'detail', id],
    queryFn: () => documentService.get(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,  
    retry: 0,       
  });
}

export function useUploadDocument(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UploadDocumentPayload) =>
      documentService.upload(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.documents(profileId) });
    },
  });
}

export function useDeleteDocument(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => documentService.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.documents(profileId) });
    },
  });
}