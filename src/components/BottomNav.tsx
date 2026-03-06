/**
 * Bottom navigation bar for mobile
 * Home, center action, Profile – frosted-ui inspired
 */

import { Link, useLocation } from "react-router-dom";
import { Home, User, FileText } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";

export function BottomNav(): JSX.Element {
  const location = useLocation();
  const { t } = useLocale();

  return (
    <nav className="app-bottom-nav" aria-label={t("Navigation mobile", "Mobile navigation")}>
      <Link
        to="/"
        className={`nav-item ${location.pathname === "/" ? "active" : ""}`}
        aria-current={location.pathname === "/" ? "page" : undefined}
      >
        <Home size={22} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <span>{t("Accueil", "Home")}</span>
      </Link>

      <Link
        to="/requests"
        className={`nav-center ${location.pathname.startsWith("/requests") ? "active" : ""}`}
        aria-label={t("Demandes", "Requests")}
      >
        <FileText size={22} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Link>

      <Link
        to="/profil"
        className={`nav-item ${location.pathname === "/profil" ? "active" : ""}`}
        aria-current={location.pathname === "/profil" ? "page" : undefined}
      >
        <User size={22} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <span>{t("Profil", "Profile")}</span>
      </Link>
    </nav>
  );
}
