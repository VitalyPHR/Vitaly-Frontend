import { useState, type SVGProps } from 'react';
import {
  Droplets,
  Pill,
  PillBottle,
  SprayCan,
  Syringe,
  Tablets,
  type LucideIcon,
} from 'lucide-react';
import type { Medication } from '@/types';

export type PharmaceuticalForm =
  | 'tablet'
  | 'capsule'
  | 'drops'
  | 'liquid'
  | 'topical'
  | 'injectable'
  | 'spray'
  | 'default';

/**
 * Ícone SVG de bisnaga (pomadas, cremes e géis dermatológicos)
 * compatível com o traço 2px do Lucide para o fallback sem foto.
 */
function OintmentTubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M7 3h10l-1.5 13a2 2 0 0 1-2 1.8h-3a2 2 0 0 1-2-1.8L7 3Z" />
      <path d="M5 3h14" />
      <path d="M10 17.8V21h4v-3.2" />
      <path d="M10 9h4" />
    </svg>
  );
}

/**
 * Dicionário local opcional de overrides por EAN ou chave sanitizada ("NOME + CONCENTRACAO").
 */
const LOCAL_MEDICATION_IMAGE_MAP: Record<string, string> = {};
const LOCAL_EAN_IMAGE_MAP: Record<string, string> = {};

const DEFAULT_IMAGE_SEARCH_ENDPOINT = 'https://tse2.mm.bing.net/th';

/**
 * Sanitiza um texto de medicamento para uso em chaves de busca ou URLs:
 * remove acentos, converte vírgula decimal em ponto, remove caracteres especiais
 * e colapsa múltiplos espaços em um único espaço em caixa alta.
 * Ex: "Aradois® 100 mg - Com Rev" -> "ARADOIS 100 MG COM REV"
 */
