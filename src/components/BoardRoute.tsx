/**
 * Board-only route wrapper.
 * Only admin and board_member can access.
 */

import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";

interface BoardRouteProps {
  children: React.ReactNode;
}

export function BoardRoute({ children }: BoardRouteProps): JSX.Element {
  const { hasAnyRole } = useAuth();
  const { t } = useLocale();
  const canAccess = hasAnyRole(["admin", "board_member"]);

  if (!canAccess) {
    return (
      <section className="page-section">
        <div className="card p-8 text-center">
          <h2>{t("Accès réservé au conseil", "Board access only")}</h2>
          <p className="text-muted mt-2">
            {t(
              "Cette section est réservée aux membres du conseil d'administration.",
              "This section is reserved for board members."
            )}
          </p>
          <a href="/" className="btn btn-primary mt-4">
            {t("Retour à l'accueil", "Back to home")}
          </a>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
