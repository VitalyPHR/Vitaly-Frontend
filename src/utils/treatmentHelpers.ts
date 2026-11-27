import type { Treatment, TreatmentStockStatus } from '@/types';

/**
 * DRF serializa ArrayField(TimeField) de formas diferentes.
 * Aceita: "08:00", "08:00:00", "08:00:00.754Z".
 * Sempre devolve "08:00".
 */
export function formatTimeOfDay(raw: string): string {
  if (!raw) return '';
  const [h, m] = raw.split(':');
  if (!h || !m) return raw;
  return `${h.padStart(2, '0')}:${m.slice(0, 2)}`;
}

/**
 * Calcula o status do estoque no front, sem precisar
 * chamar /treatments/{id}/stock/ por tratamento.
 * Mesma regra do backend.
 */
export function calcStockStatus(t: {
  inventory_remaining_units: number | null;
  inventory_alert_threshold: number | null;
}): TreatmentStockStatus {
  const { inventory_remaining_units: remaining, inventory_alert_threshold: threshold } = t;
  if (remaining == null) return 'sem_controle';
  if (remaining === 0) return 'esgotado';
  if (threshold != null && remaining <= threshold) return 'estoque_baixo';
  return 'estoque_ok';
}

/**
 * Texto legível para o resumo de agendamento.
 */
export function describeSchedule(t: Treatment): string {
  if (t.is_prn) {
    return t.interval_minutes
      ? `Se necessário · mín. ${Math.round(t.interval_minutes / 60)}h entre doses`
      : 'Se necessário';
  }
  if (t.scheduling_mode === 'HORARIO_FIXO' && t.specific_times?.length) {
    return t.specific_times.map(formatTimeOfDay).join(' · ');
  }
  if (t.scheduling_mode === 'A_PARTIR_ULTIMA_DOSE' && t.interval_minutes) {
    const hours = Math.round((t.interval_minutes / 60) * 10) / 10;
    return `A cada ${hours}h (a partir da última dose)`;
  }
  return 'Sem agendamento definido';
}

/**
 * Quebra `active_principle` em princípios individuais.
 * Suporta os separadores que existem nos dados: `;`, `+`, `,`.
 * Ex: "Losartana; Hidroclorotiazida" → ["Losartana", "Hidroclorotiazida"]
 */
export function parsePrinciples(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[;+,]/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Texto legível para o nome do medicamento (catálogo ou livre).
 */
export function medicationDisplayName(t: Treatment): string {
  return (
    t.medication_name ||
    t.custom_medication_name ||
    'Medicamento sem nome'
  );
}


/**
 * Normaliza um princípio ativo para comparação (mesma regra do backend):
 * remove acentos, colapsa espaços, lowercase.
 * Ex: "Ácido Acetilsalicílico" → "acido acetilsalicilico"
 */
export function normalizePrinciple(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}