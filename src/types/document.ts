import type { DateString, DateTimeString, UUID } from './common';

export type DocumentType =
  | 'RECEITA_MEDICA'
  | 'EXAME_LABORATORIAL'
  | 'CARTEIRA_VACINACAO'
  | 'OUTRO';

export type ProcessedStatus = 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED';


export interface MedicalDocument {
  id: UUID;
  profile: UUID;
  profile_name: string;
  uploaded_by_user: UUID;
  uploaded_by_name: string; // email do uploader
  document_type: DocumentType;
  title: string;
  storage_url: string | null;
  document_date: DateString | null;
  issuing_doctor_name: string | null;
  issuing_institution: string | null;
  is_processed_by_ai: boolean;
  processed_status: ProcessedStatus;
  uploaded_at: DateTimeString;
}


export interface UploadMedicalDocumentPayload {
  profile: UUID;
  document_type: DocumentType;
  title: string;
  file: File; // navegador
  document_date?: DateString | null;
  issuing_doctor_name?: string | null;
  issuing_institution?: string | null;
}