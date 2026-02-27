import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../lib/auth";
import { RoleSwitcherCompact } from "../components/RoleSwitcher";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { Button } from "../components/ui/Button";
import { UserGuideModal } from "../components/UserGuideModal";
import { useLocale } from "../i18n/LocaleProvider";

const THEME_STORAGE_KEY = "syndicat-theme";

type ThemeMode = "light" | "dark";

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "dark" ? "dark" : "light";
}

export function AppLayout(): JSX.Element {
  const { user, permissions, signOut } = useAuth();
  const { language, setLanguage, t } = useLocale();
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());
  const [guideOpen, setGuideOpen] = useState(false);
  const isDemoMode = !isSupabaseConfigured || localStorage.getItem("demo-user");

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    t("Invité", "Guest");

  useEffect(() => {
    document.body.classList.toggle("theme-dark", theme === "dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="crm-topbar">
        <div className="crm-topbar-left">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <img 
                src="/logo-syndicat.png" 
                alt="Gestion Syndicat"
                onError={(e) => {
                  // Fallback to SVG if image fails
                  e.currentTarget.style.display = 'none';
                  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                  svg.setAttribute('viewBox', '0 0 40 40');
                  svg.setAttribute('fill', 'none');
                  svg.innerHTML = '<rect width="40" height="40" rx="10" fill="#2d6a4f"/><path d="M10 20C10 14.4772 14.4772 10 20 10C25.5228 10 30 14.4772 30 20C30 25.5228 25.5228 30 20 30" stroke="white" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="4" fill="white"/>';
                  e.currentTarget.parentElement?.appendChild(svg);
                }}
              />
            </span>
            <div>
              <h1>Gestion Syndicat</h1>
              <p>{t("Portail syndical", "Union portal")}</p>
            </div>
          </Link>
          <nav className="topbar-nav" aria-label={t("Navigation principale", "Main navigation")}>
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? "home-link active" : "home-link")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>{t("Accueil", "Home")}</span>
            </NavLink>
            <NavLink
              to="/avance"
              className={({ isActive }) => (isActive ? "home-link active" : "home-link")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              <span>{t("Avancé", "Advanced")}</span>
            </NavLink>
          </nav>
        </div>

        <div className="crm-topbar-right">
          {isDemoMode && (
            <span className="demo-badge-header">DEMO</span>
          )}
          <RoleSwitcherCompact currentPortal="user" />
          <button
            className="icon-pill"
            aria-label={theme === "dark" ? "Light mode" : "Dark mode"}
            onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
            type="button"
          >
            <span aria-hidden>{theme === "dark" ? "☀️" : "🌙"}</span>
          </button>
          <button
            className="lang-toggle"
            type="button"
            aria-label={t("Changer la langue", "Switch language")}
            onClick={() => setLanguage((current) => (current === "fr" ? "en" : "fr"))}
          >
            <span>{language.toUpperCase()}</span>
          </button>
          <div className="user-chip" title={permissions?.roles.join(", ")}>
            <span className="user-chip-avatar">{displayName[0]?.toUpperCase()}</span>
            <span>{displayName}</span>
          </div>
          <Button
            variant="secondary"
            onClick={() => void signOut()}
            disabled={!user}
            className="logout-btn"
          >
            <LogOut size={16} style={{ marginRight: "8px" }} />
            <span>{t("Déconnexion", "Logout")}</span>
          </Button>
        </div>
      </header>

      <div className="guide-row">
        <button className="guide-button" type="button" onClick={() => setGuideOpen(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          {t("Guide d'utilisation", "User guide")}
        </button>
      </div>

      <main className="app-main">
        <Outlet />
      </main>

      <UserGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
