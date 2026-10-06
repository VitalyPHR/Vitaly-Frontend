import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import {
  publicRoutes,
  privateRoutes,
  NotFoundPage,
} from './routes.config';
import { PrivateRoute } from './PrivateRoute';

const router = createBrowserRouter([
  // Redirecionamento da raiz
  {
    path: '/',
    element: <Navigate to={ROUTE_PATHS.HOMEPAGE} replace />,
  },

  // Rotas públicas (spread)
  ...publicRoutes,

  // Rotas privadas (agrupadas sob PrivateRoute)
  {
    element: <PrivateRoute />,
    children: privateRoutes,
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