import type { ReactNode } from 'react';
import { ROUTE_PATHS } from './routePaths';
import { Navigate } from 'react-router-dom';

import { TestPage } from '@/features/tests/pages/TestPage';
import { ThemeTest } from '@/features/tests/pages/ThemeTest';
import { TestAuthPage } from '@/features/tests/pages/TestAuhtPage';
import { HomePage } from '@/features/auth/pages/HomePage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordConfirmPage } from '@/features/auth/pages/ResetPasswordConfirmPage';
import { LogoutPage } from '@/features/auth/pages/LogoutPage';
import { ProntuariosPage } from '@/features/auth/pages/ProntuarioPage';
import { ProfilePage } from '@/features/auth/pages/ProfilePage';
import { HomeDashboardPage } from '@/features/dashboard/pages/HomeDashboardPage';
import { PUBLIC_ROUTE_PATHS } from './routePaths';
import { DependentsPage } from '@/features/care/pages/DependentsPage';
import { DependentFormPage } from '@/features/care/pages/DependentFormPage';
import { DependentDetailPage } from '@/features/care/pages/DependentDetailPage';
import { TermsPage } from '@/features/auth/pages/TermsPage';
import { PrivacyPage } from '@/features/auth/pages/PrivacyPage';
import { AcceptInvitePage } from '@/features/caregiver/pages/AcceptInvitePage';
import { CarerPage } from '@/features/caregiver/pages/CarerPage';
import { TreatmentsPage } from '@/features/treatments/pages/TreatmentsPage';
import { TreatmentNewPage } from '@/features/treatments/pages/TreatmentNewPage';
import { TreatmentDetailPage } from '@/features/treatments/pages/TreatmentDetailPage';
import { IADiagnosticoPage } from '@/features/auth/pages/IADiagnosticoPage';
import { DocumentsPage } from '@/features/documents/pages/DocumentsPage';
import { DocumentDetailPage } from '@/features/documents/pages/DocumentDetailPage';
import { PrescriptionReviewPage } from '@/features/documents/pages/PrescriptionReviewPage';
import { TimelinePage } from '@/features/timeline/pages/TimelinePage';
import { ConsultationReportPage } from '@/features/timeline/pages/ConsultationReportPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { AuditLogsPage } from '@/features/audit/pages/AuditLogsPage';
import { AllergiesPage } from '@/features/allergies/AllergiesPage';
import { PublicEmergencyPage } from '@/features/emergency/pages/PublicEmergencyPage';
import { EmergencyProfilePage } from '@/features/emergency/pages/EmergencyProfilePage';
import { EmergencySosPage } from '@/features/emergency/pages/EmergencySosPage';

type RouteConfig = {
  path: string;
  element: ReactNode;
};

