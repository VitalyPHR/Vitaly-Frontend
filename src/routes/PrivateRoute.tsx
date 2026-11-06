import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { bypassAuth } from '@/config/auth';
import { ROUTE_PATHS } from './routePaths';
import { CompleteProfilePage } from '@/features/auth/pages/CompleteProfilePage';

interface PrivateRouteProps {
  allowedRoles?: string[];
}

export function PrivateRoute({ allowedRoles = [] }: PrivateRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (bypassAuth) return <Outlet />;

  if (isLoading) {
    // Enquanto carrega, exibe um loading (pode ser um componente de spinner)
    return <div className="flex items-center justify-center min-h-screen">Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTE_PATHS.LOGIN} state={{ from: location }} replace />;
  }

  if (user?.profile === null && location.pathname !== ROUTE_PATHS.LOGOUT) {
    return <CompleteProfilePage />;
  }

  if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTE_PATHS.DASHBOARD} replace />;
  }

  return <Outlet />;
}
