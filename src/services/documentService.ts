import api from '@/lib/axios';
import { unwrapList, type ListResponse } from '@/lib/apiHelpers';
import type { MedicalDocument, DocumentType } from '@/types';

export interface UploadDocumentPayload {
  profile: string;
  document_type: DocumentType;
  title: string;
  file: File;
  document_date?: string | null;
  issuing_doctor_name?: string | null;
  issuing_institution?: string | null;
}

export const documentService = {
  async list(profileId: string): Promise<MedicalDocument[]> {
    const { data } = await api.get<ListResponse<MedicalDocument>>('/documents/', {
      params: { profile_id: profileId, page_size: 50 },
    });
    return unwrapList(data);
  },

  async get(id: string): Promise<MedicalDocument> {
    const { data } = await api.get<MedicalDocument>(`/documents/${id}/`);
    return data;
  },

  async upload(payload: UploadDocumentPayload): Promise<MedicalDocument> {
    const form = new FormData();
    form.append('profile', payload.profile);
    form.append('document_type', payload.document_type);
    form.append('title', payload.title);
    form.append('file', payload.file);
    if (payload.document_date) form.append('document_date', payload.document_date);
    if (payload.issuing_doctor_name)
      form.append('issuing_doctor_name', payload.issuing_doctor_name);
    if (payload.issuing_institution)
      form.append('issuing_institution', payload.issuing_institution);

    const { data } = await api.post<MedicalDocument>(
      '/documents/upload/',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/documents/${id}/`);
  },
};