export function sanitizeMedicationText(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d),(\d)/g, '$1.$2')
    .toUpperCase()
    .replace(/[^A-Z0-9.\s/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extrai a concentração principal da string de apresentação ou posologia.
 * Ex: "100 MG COM REV CT BL AL PLAS INC X 30" -> "100 MG"
 * Ex: "500 MG/5 ML SUSP OR CT FR X 100 ML" -> "500 MG/5 ML"
 */
export function extractConcentration(
  presentation: string | null | undefined,
): string {
  if (!presentation) return '';
  const sanitized = sanitizeMedicationText(presentation);
  const match = sanitized.match(
    /\b(\d+(?:\.\d+)?\s*(?:MG|MCG|G|ML|UI)(?:\s*\/\s*\d*(?:\.\d+)?\s*(?:MG|MCG|G|ML|UI))?)\b/,
  );
  if (!match) return '';
  return match[1].replace(/\s+/g, ' ').trim();
}

/**
 * Analisa a string de apresentação da ANVISA, posologia ou via de administração
 * (ex: COM REV, CAP, SOL OR, GOTAS, POM, CREM, INJ, SPRAY) para identificar a forma farmacêutica.
 */
export function resolvePharmaceuticalForm(
  presentation: string | null | undefined,
  administrationRoute?: string | null,
): PharmaceuticalForm {
  const combined = [presentation, administrationRoute]
    .filter(Boolean)
    .join(' ');
  if (!combined) return 'default';
  const normalized = sanitizeMedicationText(combined);

  if (
    /\b(INJ|INJETAVEL|AMP|AMPOLA|SER|SERINGA|SC|IM|IV|INFUS|INTRAVENOSA|INTRAMUSCULAR|SUBCUTANEA)\b/.test(
      normalized,
    )
  ) {
    return 'injectable';
  }

  if (
    /\b(SPRAY|AER|AEROSSOL|INAL|INALATORIO|INALATORIA|NEB|NASAL|JATO)\b/.test(
      normalized,
    )
  ) {
    return 'spray';
  }

  if (
    /\b(POM|POMADA|CREM|CREME|GEL|UNG|UNGUENTO|LOC|LOCAO|BG|BISNAGA|DERM|TOPICO|TOPICA)\b/.test(
      normalized,
    )
  ) {
    return 'topical';
  }

  if (
    /\b(GOTAS|GTS|GOTA|COLIRIO|SOL OFT|OFTALMICA|OFTALMICO)\b/.test(normalized)
  ) {
    return 'drops';
  }

  if (
    /\b(SOL OR|SOL ORAL|SOLUCAO|SUSP|SUSPENSAO|XPE|XAROPE|ELX|ELIXIR|FR|FRASCO|LIQ)\b/.test(
      normalized,
    )
  ) {
    return 'liquid';
  }

  if (/\b(CAP|CAPS|CAPSULA|CAPSULAS)\b/.test(normalized)) {
    return 'capsule';
  }

  if (
    /\b(COM|COM REV|COMP|COMPRIMIDO|COMPRIMIDOS|DRG|DRAGEA|PAST|PASTILHA|SUBL|SUBLINGUAL)\b/.test(
      normalized,
    )
  ) {
    return 'tablet';
  }

  return 'default';
}

const FORM_SEARCH_HINT: Record<PharmaceuticalForm, string> = {
  tablet: 'comprimidos caixa',
  capsule: 'capsulas caixa',
  drops: 'gotas frasco caixa',
  liquid: 'solucao frasco caixa',
  topical: 'pomada creme bisnaga',
  injectable: 'ampola injetavel caixa',
  spray: 'spray frasco caixa',
  default: 'caixa remedio',
};

export type MedicationLike = Partial<Medication> & {
  imagem_url?: string | null;
  imageUrl?: string | null;
  image_url?: string | null;
  ean?: string | null;
  // Campos compatíveis com Treatment / TreatmentSchedule:
  medication_name?: string | null;
  custom_medication_name?: string | null;
  medication_principle?: string | null;
  medication_presentation?: string | null;
  dosage_instruction?: string | null;
  administration_route?: string | null;
};

/**
 * Resolve a URL da foto real do medicamento seguindo a ordem de prioridade:
 * a) Campo `imagem_url` / `imageUrl` / `image_url` ou `ean` retornado pela busca da ANVISA.
 * b) Mapeamento local/dicionário ou endpoint de busca de imagem baseado no nome comercial + concentração
 *    (ex: "ARADOIS 100 MG"), sanitizando o texto para evitar caracteres especiais.
 */
export function getMedicationImageUrl(
  medicamento: MedicationLike | null | undefined,
): string | null {
  if (!medicamento) return null;

  // a.1) URL direta fornecida pelo backend
  const directUrl =
    medicamento.imagem_url?.trim() ||
    medicamento.imageUrl?.trim() ||
    medicamento.image_url?.trim();
  if (directUrl) {
    return directUrl;
  }

  // a.2) Resolução via código de barras EAN (caso exista no objeto da ANVISA)
  const cleanEan = medicamento.ean
    ? String(medicamento.ean).replace(/\D/g, '').trim()
    : '';
  if (cleanEan.length >= 8) {
    if (LOCAL_EAN_IMAGE_MAP[cleanEan]) {
      return LOCAL_EAN_IMAGE_MAP[cleanEan];
    }
    const envEanBase = import.meta.env.VITE_MEDICATION_EAN_IMAGE_URL as
      | string
      | undefined;
    if (envEanBase) {
      return `${envEanBase.replace(/\/$/, '')}/${encodeURIComponent(cleanEan)}.png`;
    }
    return `https://cdn-cosmos.bluesoft.com.br/products/${encodeURIComponent(cleanEan)}`;
  }

  // b) Mapeamento local/dicionário ou endpoint de busca baseado em nome comercial + concentração
  const sanitizedCommercial = sanitizeMedicationText(
    medicamento.commercial_name ||
      medicamento.medication_name ||
      medicamento.custom_medication_name,
  );
  const sanitizedPrinciple = sanitizeMedicationText(
    medicamento.active_principle || medicamento.medication_principle,
  );
  const presentationSource =
    medicamento.presentation ||
    medicamento.medication_presentation ||
    medicamento.dosage_instruction ||
    medicamento.commercial_name ||
    medicamento.medication_name ||
    medicamento.custom_medication_name;

  const concentration = extractConcentration(presentationSource);
  const baseName = sanitizedCommercial || sanitizedPrinciple;

  if (!baseName) return null;

  const alreadyHasConcentration =
    concentration && baseName.includes(concentration);
  const nameWithConcentration =
    concentration && !alreadyHasConcentration
      ? `${baseName} ${concentration}`.trim()
      : baseName;

  if (LOCAL_MEDICATION_IMAGE_MAP[nameWithConcentration]) {
    return LOCAL_MEDICATION_IMAGE_MAP[nameWithConcentration];
  }

  if (LOCAL_MEDICATION_IMAGE_MAP[baseName]) {
    return LOCAL_MEDICATION_IMAGE_MAP[baseName];
  }

  const customSearchEndpoint = import.meta.env
    .VITE_MEDICATION_IMAGE_SEARCH_URL as string | undefined;
  if (customSearchEndpoint) {
    return `${customSearchEndpoint}?q=${encodeURIComponent(nameWithConcentration)}`;
  }

  const form = resolvePharmaceuticalForm(
    medicamento.presentation ||
      medicamento.medication_presentation ||
      medicamento.dosage_instruction,
    medicamento.administration_route,
  );
  const formHint = FORM_SEARCH_HINT[form];
  const manufacturerHint = sanitizeMedicationText(medicamento.manufacturer)
    .split(' ')
    .slice(0, 1)
    .join('');

  const searchQuery = [
    'medicamento',
    nameWithConcentration,
    manufacturerHint,
    formHint,
  ]
    .filter(Boolean)
    .join(' ');

  return `${DEFAULT_IMAGE_SEARCH_ENDPOINT}?q=${encodeURIComponent(searchQuery)}&w=144&h=144&c=7&rs=1&p=0`;
}

const FORM_ICON_MAP: Record<
  PharmaceuticalForm,
  {
    Icon: LucideIcon | typeof OintmentTubeIcon;
    label: string;
  }
> = {
  tablet: { Icon: Tablets, label: 'Comprimido' },
  capsule: { Icon: Pill, label: 'Cápsula' },
  drops: { Icon: Droplets, label: 'Gotas / Solução oftálmica ou oral' },
  liquid: { Icon: PillBottle, label: 'Frasco / Solução oral' },
  topical: { Icon: OintmentTubeIcon, label: 'Bisnaga / Pomada ou creme' },
  injectable: { Icon: Syringe, label: 'Injetável / Ampola ou seringa' },
  spray: { Icon: SprayCan, label: 'Spray / Inalatório' },
  default: { Icon: Pill, label: 'Medicamento' },
};

const SIZE_CLASSES = {
  sm: {
    box: 'h-9 w-9 rounded-lg',
    icon: 'h-4 w-4',
  },
  md: {
    box: 'h-11 w-11 rounded-[10px]',
    icon: 'h-5 w-5',
  },
  lg: {
    box: 'h-12 w-12 rounded-xl',
    icon: 'h-6 w-6',
  },
} as const;

export interface MedicationThumbnailProps {
  medication: MedicationLike;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function MedicationThumbnail({
  medication,
  size = 'sm',
  className = '',
}: MedicationThumbnailProps) {
  const imageUrl = getMedicationImageUrl(medication);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const shouldRenderImage = Boolean(imageUrl && failedUrl !== imageUrl);
  const form = resolvePharmaceuticalForm(
    medication.presentation ||
      medication.medication_presentation ||
      medication.dosage_instruction,
    medication.administration_route,
  );
  const { Icon: FormIcon, label: formLabel } = FORM_ICON_MAP[form];
  const sizeConfig = SIZE_CLASSES[size];

  const medicationDisplayName =
    [
      (
        medication.commercial_name ||
        medication.medication_name ||
        medication.custom_medication_name
      )?.trim(),
      (medication.active_principle || medication.medication_principle)?.trim(),
      (
        medication.presentation ||
        medication.medication_presentation ||
        medication.dosage_instruction
      )?.trim(),
    ]
      .filter(Boolean)
      .join(' — ') || 'Medicamento';

  if (shouldRenderImage && imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`Embalagem do medicamento ${medicationDisplayName}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedUrl(imageUrl)}
        className={`${sizeConfig.box} shrink-0 border border-border-subtle bg-surface-card object-contain p-0.5 ${className}`.trim()}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={`${formLabel}: ${medicationDisplayName}`}
      title={formLabel}
      className={`flex ${sizeConfig.box} shrink-0 items-center justify-center border border-vitaly-border/40 bg-vitaly-light text-vitaly-primary ${className}`.trim()}
    >
      <FormIcon className={sizeConfig.icon} aria-hidden="true" />
    </span>
  );
}
