import type { DateTimeString, UUID } from './common';
import type { UserRole } from './user';

// ─────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────
export interface LoginPayload {
  email: string;
  password: string;
}

/**
 * Usuário retornado no login.
 * O token JWT vai em cookie httpOnly, então só o `user` aparece no body.
 */
export interface AuthUser {
  id: UUID;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  user: AuthUser;
}

// ─────────────────────────────────────────────────────────────
// REGISTRO
// ─────────────────────────────────────────────────────────────
export type GenderBiologic = 'M' | 'F';

export interface RegisterPayload {
  email: string;
  password1: string;
  password2: string;
  full_name: string;
  cpf?: string;
  gender_biologic: GenderBiologic;
  date_of_birth: string; // "YYYY-MM-DD"
  terms_accepted: boolean;
  marketing_consent?: boolean;
}

// ─────────────────────────────────────────────────────────────
// PASSWORD RESET
// ─────────────────────────────────────────────────────────────
export interface PasswordResetRequestPayload {
  email: string;
}

export interface PasswordResetConfirmPayload {
  token: string;
  new_password1: string;
  new_password2: string;
}

// ─────────────────────────────────────────────────────────────
// PASSWORD CHANGE (autenticado)
// ─────────────────────────────────────────────────────────────
export interface PasswordChangePayload {
  old_password: string;
  new_password1: string;
  new_password2: string;
}

// ─────────────────────────────────────────────────────────────
// CONSENTIMENTOS (tabela ConsentRecord)
// ─────────────────────────────────────────────────────────────
export type ConsentType =
  | 'TERMOS_DE_USO'
  | 'DADOS_SENSIVEIS_SAUDE'
  | 'COMUNICACAO_MARKETING';

export interface ConsentRecord {
  id: UUID;
  user: UUID;
  consent_type: ConsentType;
  terms_version: string;
  granted_at: DateTimeString;
  revoked_at: DateTimeString | null;
  ip_address: string | null;
}

// ─────────────────────────────────────────────────────────────
// LOGIN SOCIAL
// ─────────────────────────────────────────────────────────────
export type SocialProvider = 'google' | 'facebook' | 'apple';

export interface SocialLoginPayload {
  provider: SocialProvider;
  access_token: string;
  id_token?: string;
}