import { Navigate, useLocation } from "react-router-dom";
import { useAuth, type UserRole } from "../lib/auth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  fallback?: React.ReactNode;
}

export function ProtectedRoute({ 
  children, 
  requiredRoles,
  fallback 
}: ProtectedRouteProps): JSX.Element {
  const { user, isLoading, hasAnyRole, permissions } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Chargement...</p>
      </div>
    );
  }

  if (!user) {
    // Redirect to login, save the location they tried to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = hasAnyRole(requiredRoles);
    // If user has no roles at all, session may be incomplete (e.g. new domain, stale session). Redirect to login.
    const hasNoRoles = !permissions?.roles?.length;
    if (hasNoRoles) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    if (!hasRequiredRole) {
      if (fallback) {
        return <>{fallback}</>;
      }
      return (
        <div className="unauthorized-screen">
          <h1>Accès non autorisé</h1>
          <p>Vous n'avez pas les permissions nécessaires pour accéder à cette page.</p>
          <a href="/" className="btn btn-primary">Retour à l'accueil</a>
        </div>
      );
    }
  }

  return <>{children}</>;
}
