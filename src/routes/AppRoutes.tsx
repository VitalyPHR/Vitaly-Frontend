import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import {
  publicRoutes,
  privateRoutes,
  NotFoundPage,
} from './routes.config';
import { PrivateRoute } from './PrivateRoute';
<<<<<<< HEAD
=======
import { ProntuariosPage } from '../features/auth/pages/ProntuarioPage';
import { ProfilePage } from '../features/auth/pages/ProfilePage';
import { AgendaPage } from '@/features/auth/pages/AgendaPage';
import AgendarConsultaPage from '@/features/auth/pages/AgendarConsultaPage';
import SettingsPage from '@/features/auth/pages/SettingsPage';

// Importe as páginas que você já tem (exemplo com placeholders)
const RegisterPage = () => <div>Register Page</div>;
const NotFoundPage = () => <div>404 - Página não encontrada</div>;
>>>>>>> 1bfb43299ed1a9f2f0888e078b57771a72bbe990

const router = createBrowserRouter([
  // Redirecionamento da raiz
  {
    path: '/',
    element: <Navigate to={ROUTE_PATHS.HOMEPAGE} replace />,
  },

<<<<<<< HEAD
  // Rotas públicas (spread)
  ...publicRoutes,

  // Rotas privadas (agrupadas sob PrivateRoute)
  {
    element: <PrivateRoute />,
    children: privateRoutes,
=======
  // Rotas Públicas (sem autenticação)
  {
    path: ROUTE_PATHS.HOMEPAGE,
    element: <HomePage />,
  },
  {
    path: ROUTE_PATHS.LOGIN,
    element: <LoginPage />,
  },
  {
    path: '/test',
    element: <TestPage />,
  },
  {
    path: '/test/theme-toggle',
    element: <ThemeTest />,
  },
  {
    path: '/test/auth',
    element: <TestAuthPage />,
  },
  {
    path: ROUTE_PATHS.REGISTER,
    element: <RegisterPage />,
  },

  {
    path: ROUTE_PATHS.AGENDA,
    element: <AgendaPage />,
  },

  {
    path: ROUTE_PATHS.AGENDAR_CONSULTA,
    element: <AgendarConsultaPage  />,
  },
  {
    path: ROUTE_PATHS.FORGOT_PASSWORD,
    element: <ForgotPasswordPage />,
  },
  {
    path: ROUTE_PATHS.DASHBOARD,
    element: <VitalyDashboard />,
  },
   {
        path: ROUTE_PATHS.SETTINGS,
        element: <SettingsPage />,
      },
  {
    path: ROUTE_PATHS.PRONTUARIOS,
    element: <ProntuariosPage />,
  },
  {
        path: ROUTE_PATHS.PROFILE,
        element: <ProfilePage />,
      },
  // Rotas Privadas (com autenticação)
  {
    element: <PrivateRoute />,
    children: [
      {
        path: ROUTE_PATHS.AI_DIAGNOSIS,
        element: <div>IA Diagnóstico Page</div>,
      },
      {
        path: ROUTE_PATHS.VITAL_SIGNS,
        element: <div>Sinais Vitais Page</div>,
      },
      
     
      {
        path: ROUTE_PATHS.DOCUMENTS,
        element: <div>Documents Page</div>,
      },
      {
        path: ROUTE_PATHS.DOCUMENT_UPLOAD,
        element: <div>Upload Document Page</div>,
      },
      {
        path: ROUTE_PATHS.DOCUMENT_DETAIL,
        element: <div>Document Detail Page</div>,
      },
      {
        path: ROUTE_PATHS.OCR_REVIEW,
        element: <div>OCR Review Page</div>,
      },
      {
        path: ROUTE_PATHS.TREATMENTS,
        element: <div>Treatments Page</div>,
      },
      {
        path: ROUTE_PATHS.TREATMENT_NEW,
        element: <div>New Treatment Page</div>,
      },
      {
        path: ROUTE_PATHS.TREATMENT_DETAIL,
        element: <div>Treatment Detail Page</div>,
      },
      {
        path: ROUTE_PATHS.TIMELINE,
        element: <div>Timeline Page</div>,
      },
      {
        path: ROUTE_PATHS.EMERGENCY_PROFILE,
        element: <div>Emergency Profile Page</div>,
      },
      {
        path: ROUTE_PATHS.EMERGENCY_QRCODE,
        element: <div>QR Code Page</div>,
      },
      {
        path: ROUTE_PATHS.EMERGENCY_SOS,
        element: <div>SOS Page</div>,
      },
      {
        path: ROUTE_PATHS.DEPENDENTS,
        element: <div>Dependents Page</div>,
      },
      {
        path: ROUTE_PATHS.CAREGIVER_DASHBOARD,
        element: <div>Caregiver Dashboard Page</div>,
      },
    ],
>>>>>>> 1bfb43299ed1a9f2f0888e078b57771a72bbe990
  },

  // 404 sempre no final
  {
    path: ROUTE_PATHS.NOT_FOUND,
    element: <NotFoundPage />,
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}