/**
 * Query keys centralizadas para React Query.
 * Padrão: [escopo, ...params]
 */
export const qk = {
  // Auth / perfil do usuário
  authProfile: ['profile'] as const,

  // Dependentes
  dependents: ['dependents'] as const,
  dependent: (id: string) => ['dependents', id] as const,

  // Cuidadores
  caregivers: (profileId: string) =>
    ['caregivers', 'by-profile', profileId] as const,
  caregiverInvites: ['caregivers', 'my-invites'] as const,

  // Emergência
  emergencyProfile: (profileId: string) =>
    ['emergency', 'profile', profileId] as const,
  emergencyContacts: (profileId: string) =>
    ['emergency', 'contacts', profileId] as const,

  // Vacinas
  vaccinations: (profileId: string, filters: object = {}) =>
    ['vaccinations', profileId, filters] as const,

  // Exames
  labResults: (profileId: string, filters: object = {}) =>
    ['lab-results', profileId, filters] as const,

  // Documentos
  documents: (profileId: string) =>
    ['documents', profileId] as const,
  document: (id: string) => ['documents', 'detail', id] as const,

  // Tratamentos
  treatments: (profileId: string, filters: object = {}) =>
    ['treatments', profileId, filters] as const,
  treatment: (id: string) => ['treatments', 'detail', id] as const,
  treatmentStock: (id: string) => ['treatments', 'stock', id] as const,

  // SOS
  sosEvents: (profileId: string, filters: object = {}) =>
    ['sos-events', profileId, filters] as const,
  sosEvent: (id: string) => ['sos-events', 'detail', id] as const,

  // Auditoria
  auditLogs: (filters: object = {}) =>
    ['audit-logs', filters] as const,
} as const;