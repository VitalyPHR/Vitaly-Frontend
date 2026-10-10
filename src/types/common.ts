/**
 * Formato de resposta paginada do DRF.
 * Ref: https://www.django-rest-framework.org/api-guide/pagination/
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/** Aceita array cru OU resposta paginada. */
export type ListResponse<T> = T[] | PaginatedResponse<T>;

/** UUID em string. */
export type UUID = string;

/** Data ISO sem hora: "YYYY-MM-DD". */
export type DateString = string;

/** Data e hora ISO 8601 com timezone. */
export type DateTimeString = string;

/**
 * Campo numérico do tipo DecimalField do DRF.
 * DRF serializa Decimal como **string** para preservar precisão.
 * Ex: "72.50", "1.00", "-23.55052000"
 */
export type DecimalString = string;