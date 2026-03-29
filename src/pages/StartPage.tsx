import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Lock, Mail, User } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import "./LoginPage.css";

export function StartPage(): JSX.Element {
  const { t } = useLocale();
  const { signUpWithPassword, resendSignupConfirmation } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendStatus, setResendStatus] = useState<"idle" | "sent" | "error">("idle");

  const handleTrialSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResendStatus("idle");
    if (!isSupabaseConfigured) {
      setError(t("Inscription indisponible en mode démo.", "Sign-up is unavailable in demo mode."));
      return;
    }
    if (password.length < 8) {
      setError(t("Au moins 8 caractères.", "At least 8 characters."));
      return;
    }
    setIsSubmitting(true);
    const { data, error: upErr } = await signUpWithPassword(email, password, {
      fullName: fullName.trim() || undefined,
    });
    setIsSubmitting(false);
    if (upErr) {
      setError(upErr.message);
      return;
    }
    if (data.session) {
      window.location.assign("/");
      return;
    }
    if (data.user) {
      setNeedsVerification(true);
      return;
    }
    setError(t("Impossible de créer le compte.", "Could not create account."));
  };

  const handleResend = async () => {
    setResendStatus("idle");
    const { error: rErr } = await resendSignupConfirmation(email);
    if (rErr) {
      setResendStatus("error");
      return;
    }
    setResendStatus("sent");
  };

  return (
    <div className="login-page">
      <div className="login-container" style={{ maxWidth: 440 }}>
        <div className="login-header">
          <div className="login-logo">
            <Building2 size={48} />
          </div>
          <h1>{t("Démarrer", "Get started")}</h1>
          <p>
            {t(
              "Essai libre ou demande de démo pour votre syndic.",
              "Self-serve trial or a demo for your syndicate."
            )}
          </p>
        </div>

        <div className="login-card" style={{ marginBottom: "1rem" }}>
          <h2 className="start-card-title">
            {t("Essai (inscription)", "Trial (sign up)")}
          </h2>
          {!isSupabaseConfigured && (
            <p className="demo-text" style={{ marginBottom: "1rem" }}>
              {t(
                "Configurez Supabase pour activer l'inscription.",
                "Configure Supabase to enable sign-up."
              )}
            </p>
          )}
          {needsVerification ? (
            <div className="verify-panel">
              <p className="demo-text">
                {t(
                  "Vérifiez votre boîte courriel pour confirmer le compte.",
                  "Check your email to confirm your account."
                )}
              </p>
              <ul className="verify-hints">
                <li>
                  {t(
                    "Vérifiez les pourriels / indésirables.",
                    "Check spam / junk folders."
                  )}
                </li>
                <li>
                  {t(
                    "Mauvaise adresse? Revenez en arrière et modifiez le courriel.",
                    "Wrong address? Go back and change the email."
                  )}
                </li>
              </ul>
              <div className="verify-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setNeedsVerification(false);
                    setResendStatus("idle");
                  }}
                >
                  {t("Modifier le courriel", "Change email")}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => void handleResend()}
                  disabled={!email.trim()}
                >
                  {t("Renvoyer le courriel", "Resend email")}
                </button>
              </div>
              {resendStatus === "sent" && (
                <p className="access-note" style={{ marginTop: "0.75rem" }}>
                  {t("Courriel renvoyé.", "Confirmation email sent again.")}
                </p>
              )}
              {resendStatus === "error" && (
                <p className="login-error" style={{ marginTop: "0.75rem" }}>
                  {t("Impossible de renvoyer pour le moment.", "Could not resend right now.")}
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleTrialSignup} className="login-form">
              {error && <div className="login-error">{error}</div>}
              <div className="form-group">
                <label htmlFor="start-name">{t("Nom (optionnel)", "Name (optional)")}</label>
                <div className="input-with-icon">
                  <User className="input-icon" size={18} />
                  <input
                    id="start-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="start-email">{t("Courriel", "Email")}</label>
                <div className="input-with-icon">
                  <Mail className="input-icon" size={18} />
                  <input
                    id="start-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="start-password">{t("Mot de passe", "Password")}</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="start-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={isSubmitting}>
                {isSubmitting ? t("Création…", "Creating…") : t("Créer mon compte", "Create account")}
              </button>
            </form>
          )}
        </div>

        <div className="login-card demo-coming-soon">
          <h2 className="start-card-title">{t("Demander une démo", "Request a demo")}</h2>
          <span className="demo-pill" style={{ marginBottom: "0.75rem" }}>
            Bientôt
          </span>
          <p className="demo-text" style={{ marginBottom: 0 }}>
            {t(
              "Formulaire et suivi dédiés arrivent bientôt — pas de soumission pour l'instant.",
              "A dedicated form and follow-up are coming soon — no submission yet."
            )}
          </p>
        </div>

        <div className="login-footer">
          <p className="portal-switch">
            {t("Déjà un compte? ", "Already have an account? ")}
            <Link to="/login">{t("Se connecter", "Sign in")}</Link>
          </p>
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
