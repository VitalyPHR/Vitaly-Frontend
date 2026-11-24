import type { DateTimeString, UUID } from './common';
import type { ProfileSummary } from './profile';

export type UserRole = 'USUARIO_PRINCIPAL' | 'ADMIN';

export interface User {
  id: UUID;
  email: string;
  role: UserRole;
  created_at: DateTimeString;
  updated_at: DateTimeString;
  profile: ProfileSummary | null;
  dependents_summary: ProfileSummary[];
  caregiver_dependents_summary: ProfileSummary[];
}

export interface UserMinimal {
  id: UUID;
  email: string;
  role: UserRole;
}

export interface UserDevice {
  id: UUID;
  device_id: string;
  fingerprint_hash: string;
  user_agent: string | null;
  ip_address: string | null;
  created_at: DateTimeString;
  last_used: DateTimeString;
  is_active: boolean;
}