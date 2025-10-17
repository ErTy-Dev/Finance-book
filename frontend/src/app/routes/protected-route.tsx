import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '@/entities/auth/model/use-auth';

export const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Перенаправляем на страницу входа, сохраняя текущий путь
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};
