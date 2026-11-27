import { calcStockStatus } from '@/utils/treatmentHelpers';
import type { Treatment, TreatmentSchedule } from '@/types';

export type DayAdherenceStatus =
  | 'complete'
  | 'pending'
  | 'missed'
  | 'future'
  | 'empty';

export type ShiftKey = 'MANHA' | 'TARDE' | 'NOITE';

export interface WeekDayInfo {
  key: string;
  shortWeekday: string;
  dayNumber: number;
  date: Date;
  isToday: boolean;
  isFuture: boolean;
  isPast: boolean;
}

export interface LowStockAlert {
  label: string;
  tone: 'warning' | 'critical';
}

const WEEKDAY_SHORT_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const LOWER_PREPOSITIONS = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

const USAGE_INSTRUCTION_PATTERNS: RegExp[] = [
  /\b(em jejum)\b/i,
  /\b(ap[óo]s o caf[ée](?: da manh[ãa])?)\b/i,
  /\b(ap[óo]s as refei[çc][õo]es)\b/i,
  /\b(ap[óo]s o almo[çc]o)\b/i,
  /\b(ap[óo]s o jantar)\b/i,
  /\b(antes das refei[çc][õo]es)\b/i,
  /\b(antes do caf[ée](?: da manh[ãa])?)\b/i,
  /\b(antes do almo[çc]o)\b/i,
  /\b(antes do jantar)\b/i,
  /\b(antes de dormir)\b/i,
  /\b(ao deitar)\b/i,
  /\b(ao acordar)\b/i,
  /\b(com [áa]gua)\b/i,
  /\b(com alimentos?)\b/i,
  /\b(com comida)\b/i,
  /\b(junto [àa]s? refei[çc][õo]es?)\b/i,
  /\b(se necess[áa]rio)\b/i,
];

export const SHIFT_ORDER: ShiftKey[] = ['MANHA', 'TARDE', 'NOITE'];

export const SHIFT_LABELS: Record<ShiftKey, string> = {
  MANHA: 'Manhã',
  TARDE: 'Tarde',
  NOITE: 'Noite',
};

export function capitalizeFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toLocaleUpperCase('pt-BR') + trimmed.slice(1);
}

export function formatDisplayName(name?: string | null): string {
  if (!name?.trim()) return '';
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('pt-BR');
      if (index > 0 && LOWER_PREPOSITIONS.has(lower)) return lower;
      return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
    })
    .join(' ');
}

export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * Formata data com capitalização correta em português:
 * Ex.: "Quinta-feira, 19 de novembro"
 */
export function formatPortugueseDate(date: Date): string {
  const raw = date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return capitalizeFirst(raw);
}

/**
 * Formata data curta para o título da agenda quando outro dia da semana está selecionado.
 * Ex.: "Qua, 18 de novembro"
 */
export function formatShortSelectedDate(date: Date): string {
  const weekday = capitalizeFirst(
    date
      .toLocaleDateString('pt-BR', { weekday: 'short' })
      .replace(/\.$/, '')
  );
  const dayMonth = date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
  });
  return `${weekday}, ${dayMonth}`;
}

export function formatTimeHHMM(isoString: string | null | undefined): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (!Number.isFinite(date.getTime())) return '';
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Retorna os 7 dias da semana (Seg a Dom) que contêm `referenceDate`.
 */
export function getCurrentWeekDays(referenceDate: Date): WeekDayInfo[] {
  const todayKey = toLocalDateKey(referenceDate);
  const dayOfWeek = referenceDate.getDay(); // 0 = Dom, 1 = Seg, ...
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + offsetToMonday
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + index
    );
    const key = toLocalDateKey(date);
    return {
      key,
      shortWeekday: WEEKDAY_SHORT_PT[index],
      dayNumber: date.getDate(),
      date,
      isToday: key === todayKey,
      isFuture: key > todayKey,
      isPast: key < todayKey,
    };
  });
}

export function getDayAdherenceStatus(
  daySchedules: TreatmentSchedule[],
  day: WeekDayInfo
): DayAdherenceStatus {
  if (day.isFuture) return 'future';
  if (daySchedules.length === 0) return 'empty';

  const allTaken = daySchedules.every((dose) => dose.status === 'TOMADO');
  if (allTaken) return 'complete';

  const hasMissed = daySchedules.some((dose) => dose.status === 'FALHADO');
  if (hasMissed || day.isPast) return 'missed';

  return 'pending';
}

