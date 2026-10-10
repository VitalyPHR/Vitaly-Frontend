export type ProfileType = 'TITULAR' | 'DEPENDENTE_CRIANCA' | 'DEPENDENTE_IDOSO';
export type GenderBiologic = 'M' | 'F';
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