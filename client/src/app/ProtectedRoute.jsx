import { Navigate, useLocation } from 'react-router';
import { getToken, getUser, roleRoute } from '../features/auth/authApi';

export const ProtectedRoute = ({ allowedRoles, children }) => {
  const { pathname } = useLocation();
  const token = getToken();
  const user = getUser();

  if (!token || !user) {
    return <Navigate to="/auth" replace />;
  }

  if (user.mustChangePassword && pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleRoute(user.role)} replace />;
  }

  return children;
};
