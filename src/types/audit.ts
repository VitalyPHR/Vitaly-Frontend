import type { DateTimeString, UUID } from './common';

export type AuditAction =
  | 'VISUALIZACAO'
  | 'CRIACAO'
  | 'ACEITO'
  | 'EDICAO'
  | 'EXCLUSAO'
  | 'REMOCAO'
  | 'COMPARTILHAMENTO'
  | 'VINCULAR_USUARIO'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PASSWORD_RESET'
  | 'PASSWORD_RESET_CONFIRM'
  | 'PASSWORD_CHANGE'
  | 'REGISTRO'
  | 'CONFIRM_DOSE'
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