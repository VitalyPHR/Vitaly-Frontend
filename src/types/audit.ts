import type { DateTimeString, UUID } from './common';

export type AuditAction =
  | 'VISUALIZACAO'
  | 'CRIACAO'
  | 'EDICAO'
  | 'EXCLUSAO'
  | 'COMPARTILHAMENTO'
  | 'LOGIN'
  | 'LOGOUT'
  | 'REGISTRO'
  | 'CONSULTA_INTERACAO_EXTERNA';

  
export interface AccessAuditLog {
  id: UUID;
  acting_user: UUID | null;
  acting_user_email: string | null;
  profile: UUID | null;
  profile_name: string | null;
  action: AuditAction;
  action_display: string;
  resource_type: string;
  resource_id: UUID | null;
  ip_address: string | null;
  created_at: DateTimeString;
}