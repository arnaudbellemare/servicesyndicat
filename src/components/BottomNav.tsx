/**
 * Bottom navigation bar for mobile
 * 4-tab: Home, Requests, Notifications, Profile – frosted glass
 */

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, FileText, Bell, User } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { getUnreadNotifications } from "../services/crossPortalNotificationsService";

export function BottomNav(): JSX.Element {
  const location = useLocation();
  const { t } = useLocale();
  const { user, permissions } = useAuth();
  const [unread, setUnread] = useState(0);

  const buildingId = permissions?.managedBuildings?.[0] ?? undefined;

  useEffect(() => {
    if (!user?.id) return;
    getUnreadNotifications(user.id, buildingId)
      .then((n) => setUnread(n.length))
      .catch(() => setUnread(0));
  }, [user?.id, buildingId]);

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="app-bottom-nav" aria-label={t("Navigation mobile", "Mobile navigation")}>
      <Link
        to="/"
        className={`nav-item ${isActive("/") ? "active" : ""}`}
        aria-current={isActive("/") ? "page" : undefined}
      >
        <Home size={22} />
        <span>{t("Accueil", "Home")}</span>
      </Link>

      <Link
        to="/requests"
        className={`nav-item ${isActive("/requests") ? "active" : ""}`}
        aria-current={isActive("/requests") ? "page" : undefined}
      >
        <FileText size={22} />
        <span>{t("Demandes", "Requests")}</span>
      </Link>

      <Link
        to="/notifications"
        className={`nav-item ${isActive("/notifications") ? "active" : ""}`}
        aria-current={isActive("/notifications") ? "page" : undefined}
        style={{ position: "relative" }}
      >
        <Bell size={22} />
        {unread > 0 && (
          <span className="bottom-nav-badge">{Math.min(unread, 99)}</span>
        )}
        <span>{t("Alertes", "Alerts")}</span>
      </Link>

      <Link
        to="/profil"
        className={`nav-item ${isActive("/profil") ? "active" : ""}`}
        aria-current={isActive("/profil") ? "page" : undefined}
      >
        <User size={22} />
        <span>{t("Profil", "Profile")}</span>
      </Link>
    </nav>
  );
}
