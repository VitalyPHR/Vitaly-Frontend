import type { DateTimeString, DecimalString, UUID } from './common';


export type BloodType =
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-'
  | 'DESCONHECIDO';

export interface EmergencyContact {
  id: UUID;
  profile: UUID;
  contact_name: string;
  phone_number: string;
  phone_secondary: string | null;
  relationship: string | null;
  priority_order: number;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

// ─────────────────────────────────────────────────────────────
// PERFIL DE EMERGÊNCIA
// ─────────────────────────────────────────────────────────────
/**
 * `EmergencyProfileSerializer` — uso autenticado.
 * `weight_kg` é DecimalField → string.
 */
export interface EmergencyProfile {
  id: UUID;
  profile: UUID;
  profile_name: string;
  public_token: string;
  blood_type: BloodType | null;
  weight_kg: DecimalString | null;
  is_organ_donor: boolean;
  allergies_list: string | null;
  continuous_medications: string | null;
  surgical_history: string | null;
  additional_notes: string | null;
  chronic_conditions_list: string | null;
  last_updated_at: DateTimeString;
  contacts: EmergencyContact[];
}

export interface UpdateEmergencyProfilePayload {
  blood_type?: BloodType | null;
  weight_kg?: string | number | null;
  is_organ_donor?: boolean;
  allergies_list?: string | null;
  continuous_medications?: string | null;
  surgical_history?: string | null;
  additional_notes?: string | null;
  chronic_conditions_list?: string | null;
}


export interface EmergencyProfilePublic {
  profile_name: string;
  blood_type: BloodType | null;
  weight_kg: DecimalString | null;
  is_organ_donor: boolean;
  allergies_list: string | null;
  continuous_medications: string | null;
  chronic_conditions_list: string | null;
  surgical_history: string | null;
  additional_notes: string | null;
  last_updated_at: DateTimeString;
  contacts: EmergencyContact[];
}


export type SosTriggerSource =
  | 'APP_BUTTON'
  | 'WEARABLE_FALL_DETECT'
  | 'VOICE_COMMAND';

export type SosStatus =
  | 'ALERTA_DISPARADO'
  | 'SOCORRO_A_CAMINHO'
  | 'RESOLVIDO'
  | 'FALSO_ALARME';

export type NotificationDeliveryStatus = 'ENVIADO' | 'ENTREGUE' | 'FALHOU';

export interface SosNotification {
  id: UUID;
  emergency_contact: UUID | null;
  contact_name: string | null;
  contact_phone: string | null;
  notified_at: DateTimeString;
  delivery_status: NotificationDeliveryStatus;
}

export interface SosEvent {
  id: UUID;
  profile: UUID;
  profile_name: string;
  trigger_source: SosTriggerSource;
  event_datetime: DateTimeString;
  latitude: DecimalString | null;
  longitude: DecimalString | null;
  accuracy_meters: number | null;
  status: SosStatus;
  resolved_by_user: UUID | null;
  resolved_by_email: string | null;
  resolved_at: DateTimeString | null;
  notifications: SosNotification[];
}

export interface TriggerSosPayload {
  profile_id: UUID;
  trigger_source?: SosTriggerSource;
  latitude?: string | number | null;
  longitude?: string | number | null;
  accuracy_meters?: number | null;
}

export interface SosNotificationsReport {
  event_id: UUID;
  profile_name: string;
  event_datetime: DateTimeString;
  status: SosStatus;
  summary: {
    total: number;
    delivered: number;
    failed: number;
    pending: number;
  };
  notifications: SosNotification[];
}

export interface ResolveSosPayload {
  status: Extract<SosStatus, 'RESOLVIDO' | 'FALSO_ALARME' | 'SOCORRO_A_CAMINHO'>;
}