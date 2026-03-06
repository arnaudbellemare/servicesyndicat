import { useState } from "react";
import { useLocation, useSearchParams, Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { Building2, Eye, EyeOff, Lock, Mail } from "lucide-react";
import "./LoginPage.css";

const MANAGER_PORTAL_URL =
  import.meta.env.VITE_MANAGER_PORTAL_URL ||
  (import.meta.env.PROD ? "https://admin.nestreva.com" : "http://localhost:5175");
/** Roles that can use the client portal (ServiceSyndicat). */
const CLIENT_PORTAL_ROLES = ["admin", "board_member", "co_owner", "tenant"] as const;

export function LoginPage(): JSX.Element | null {
  const { t } = useLocale();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, signIn, permissions, hasAnyRole } = useAuth();
  const isDemoMode = !isSupabaseConfigured;
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotMessage, setShowForgotMessage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Logged-in: only redirect to app if they have client-side access. Do NOT redirect manager-only
  // to admin from here — they may have clicked "Accéder au portail utilisateur" to see this page.
  if (user) {
    const redirectTo = searchParams.get("redirect") || (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/";
    if (permissions?.roles?.length && hasAnyRole([...CLIENT_PORTAL_ROLES])) {
      return <Navigate to={redirectTo} replace />;
    }
    // Manager-only or no roles: stay on login page so they can log in with another account or leave
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const { error } = await signIn(email, password, rememberMe);
    
    if (error) {
      setError(t("Email ou mot de passe incorrect", "Invalid email or password"));
      setIsSubmitting(false);
    }
  };

  const handleDemoConnect = async () => {
    setIsSubmitting(true);
    await signIn("demo@user.com", "password");
    // signIn will handle the demo login and page will redirect via the user check above
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <Building2 size={48} />
          </div>
          <h1>Service Syndicat</h1>
          <p>{t("Portail des copropriétaires", "Co-owner Portal")}</p>
          {isDemoMode && <span className="demo-pill">DEMO MODE</span>}
        </div>

        <div className="login-card">
          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          {isDemoMode ? (
            <div className="demo-login">
              <p className="demo-text">
                {t("Mode développement actif. Cliquez ci-dessous pour continuer.", 
                   "Development mode active. Click below to continue.")}
              </p>
              <button 
                className="btn btn-primary btn-lg demo-connect-btn"
                onClick={handleDemoConnect}
                disabled={isSubmitting}
              >
                {t("Continuer", "Continue")}
              </button>
              <div className="demo-accounts-hint">
                <span>{t("Rôles disponibles:", "Available roles:")}</span>
                <code>co_owner, tenant, board_member</code>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">{t("Courriel", "Email")}</label>
                <div className="input-with-icon">
                  <Mail className="input-icon" size={18} />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">{t("Mot de passe", "Password")}</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>{t("Se souvenir de moi", "Remember me")}</span>
                </label>
                <button
                  type="button"
                  className="forgot-password"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowForgotMessage(true);
                  }}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", font: "inherit", padding: 0, textDecoration: "underline" }}
                >
                  {t("Mot de passe oublié?", "Forgot password?")}
                </button>
              </div>
              {showForgotMessage && (
                <p className="login-error" style={{ marginTop: "0.5rem", fontSize: "0.875rem" }}>
                  {t("Contactez le gestionnaire ou l'administrateur pour réinitialiser votre mot de passe.", "Contact the manager or administrator to reset your password.")}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg login-submit"
                disabled={isSubmitting}
              >
                {isSubmitting 
                  ? t("Connexion...", "Signing in...") 
                  : t("Se connecter", "Sign in")
                }
              </button>
            </form>
          )}
        </div>

        <div className="login-footer">
          {!isDemoMode && (
            <p className="access-note">{t("Accès réservé aux copropriétaires et locataires", "Co-owner and tenant access only")}</p>
          )}
          
          <p className="portal-switch">
            {t("Vous êtes gestionnaire? ", "Are you a manager? ")}
            <a href={`${MANAGER_PORTAL_URL}/login`}>{t("Accéder au portail gestion", "Access manager portal")}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
