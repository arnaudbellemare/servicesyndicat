import { useState } from "react";
import { Link, useLocation, useSearchParams, Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { Building2, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { PORTAL_URLS, USER_PORTAL_ROLES } from "../lib/constants";
import { getDemoGuestConfig } from "../lib/demoGuest";
import "./LoginPage.css";

export function LoginPage(): JSX.Element | null {
  const { t } = useLocale();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, signIn, signInWithOAuth, requestPasswordReset, permissions, hasAnyRole } = useAuth();
  const isDemoMode = !isSupabaseConfigured;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPanel, setShowForgotPanel] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [oauthBusy, setOauthBusy] = useState<"google" | "azure" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Logged-in: only redirect to app if they have client-side access. Do NOT redirect manager-only
  // to admin from here — they may have clicked "Accéder au portail utilisateur" to see this page.
  if (user) {
    const redirectTo = searchParams.get("redirect") || (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/";
    if (permissions?.roles?.length && hasAnyRole([...USER_PORTAL_ROLES])) {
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
    const guest = getDemoGuestConfig();
    if (!guest.ok) {
      setError(
        t(
          "Configurez VITE_DEMO_GUEST_EMAIL (et optionnellement VITE_DEMO_GUEST_PASSWORD) dans .env pour le mode invité.",
          "Set VITE_DEMO_GUEST_EMAIL (and optionally VITE_DEMO_GUEST_PASSWORD) in .env for guest mode."
        )
      );
      return;
    }
    setIsSubmitting(true);
    await signIn(guest.email, guest.password);
  };

  const openForgot = () => {
    setShowForgotPanel(true);
    setForgotStatus("idle");
    setForgotError(null);
    setForgotEmail(email);
  };

  const handleSendReset = async () => {
    setForgotError(null);
    const addr = forgotEmail.trim();
    if (!addr) {
      setForgotError(t("Entrez votre courriel.", "Enter your email."));
      return;
    }
    setForgotStatus("sending");
    const { error: resetErr } = await requestPasswordReset(addr);
    if (resetErr) {
      setForgotStatus("error");
      setForgotError(resetErr.message);
      return;
    }
    setForgotStatus("sent");
  };

  const handleOAuth = async (provider: "google" | "azure") => {
    setOauthBusy(provider);
    setError(null);
    const { error: oErr } = await signInWithOAuth(provider);
    setOauthBusy(null);
    if (oErr) {
      setError(oErr.message);
    }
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
                {getDemoGuestConfig().ok
                  ? t(
                      "Supabase non configuré — mode invité local. Cliquez pour continuer.",
                      "Supabase not configured — local guest mode. Click to continue."
                    )
                  : t(
                      "Supabase non configuré. Ajoutez VITE_DEMO_GUEST_EMAIL dans .env pour tester sans backend.",
                      "Supabase not configured. Add VITE_DEMO_GUEST_EMAIL to .env to test without a backend."
                    )}
              </p>
              <button
                className="btn btn-primary btn-lg demo-connect-btn"
                onClick={() => void handleDemoConnect()}
                disabled={isSubmitting || !getDemoGuestConfig().ok}
              >
                {t("Continuer", "Continue")}
              </button>
              <div className="demo-accounts-hint">
                <span>{t("Rôles simulés:", "Simulated roles:")}</span>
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
                    openForgot();
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "inherit",
                    font: "inherit",
                    padding: 0,
                    textDecoration: "underline",
                  }}
                >
                  {t("Mot de passe oublié?", "Forgot password?")}
                </button>
              </div>
              {showForgotPanel && (
                <div className="forgot-panel">
                  {forgotStatus === "sent" ? (
                    <p className="demo-text" style={{ marginBottom: 0 }}>
                      {t(
                        "Si un compte existe, un courriel de réinitialisation a été envoyé. Vérifiez vos pourriels.",
                        "If an account exists, a reset email was sent. Check your spam folder."
                      )}
                    </p>
                  ) : (
                    <div className="login-form" style={{ gap: 12 }}>
                      <p className="demo-text" style={{ marginBottom: 0 }}>
                        {t(
                          "Nous vous enverrons un lien pour choisir un nouveau mot de passe.",
                          "We will email you a link to choose a new password."
                        )}
                      </p>
                      {forgotError && <div className="login-error">{forgotError}</div>}
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="forgot-email">{t("Courriel", "Email")}</label>
                        <div className="input-with-icon">
                          <Mail className="input-icon" size={18} />
                          <input
                            id="forgot-email"
                            type="email"
                            value={forgotEmail}
                            onChange={(e) => setForgotEmail(e.target.value)}
                            disabled={forgotStatus === "sending"}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                e.stopPropagation();
                                void handleSendReset();
                              }
                            }}
                          />
                        </div>
                      </div>
                      <div className="forgot-panel-actions">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={forgotStatus === "sending"}
                          onClick={() => void handleSendReset()}
                        >
                          {forgotStatus === "sending"
                            ? t("Envoi…", "Sending…")
                            : t("Envoyer le lien", "Send reset link")}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setShowForgotPanel(false);
                            setForgotStatus("idle");
                            setForgotError(null);
                          }}
                        >
                          {t("Fermer", "Close")}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg login-submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? t("Connexion...", "Signing in...")
                  : t("Se connecter", "Sign in")}
              </button>

              <div className="login-oauth-divider">{t("ou", "or")}</div>
              <div className="login-oauth-row">
                <button
                  type="button"
                  className="btn-oauth"
                  disabled={isSubmitting || oauthBusy !== null}
                  onClick={() => void handleOAuth("google")}
                >
                  {oauthBusy === "google"
                    ? t("Redirection…", "Redirecting…")
                    : t("Continuer avec Google", "Continue with Google")}
                </button>
                <button
                  type="button"
                  className="btn-oauth"
                  disabled={isSubmitting || oauthBusy !== null}
                  onClick={() => void handleOAuth("azure")}
                >
                  {oauthBusy === "azure"
                    ? t("Redirection…", "Redirecting…")
                    : t("Continuer avec Microsoft", "Continue with Microsoft")}
                </button>
              </div>

              <p className="trust-line">
                {t(
                  "Accès sur invitation de votre syndic ou essai encadré dans le temps — inscription depuis ",
                  "Access by syndicate invite or a time-limited trial — sign up from "
                )}
                <Link to="/start">{t("Démarrer", "Start")}</Link>
                {t(".", ".")}
              </p>
            </form>
          )}
        </div>

        <div className="login-footer">
          {!isDemoMode && (
            <>
              <p className="access-note">
                <Link to="/start" style={{ color: "var(--accent)", fontWeight: 500 }}>
                  {t("Créer un compte ou demander une démo", "Create an account or request a demo")}
                </Link>
              </p>
              <p className="access-note">{t("Accès réservé aux copropriétaires et locataires", "Co-owner and tenant access only")}</p>
            </>
          )}
          
          {PORTAL_URLS.MANAGER ? (
            <p className="portal-switch">
              {t("Vous êtes gestionnaire? ", "Are you a manager? ")}
              <a href={`${PORTAL_URLS.MANAGER}/login`}>
                {t("Accéder au portail gestion", "Access manager portal")}
              </a>
            </p>
          ) : (
            <p className="access-note" style={{ fontSize: "0.8125rem" }}>
              {t(
                "Portail gestion: définissez VITE_MANAGER_PORTAL_URL pour afficher le lien.",
                "Manager portal: set VITE_MANAGER_PORTAL_URL to show the link."
              )}
            </p>
          )}
          <p className="access-note" style={{ fontSize: "0.75rem", marginTop: "0.75rem" }}>
            <Link to="/legal/confidentialite">{t("Confidentialité", "Privacy")}</Link>
            {" · "}
            <Link to="/legal/conditions">{t("Conditions", "Terms")}</Link>
            {" · "}
            <Link to="/support">{t("Aide", "Help")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
