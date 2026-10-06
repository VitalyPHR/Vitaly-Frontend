export const ROUTE_PATHS = {
  // Públicas
  HOMEPAGE: '/homepage',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',

  // Privadas
  DASHBOARD: '/dashboard',
  PRONTUARIOS: '/prontuarios',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  AI_DIAGNOSIS: '/ia-diagnostico',
  VITAL_SIGNS: '/sinais-vitais',
  AGENDAR_CONSULTA: '/consulta',
  AGENDA: '/agenda',
  VACINA: '/vacina',

  // Health Record
  DOCUMENTS: '/documents',
  DOCUMENT_UPLOAD: '/documents/upload',
  DOCUMENT_DETAIL: '/documents/:id',
  OCR_REVIEW: '/documents/:id/review',

  // Treatments
  TREATMENTS: '/treatments',
  TREATMENT_NEW: '/treatments/new',
  TREATMENT_DETAIL: '/treatments/:id',
  TIMELINE: '/timeline',

  // Emergency
  EMERGENCY_PROFILE: '/emergency/profile',
  EMERGENCY_QRCODE: '/emergency/qrcode',
  EMERGENCY_SOS: '/emergency/sos',

  // Care
  DEPENDENTS: '/dependents',
  CAREGIVER_DASHBOARD: '/caregiver/dashboard',

  // 404
  NOT_FOUND: '*',
} as const;