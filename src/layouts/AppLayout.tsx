import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { LogOut, HelpCircle, Sun, Moon } from "lucide-react";

import { useAuth } from "../lib/auth";
import { RoleSwitcherCompact } from "../components/RoleSwitcher";
import { NotificationBell } from "../components/NotificationBell";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { UserGuideModal } from "../components/UserGuideModal";
import { BottomNav } from "../components/BottomNav";
import { useLocale } from "../i18n/LocaleProvider";

const THEME_STORAGE_KEY = "syndicat-theme";

type ThemeMode = "light" | "dark";

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" ? "light" : "dark";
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
    const isDark = theme === "dark";
    document.body.classList.toggle("theme-dark", isDark);
    document.body.classList.toggle("theme-light", !isDark);
    document.body.classList.toggle("dark", isDark);
    document.body.classList.toggle("light", !isDark);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(isDark ? "dark" : "light");
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    // Force body background via inline style to beat Polaris AppProvider dynamic CSS injection
    document.body.style.setProperty("background", isDark ? "#0c0c0e" : "#f5f5f7", "important");
    document.body.style.setProperty("background-color", isDark ? "#0c0c0e" : "#f5f5f7", "important");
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
                  svg.innerHTML = '<rect width="40" height="40" rx="6" fill="#1877f2"/><path d="M10 20C10 14.4772 14.4772 10 20 10C25.5228 10 30 14.4772 30 20C30 25.5228 25.5228 30 20 30" stroke="white" stroke-width="2.5" stroke-linecap="round"/><circle cx="20" cy="20" r="4" fill="white"/>';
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
          </nav>
        </div>

        <div className="crm-topbar-right">
          {isDemoMode && (
            <span className="demo-badge-header">DEMO</span>
          )}
          <NotificationBell />
          <RoleSwitcherCompact currentPortal="user" />
          <button
            type="button"
            className="header-theme-btn"
            aria-label={theme === "dark" ? "Light mode" : "Dark mode"}
            onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            type="button"
            className="header-lang-btn"
            aria-label={t("Changer la langue", "Switch language")}
            onClick={() => setLanguage((current) => (current === "fr" ? "en" : "fr"))}
          >
            {language.toUpperCase()}
          </button>
          <Link to="/profil" className="user-chip" title={permissions?.roles.join(", ")}>
            <span className="user-chip-avatar">{displayName[0]?.toUpperCase()}</span>
            <span>{displayName}</span>
          </Link>
          <button
            type="button"
            className="header-logout-btn"
            onClick={() => void signOut()}
            disabled={!user}
            aria-label={t("Déconnexion", "Logout")}
          >
            <LogOut size={16} aria-hidden />
            <span className="header-logout-text">{t("Déconnexion", "Logout")}</span>
          </button>
        </div>
      </header>

      <div className="guide-row">
        <button
          type="button"
          className="guide-btn"
          onClick={() => setGuideOpen(true)}
          aria-label={t("Guide d'utilisation", "User guide")}
        >
          <HelpCircle size={16} aria-hidden />
          {t("Guide d'utilisation", "User guide")}
        </button>
      </div>

      <main className="app-main">
        <Outlet />
      </main>

      <UserGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <BottomNav />
    </div>
  );
}
