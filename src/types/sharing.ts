import type { DateTimeString, UUID } from './common';
import type { EmergencyProfilePublic } from './emergency';

export type SharedLinkScope =
  | 'PERFIL_EMERGENCIA'
  | 'DOCUMENTO_UNICO'
  | 'PRONTUARIO_COMPLETO';


export interface CreateSharedLinkPayload {
  profile_id: UUID;
  scope: SharedLinkScope;
  expires_at: DateTimeString;
  max_views?: number | null;
  resource_id?: UUID | null; // obrigatório só para DOCUMENTO_UNICO
}


export interface SharedLink {
  id: UUID;
  profile: UUID;
  created_by_user: UUID;
  created_by_email: string;
  scope: SharedLinkScope;
  resource_id: UUID | null;
  access_token: string;
  share_url: string;
  expires_at: DateTimeString;
  max_views: number | null;
  view_count: number;
  revoked_at: DateTimeString | null;
  created_at: DateTimeString;
  is_expired: boolean;
  is_revoked: boolean;
  is_view_limit_reached: boolean;
  is_active: boolean;
}


export interface PublicSharedLinkEnvelope {
  scope: SharedLinkScope;
  expires_at: DateTimeString;
  views_remaining: number | null;
}

export interface PublicEmergencyResponse {
  link: PublicSharedLinkEnvelope;
  data: EmergencyProfilePublic;
}


export interface PublicDocumentResponse {
  link: PublicSharedLinkEnvelope;
  data: Record<string, unknown>;
}


export interface PublicFullRecordResponse {
  link: PublicSharedLinkEnvelope;
  data: Record<string, unknown>;
}