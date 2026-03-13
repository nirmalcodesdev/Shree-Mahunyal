import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/hooks/useAppDispatch';
import { UserRole } from '@/types';

interface RequireAuthProps {
  children: ReactNode;
}

interface RequireRoleProps {
  children: ReactNode;
  role: UserRole;
  redirectTo?: string;
}

export const RequireAuth = ({ children }: RequireAuthProps) => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const RequireRole = ({ children, role, redirectTo = '/unauthorized' }: RequireRoleProps) => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== role) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

export const RequireAdmin = ({ children }: { children: ReactNode }) => {
  return <RequireRole role="admin">{children}</RequireRole>;
};

export const RequireStudent = ({ children }: { children: ReactNode }) => {
  return <RequireRole role="student">{children}</RequireRole>;
};
