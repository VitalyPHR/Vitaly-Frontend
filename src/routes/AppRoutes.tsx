import { ROUTE_PATHS } from './routePaths';
import { publicRoutes, privateRoutes } from './routes.config';
import { PrivateRoute } from './PrivateRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to={ROUTE_PATHS.HOMEPAGE} replace />,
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
    element: <div>404 - Página não encontrada</div>,
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
