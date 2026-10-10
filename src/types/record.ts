import type { DateString, DateTimeString, DecimalString, UUID } from './common';


export interface LabResult {
  id: UUID;
  profile: UUID;
  profile_name: string;
  source_document: UUID | null;
  source_document_title: string | null;
  test_name: string;
  result_value: DecimalString | null;
  result_unit: string | null;
  reference_range_low: DecimalString | null;
  reference_range_high: DecimalString | null;
  collected_at: DateString;
  created_at: DateTimeString;
  is_above_reference: boolean | null;
  is_below_reference: boolean | null;
}


export interface VaccinationRecord {
  id: UUID;
  profile: UUID;
  profile_name: string;
  source_document: UUID | null;
  vaccine_name: string;
  dose_label: string | null;
  batch_number: string | null;
  administered_at: DateString;
  next_dose_due_at: DateString | null;
  administered_at_location: string | null;
  created_at: DateTimeString;
  days_until_next_dose: number | null;
}