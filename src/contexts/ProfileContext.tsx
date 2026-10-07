import { createContext } from 'react';

export type ProfileType =
  | 'TITULAR'
  | 'DEPENDENTE_CRIANCA'
  | 'DEPENDENTE_IDOSO';

export type ViewMode =
  | 'PADRAO'
  | 'IDOSO'
  | 'ESCURO'
  | 'IDOSO_ESCURO';

export type ProfileSummary = {
  id: string;
  full_name: string;
  profile_type: ProfileType;
  gender_biologic: 'M' | 'F';
  date_of_birth: string;
  view_mode_preference: ViewMode;
};

export interface ProfileContextData {
  /** Perfil atualmente em foco (pode ser titular, dependente ou cuidando) */
  activeProfile: ProfileSummary | null;
  /** Todos os perfis que o usuário pode acessar */
  availableProfiles: ProfileSummary[];
  /** Troca o perfil ativo (persiste em localStorage) */
  setActiveProfile: (profile: ProfileSummary) => void;
  /** Indica se há mais de um perfil disponível */
  hasMultipleProfiles: boolean;
}

export const STORAGE_KEY = '@vitaly:active-profile-id';

export const ProfileContext = createContext<ProfileContextData | undefined>(
  undefined
);