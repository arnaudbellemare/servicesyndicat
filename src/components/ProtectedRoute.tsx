import { Navigate, useLocation } from "react-router-dom";
import { useAuth, type UserRole } from "../lib/auth";

const MANAGER_PORTAL_URL =
  import.meta.env.VITE_MANAGER_PORTAL_URL ||
  (import.meta.env.PROD ? "https://admin.nestreva.com" : "http://localhost:5175");

/** Roles that belong to the manager portal only (no access to client portal). */
const MANAGER_ONLY_ROLES: UserRole[] = ["manager", "accountant", "maintenance"];

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  fallback?: React.ReactNode;
}

export function ProtectedRoute({
  children,
  requiredRoles,
  fallback,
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
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles && requiredRoles.length > 0) {
    const hasRequiredRole = hasAnyRole(requiredRoles);
    const hasNoRoles = !permissions?.roles?.length;

    if (hasNoRoles) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!hasRequiredRole) {
      // User has roles but not for this portal → if they're manager-side only, send to admin app
      if (hasAnyRole(MANAGER_ONLY_ROLES)) {
        window.location.href = MANAGER_PORTAL_URL;
        return (
          <div className="loading-screen">
            <p>Redirection vers le portail gestion…</p>
          </div>
        );
      }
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
