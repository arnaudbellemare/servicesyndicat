import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

interface UnionOnlyRouteProps {
  children: React.ReactNode;
}

/**
 * Wraps union-only pages. Co-owners and tenants are redirected to home.
 */
export function UnionOnlyRoute({ children }: UnionOnlyRouteProps): JSX.Element {
  const { hasAnyRole } = useAuth();

  if (hasAnyRole(["co_owner", "tenant"])) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
