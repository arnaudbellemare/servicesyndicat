import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Building2, Eye, EyeOff, Lock } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import "./LoginPage.css";

export function ResetPasswordPage(): JSX.Element {
  const { t } = useLocale();
  const { user, isLoading, updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isSupabaseConfigured) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(t("Au moins 8 caractères.", "At least 8 characters."));
      return;
    }
    if (password !== confirm) {
      setError(t("Les mots de passe ne correspondent pas.", "Passwords do not match."));
      return;
    }
    setIsSubmitting(true);
    const { error: upErr } = await updatePassword(password);
    setIsSubmitting(false);
    if (upErr) {
      setError(upErr.message);
      return;
    }
    setSuccess(true);
  };

  if (!isLoading && !user && !success) {
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-header">
            <div className="login-logo">
              <Building2 size={48} />
            </div>
            <h1>{t("Lien invalide ou expiré", "Invalid or expired link")}</h1>
            <p className="access-note" style={{ marginTop: "1rem" }}>
              {t(
                "Demandez un nouveau courriel depuis la page de connexion.",
                "Request a new email from the sign-in page."
              )}
            </p>
          </div>
          <div className="login-footer">
            <p className="portal-switch">
              <Link to="/login">{t("Retour à la connexion", "Back to sign in")}</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-header">
            <div className="login-logo">
              <Building2 size={48} />
            </div>
            <h1>{t("Mot de passe mis à jour", "Password updated")}</h1>
            <p className="access-note">
              {t("Vous pouvez maintenant vous connecter.", "You can sign in now.")}
            </p>
          </div>
          <div className="login-footer">
            <p className="portal-switch">
              <Link to="/login">{t("Se connecter", "Sign in")}</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <Building2 size={48} />
          </div>
          <h1>{t("Nouveau mot de passe", "New password")}</h1>
          <p>{t("Choisissez un mot de passe sécurisé.", "Choose a secure password.")}</p>
        </div>

        <div className="login-card">
          {isLoading ? (
            <p className="demo-text">{t("Chargement…", "Loading…")}</p>
          ) : (
            <form onSubmit={handleSubmit} className="login-form">
              {error && <div className="login-error">{error}</div>}
              <div className="form-group">
                <label htmlFor="new-password">{t("Mot de passe", "Password")}</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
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
              <div className="form-group">
                <label htmlFor="confirm-password">{t("Confirmer", "Confirm")}</label>
                <div className="input-with-icon">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg login-submit" disabled={isSubmitting}>
                {isSubmitting ? t("Enregistrement…", "Saving…") : t("Enregistrer", "Save")}
              </button>
            </form>
          )}
        </div>

        <div className="login-footer">
          <p className="portal-switch">
            <Link to="/login">{t("Annuler", "Cancel")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
