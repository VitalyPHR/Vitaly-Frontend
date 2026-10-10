import type { GenderBiologic } from './auth';


export type ViewModePreference =
  | 'PADRAO'
  | 'IDOSO'
  | 'ESCURO'
  | 'IDOSO_ESCURO';

export interface Profile {
  id: string;
  owner_user: string;
  owner_email?: string;
  linked_user: string | null;
  linked_user_email?: string | null;
  profile_type: ProfileType;
  full_name: string;
  cpf: string | null;
  gender_biologic: GenderBiologic;
  date_of_birth: string;
  view_mode_preference: ViewModePreference;
  created_at: string;
  updated_at: string;
}

export interface CreateDependentPayload {
  full_name: string;
  cpf?: string;
  gender_biologic: GenderBiologic;
  date_of_birth: string;
  profile_type: ProfileType;
  view_mode_preference?: ViewModePreference;
}

export interface UpdateProfilePayload {
  full_name?: string;
  cpf?: string;
  gender_biologic?: GenderBiologic;
  date_of_birth?: string;
  view_mode_preference?: ViewModePreference;
}

import type { DateString, DateTimeString, UUID } from './common';


export type ProfileType =
  | 'TITULAR'
  | 'DEPENDENTE_CRIANCA'
  | 'DEPENDENTE_IDOSO';

export type ViewMode = 'PADRAO' | 'IDOSO' | 'ESCURO' | 'IDOSO_ESCURO';

// ─────────────────────────────────────────────────────────────
// SUMMARY — usado dentro de `User.profile` e `User.dependents_summary`
// ─────────────────────────────────────────────────────────────
export interface ProfileSummary {
  id: UUID;
  full_name: string;
  profile_type: ProfileType;
  gender_biologic: GenderBiologic;
  date_of_birth: DateString;
  view_mode_preference: ViewMode;
}

// ─────────────────────────────────────────────────────────────
// FULL — `/profiles/me/`, `/dependents/{id}/`
// ─────────────────────────────────────────────────────────────
export interface Profile {
  id: UUID;
  owner_user: UUID;
  linked_user: UUID | null;
  profile_type: ProfileType;
  full_name: string;
  cpf: string | null;
  gender_biologic: GenderBiologic;
  date_of_birth: DateString;
  view_mode_preference: ViewMode;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

// ─────────────────────────────────────────────────────────────
// PAYLOADS
// ─────────────────────────────────────────────────────────────

/**
 * Criação de dependente (`ProfileCreateSerializer`).
 * `owner_user` é injetado pelo backend (HiddenField), não vai no payload.
 */
export interface CreateDependentPayload {
  profile_type: Exclude<ProfileType, 'TITULAR'>; // só dependente
  full_name: string;
  cpf?: string;
  gender_biologic: GenderBiologic;
  date_of_birth: DateString;
  view_mode_preference?: ViewMode;
}

/**
 * Update de perfil (`ProfileUpdateSerializer`).
 * Todos os campos opcionais.
 */
export interface UpdateProfilePayload {
  full_name?: string;
  cpf?: string;
  gender_biologic?: GenderBiologic;
  date_of_birth?: DateString;
  view_mode_preference?: ViewMode;
}

/**
 * Vincula um perfil dependente a uma conta de usuário existente.
 */
export interface LinkUserToProfilePayload {
  user_id: UUID;
}