export function getShiftForDate(isoString: string): ShiftKey {
  const date = new Date(isoString);
  const hour = Number.isFinite(date.getTime()) ? date.getHours() : 8;
  if (hour >= 5 && hour < 12) return 'MANHA';
  if (hour >= 12 && hour < 18) return 'TARDE';
  return 'NOITE';
}

function formatRouteTag(route?: string | null): string | null {
  const trimmed = route?.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLocaleLowerCase('pt-BR');
  if (lower === 'oral' || lower === 'via oral') return 'Via oral';
  if (lower.startsWith('via ') || lower.startsWith('uso ')) {
    return capitalizeFirst(lower);
  }
  return capitalizeFirst(lower);
}

/**
 * Separa posologia ("2 comprimidos") de eventual tag discreta de instrução de uso
 * ("Em jejum", "Após o café", "Via oral").
 */
export function parseDosageAndInstruction(
  rawDosage?: string | null,
  administrationRoute?: string | null
): { dosage: string; instructionTag: string | null } {
  const trimmed = rawDosage?.trim();
  const routeFallback = formatRouteTag(administrationRoute);

  if (!trimmed) {
    return {
      dosage: 'Conforme prescrição',
      instructionTag: routeFallback,
    };
  }

  // Número puro -> comprimido(s)
  if (/^\d+([.,]\d+)?$/.test(trimmed)) {
    const num = Number(trimmed.replace(',', '.'));
    return {
      dosage: num === 1 ? '1 comprimido' : `${trimmed} comprimidos`,
      instructionTag: routeFallback,
    };
  }

  // Separador explícito (·, —, -, |)
  const sepMatch = trimmed.match(/^(.+?)\s*(?:·|—|\|| - )\s*(.+)$/);
  if (sepMatch) {
    const left = sepMatch[1].trim();
    const right = sepMatch[2].trim();
    if (left && right && right.length <= 36) {
      return {
        dosage: left,
        instructionTag: capitalizeFirst(right),
      };
    }
  }

  // Instrução de uso entre parênteses no final
  const parenMatch = trimmed.match(/^(.+?)\s*\(([^()]{2,34})\)\s*$/);
  if (parenMatch) {
    return {
      dosage: parenMatch[1].trim(),
      instructionTag: capitalizeFirst(parenMatch[2].trim()),
    };
  }

  // Padrões comuns em português dentro do texto
  for (const pattern of USAGE_INSTRUCTION_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      const cleanedDosage = trimmed
        .replace(pattern, '')
        .replace(/[,;:\-·\s]+$/g, '')
        .replace(/^[,;:\-·\s]+/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      if (cleanedDosage) {
        return {
          dosage: cleanedDosage,
          instructionTag: capitalizeFirst(match[1]),
        };
      }
    }
  }

  return {
    dosage: trimmed,
    instructionTag: routeFallback,
  };
}

/**
 * Retorna alerta discreto de estoque baixo somente quando aplicável.
 */
export function estimateLowStockAlert(
  treatment?: Treatment
): LowStockAlert | null {
  if (!treatment) return null;
  const status = calcStockStatus(treatment);

  if (status === 'esgotado') {
    return { label: 'Estoque esgotado', tone: 'critical' };
  }

  if (status !== 'estoque_baixo') {
    return null;
  }

  const remaining = treatment.inventory_remaining_units;
  if (remaining == null) {
    return { label: 'Estoque baixo', tone: 'warning' };
  }

  const unitsPerDose = Number(String(treatment.units_per_dose).replace(',', '.'));
  const validUnitsPerDose =
    Number.isFinite(unitsPerDose) && unitsPerDose > 0 ? unitsPerDose : 1;

  let dosesPerDay: number | null = null;
  if (
    treatment.scheduling_mode === 'HORARIO_FIXO' &&
    treatment.specific_times?.length
  ) {
    dosesPerDay = treatment.specific_times.length;
  } else if (treatment.interval_minutes && treatment.interval_minutes > 0) {
    dosesPerDay = 1440 / treatment.interval_minutes;
  }

  if (dosesPerDay && dosesPerDay > 0) {
    const daysLeft = Math.max(
      1,
      Math.floor(remaining / (dosesPerDay * validUnitsPerDose))
    );
    return {
      label: daysLeft === 1 ? 'Resta 1 dia' : `Restam ${daysLeft} dias`,
      tone: 'warning',
    };
  }

  return {
    label: remaining === 1 ? 'Resta 1 un.' : `Restam ${remaining} un.`,
    tone: 'warning',
  };
}
