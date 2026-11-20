import { useState } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { Building2, Eye, EyeOff, Lock, Mail } from "lucide-react";
import "./LoginPage.css";

export function LoginPage(): JSX.Element {
  const { t } = useLocale();
  const location = useLocation();
  const { user, signIn } = useAuth();
  const isDemoMode = !isSupabaseConfigured;
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    const from = location.state?.from?.pathname || "/";
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const { error } = await signIn(email, password);
    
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
          <h1>Gestion Copropriété</h1>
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
                  <input type="checkbox" />
                  <span>{t("Se souvenir de moi", "Remember me")}</span>
                </label>
                <a href="#" className="forgot-password">
                  {t("Mot de passe oublié?", "Forgot password?")}
                </a>
              </div>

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
            <a href="http://localhost:5175/login">{t("Accéder au portail gestion", "Access manager portal")}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
