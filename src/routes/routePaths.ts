export const ROUTE_PATHS = {
  // Públicas
  HOMEPAGE: '/homepage',
  LOGIN: '/login',
  LOGOUT: '/logout',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  TERMS: '/termos-de-uso',                    // ⬅️ NOVO
  PRIVACY: '/politica-de-privacidade',         // ⬅️ NOVO
  RESET_PASSWORD_CONFIRM: '/reset-password',
  CAREGIVER_ACCEPT: '/caregiver/accept',

  // Privadas
  DASHBOARD: '/dashboard',
  PRONTUARIOS: '/prontuarios',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  AUDIT_LOGS: '/audit-logs',
  AI_DIAGNOSIS: '/ia-diagnostico',
  AGENDA: '/agenda',

  // Health Record
  DOCUMENTS: '/documents',
  ALLERGIES: '/alergias',
  DOCUMENT_UPLOAD: '/documents/upload',
  DOCUMENT_DETAIL: '/documents/:id',
  OCR_REVIEW: '/documents/:id/review',

  // Treatments
  TREATMENTS: '/treatments',
  TREATMENT_NEW: '/treatments/new',
  TREATMENT_DETAIL: '/treatments/:id',
  TIMELINE: '/timeline',
  CONSULTATION_REPORT: '/timeline/relatorio',

  // Emergency
  EMERGENCY_PROFILE: '/emergency/profile',
  EMERGENCY_QRCODE: '/emergency/qrcode',
  EMERGENCY_SOS: '/emergency/sos',
  EMERGENCY_PUBLIC: '/emergency/public/:token',

  // Care
  DEPENDENTS: '/dependents',
  DEPENDENT_NEW: '/dependents/new',
  DEPENDENT_DETAIL: '/dependents/:id',
  DEPENDENT_EDIT: '/dependents/:id/edit',
  CAREGIVER_DASHBOARD: '/caregiver/dashboard',

  // 404
  NOT_FOUND: '*',
} as const;

// ─────────────────────────────────────────────────────────
// Rotas públicas: usadas pelo axios.ts para decidir se um 401
// deve redirecionar para /login ou apenas ser propagado.
// Precisa manter sincronizado com `publicRoutes` em routes.config.tsx
// (há um guard em DEV que avisa se ficar dessincronizado).
// ─────────────────────────────────────────────────────────
export const PUBLIC_ROUTE_PATHS: readonly string[] = [
  ROUTE_PATHS.HOMEPAGE,
  ROUTE_PATHS.LOGIN,
  ROUTE_PATHS.REGISTER,
  ROUTE_PATHS.FORGOT_PASSWORD,
  ROUTE_PATHS.RESET_PASSWORD_CONFIRM,
  ROUTE_PATHS.EMERGENCY_PUBLIC,
  ROUTE_PATHS.TERMS,
  ROUTE_PATHS.PRIVACY,
  ROUTE_PATHS.CAREGIVER_ACCEPT,
  ...(import.meta.env.DEV ? ['/test', '/test/theme-toggle', '/test/auth'] : []),
];
