import type { DateTimeString, UUID } from './common';

export type CaregiverStatus = 'PENDENTE' | 'ATIVO' | 'REVOGADO';
export type CaregiverPermission =
  | 'VISUALIZACAO'
  | 'GESTAO_COMPLETA'
  | 'APENAS_EMERGENCIA';

export interface CaregiverLink {
  id: string;
  caregiver_user: string | null;
  caregiver_email: string | null;
  dependent_profile: string;
  dependent_profile_name: string;
  permission_level: CaregiverPermission;
  status: CaregiverStatus;
  invite_token: string | null;
  invited_email: string | null;
  invite_expires_at: string | null;
  granted_at: string;
  revoked_at: string | null;
}

export interface InviteCaregiverPayload {
  dependent_profile_id: string;
  caregiver_email: string;
  permission_level: CaregiverPermission;
}

export interface CaregiverInviteInfo {
  dependent_profile_name: string;
  invited_by_email: string;
  expires_at: DateTimeString;
  status: CaregiverStatus;
}

export interface MyPendingInvite {
  id: UUID;
  invite_token: string;
  dependent_profile: UUID;
  dependent_profile_name: string;
  invited_by_email: string;
  permission_level: CaregiverPermission;
  invite_expires_at: DateTimeString;
}