import type { UUID } from './common';

export type ProductType =
  | 'NOVO'
  | 'BIOLOGICO'
  | 'SIMILAR'
  | 'GENÉRICO'
  | 'ESPECÍFICO'
  | 'FITOTERÁPICO'
  | 'TERAPIA_AVANCADA'
  | 'RADIOFARMACO'
  | 'OUTRO';

export type PrescriptionType =
  | 'SEM_TARJA'
  | 'VERMELHA'
  | 'VERMELHA_SOB_RESTRICAO'
  | 'PRETA'
  | 'AMARELA'
  | 'OUTRA';

export type InteractionSeverity = 'LEVE' | 'MODERADA' | 'GRAVE';


export interface Medication {
  id: UUID;
  commercial_name: string;
  active_principle: string;
  manufacturer: string | null;
  presentation: string | null;
  therapeutic_class: string | null;
  product_type: ProductType;
  prescription_type: PrescriptionType;
  anvisa_registration: string | null;
  imagem_url?: string | null;
  imageUrl?: string | null;
  image_url?: string | null;
  ean?: string | null;
}


export interface MedicationInteraction {
  id: UUID;
  medication_a: UUID;
  medication_a_name: string;
  medication_a_principle: string;
  medication_b: UUID;
  medication_b_name: string;
  medication_b_principle: string;
  severity: InteractionSeverity;
  description: string | null;
}