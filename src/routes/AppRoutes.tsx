import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import { TestPage } from '../features/tests/pages/TestPage';
import { ThemeTest } from '../features/tests/pages/ThemeTest';
import { TestAuthPage } from '../features/tests/pages/TestAuhtPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { TermsPage } from '../features/auth/pages/TermsPage';          // ⬅️ NOVO
import { PrivacyPage } from '../features/auth/pages/PrivacyPage';      // ⬅️ NOVO
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom';

import { ROUTE_PATHS } from './routePaths';
import { publicRoutes, privateRoutes, NotFoundPage } from './routes.config';
import { PrivateRoute } from './PrivateRoute';
import { AppLayout } from '@/components/layout/AppLayout';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={ROUTE_PATHS.HOMEPAGE} replace />,
  },
  {
    path: ROUTE_PATHS.TERMS,              // ⬅️ NOVO: /termos-de-uso
    element: <TermsPage />,
  },
  {
    path: ROUTE_PATHS.PRIVACY,            // ⬅️ NOVO: /politica-de-privacidade
    element: <PrivacyPage />,
  },

  // Rotas públicas
  ...publicRoutes,

  // Rotas privadas
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <AppLayout />,
        children: privateRoutes,
      },
    ],
  },

  // 404
  {
    path: ROUTE_PATHS.NOT_FOUND,
    element: <NotFoundPage />,
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}