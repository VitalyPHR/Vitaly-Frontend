import type { DateTimeString, DecimalString, UUID } from './common';

export type TreatmentStatus = 'ATIVO' | 'PAUSADO' | 'CONCLUIDO';

export type SchedulingMode = 'HORARIO_FIXO' | 'A_PARTIR_ULTIMA_DOSE';

export type TreatmentScheduleStatus =
  | 'PENDENTE'
  | 'TOMADO'
  | 'ATRASADO'
  | 'FALHADO';

export type TreatmentStockStatus =
  | 'sem_controle'
  | 'estoque_baixo'
  | 'esgotado'
  | 'estoque_ok';

export interface TreatmentInteraction {
  id: UUID;
  medication_a: UUID;
  medication_a_name: string;
  medication_a_principle: string;
  medication_b: UUID;
  medication_b_name: string;
  medication_b_principle: string;
  severity: 'LEVE' | 'MODERADA' | 'GRAVE';
  description: string | null;
}

export interface Treatment {
  id: UUID;
  profile: UUID;
  medication: UUID | null;
  medication_name: string | null; // source='medication.commercial_name'
  medication_principle: string | null; 
  custom_medication_name: string | null;
  source_document: UUID | null;
  prescribing_doctor_name: string | null;
  administration_route: string | null;
  dosage_instruction: string;
  interval_minutes: number | null;
  specific_times: string[] | null; // ["08:00:00", "20:00:00"]
  is_prn: boolean;
  scheduling_mode: SchedulingMode;
  tolerance_window_minutes: number;
  start_datetime: DateTimeString;
  end_datetime: DateTimeString | null;
  inventory_total_units: number | null;
  inventory_remaining_units: number | null;
  units_per_dose: DecimalString; // DecimalField
  inventory_alert_threshold: number | null;
  status: TreatmentStatus;
  created_at: DateTimeString;
  updated_at: DateTimeString;
  interactions: TreatmentInteraction[];
}


export interface CreateTreatmentPayload {
  profile: UUID;
  medication?: UUID | null;
  custom_medication_name?: string | null;
  source_document?: UUID | null;
  prescribing_doctor_name?: string | null;
  administration_route?: string | null;
  dosage_instruction: string;
  interval_minutes?: number | null;
  specific_times?: string[] | null;
  is_prn?: boolean;
  scheduling_mode: SchedulingMode;
  tolerance_window_minutes?: number;
  start_datetime: DateTimeString;
  end_datetime?: DateTimeString | null;
  inventory_total_units?: number | null;
  inventory_remaining_units?: number | null;
  units_per_dose?: number | string; // aceita ambos no payload
  inventory_alert_threshold?: number | null;
  status?: TreatmentStatus;
}

export type UpdateTreatmentPayload = Partial<CreateTreatmentPayload>;


export interface TreatmentSchedule {
  id: UUID;
  treatment: UUID;
  scheduled_datetime: DateTimeString;
  taken_datetime: DateTimeString | null;
  status: TreatmentScheduleStatus;
  status_display: string;
  administered_by_user: UUID | null;
  // Derivados:
  medication_name: string | null;
  custom_medication_name: string | null;
  dosage_instruction: string;
  tolerance_window_minutes: number;
  can_confirm: boolean;
  is_late: boolean;
  window_expires_at: DateTimeString | null;
}

export interface ConfirmDosePayload {
  schedule_id: UUID;
}


export interface TreatmentStock {
  id: UUID;
  medication_name: string | null;
  custom_medication_name: string | null;
  inventory_total_units: number | null;
  inventory_remaining_units: number | null;
  inventory_alert_threshold: number | null;
  stock_status: TreatmentStockStatus;
}