// --- ROTAS PÚBLICAS ---
export const publicRoutes: RouteConfig[] = [
  { path: ROUTE_PATHS.HOMEPAGE, element: <HomePage /> },
  { path: ROUTE_PATHS.LOGIN, element: <LoginPage /> },
  { path: ROUTE_PATHS.REGISTER, element: <LoginPage key="register" /> },
  { path: ROUTE_PATHS.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
  { path: ROUTE_PATHS.RESET_PASSWORD_CONFIRM, element: <ResetPasswordConfirmPage /> },
  { path: ROUTE_PATHS.EMERGENCY_PUBLIC, element: <PublicEmergencyPage /> },
  { path: ROUTE_PATHS.TERMS,
  element: <TermsPage /> },
  { path: ROUTE_PATHS.PRIVACY,
  element: <PrivacyPage />,
  },
  { path: ROUTE_PATHS.CAREGIVER_ACCEPT, element: <AcceptInvitePage /> },
  // Rotas de teste (podem ser removidas em prod)
  { path: '/test', element: <TestPage /> },
  { path: '/test/theme-toggle', element: <ThemeTest /> },
  { path: '/test/auth', element: <TestAuthPage /> },
];

// --- ROTAS PRIVADAS (exigem autenticação) ---
export const privateRoutes: RouteConfig[] = [
  { path: ROUTE_PATHS.DASHBOARD, element: <HomeDashboardPage /> },
  { path: ROUTE_PATHS.LOGOUT, element: <LogoutPage /> },
  { path: ROUTE_PATHS.PRONTUARIOS, element: <ProntuariosPage /> },
  { path: ROUTE_PATHS.PROFILE, element: <ProfilePage /> },


  // dependentes e caregiver
  { path: ROUTE_PATHS.DEPENDENTS, element: <DependentsPage /> },
  { path: ROUTE_PATHS.DEPENDENT_NEW, element: <DependentFormPage /> },
  { path: ROUTE_PATHS.DEPENDENT_DETAIL, element: <DependentDetailPage /> },
  { path: ROUTE_PATHS.DEPENDENT_EDIT, element: <DependentFormPage /> },


  { path: ROUTE_PATHS.SETTINGS, element: <SettingsPage /> },
  { path: ROUTE_PATHS.AUDIT_LOGS, element: <AuditLogsPage /> },
  { path: ROUTE_PATHS.AI_DIAGNOSIS, element: <IADiagnosticoPage /> },
  { path: ROUTE_PATHS.DOCUMENTS, element: <DocumentsPage /> },
  { path: ROUTE_PATHS.ALLERGIES, element: <AllergiesPage /> },
  { path: ROUTE_PATHS.DOCUMENT_UPLOAD, element: <DocumentsPage /> },
  { path: ROUTE_PATHS.DOCUMENT_DETAIL, element: <DocumentDetailPage /> },
  { path: ROUTE_PATHS.OCR_REVIEW, element: <PrescriptionReviewPage /> },
  { path: ROUTE_PATHS.TREATMENTS, element: <TreatmentsPage /> },
  { path: ROUTE_PATHS.TREATMENT_NEW, element: <TreatmentNewPage /> },
  { path: ROUTE_PATHS.TREATMENT_DETAIL, element: <TreatmentDetailPage /> },
  { path: ROUTE_PATHS.TIMELINE, element: <TimelinePage /> },
  { path: ROUTE_PATHS.CONSULTATION_REPORT, element: <ConsultationReportPage /> },
  { path: ROUTE_PATHS.EMERGENCY_PROFILE, element: <EmergencyProfilePage /> },
  { path: ROUTE_PATHS.EMERGENCY_QRCODE, element: <Navigate to={ROUTE_PATHS.EMERGENCY_PROFILE} replace /> },
  { path: ROUTE_PATHS.EMERGENCY_SOS, element: <EmergencySosPage /> },
  { path: ROUTE_PATHS.CAREGIVER_DASHBOARD, element: <CarerPage /> },
];

if (import.meta.env.DEV) {
  const declaredPublic = new Set(publicRoutes.map((r) => r.path));
  const listedPublic = new Set(PUBLIC_ROUTE_PATHS);

  const missingInPaths = [...declaredPublic].filter((p) => !listedPublic.has(p));
  const missingInRoutes = [...listedPublic].filter((p) => !declaredPublic.has(p));

  if (missingInPaths.length > 0) {
    console.warn(
      '[routes.config] Rotas em `publicRoutes` que NÃO estão em `PUBLIC_ROUTE_PATHS`:\n' +
        missingInPaths.map((p) => `  • ${p}`).join('\n') +
        '\n→ Adicione em src/routes/routePaths.ts para que o axios não redirecione nelas.'
    );
  }

  if (missingInRoutes.length > 0) {
    console.warn(
      '[routes.config] Rotas em `PUBLIC_ROUTE_PATHS` que NÃO estão em `publicRoutes`:\n' +
        missingInRoutes.map((p) => `  • ${p}`).join('\n') +
        '\n→ Remova de routePaths.ts ou registre em routes.config.tsx.'
    );
  }
}
