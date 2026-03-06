import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { useLocale } from "../i18n/LocaleProvider";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

type FeedbackState = { type: "error" | "success"; message: string } | null;

export function AuthPage(): JSX.Element {
  const { t } = useLocale();
  const location = useLocation();
  const { user, signIn } = useAuth();
  const isGuestMode = !isSupabaseConfigured;
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already logged in
  if (user) {
    const from = location.state?.from?.pathname || "/";
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    const { error } = await signIn(email, password);
    
    if (error) {
      setFeedback({ 
        type: "error", 
        message: t("Email ou mot de passe incorrect", "Invalid email or password") 
      });
      setIsSubmitting(false);
    }
    // Successful login will trigger redirect via the user check above
  };

  if (isGuestMode) {
    return (
      <section className="stack">
        <div>
          <h2>{t("Authentification", "Authentication")}</h2>
          <p>{t("Connexion sécurisée à votre compte", "Secure login to your account")}</p>
        </div>
        <Card className="stack">
          <p className="guest-note">
            {t("Mode démo actif. Configurez Supabase pour activer l'authentification.", "Demo mode active. Configure Supabase to enable authentication.")}
          </p>
          <Button onClick={() => window.location.href = "/"}>
            {t("Continuer en mode démo", "Continue in demo mode")}
          </Button>
        </Card>
      </section>
    );
  }

  return (
    <section className="auth-page">
      <div className="auth-header">
        <h2>{t("Connexion", "Sign In")}</h2>
        <p>{t("Accédez à votre portail syndical", "Access your union portal")}</p>
      </div>

      <Card className="auth-card">
        {feedback && (
          <div className={`feedback ${feedback.type}`}>
            {feedback.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">{t("Courriel", "Email")}</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">{t("Mot de passe", "Password")}</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <Input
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

          <Button
            type="submit"
            disabled={isSubmitting}
            className="auth-submit"
          >
            {isSubmitting 
              ? t("Connexion...", "Signing in...") 
              : t("Se connecter", "Sign in")
            }
          </Button>
        </form>

        <div className="auth-footer">
          <p className="demo-hint">
            {t("Comptes démo:", "Demo accounts:")}
          </p>
          <ul className="demo-accounts">
            <li><code>board@demo.com / password123</code> - {t("Membre du conseil", "Board member")}</li>
            <li><code>owner@demo.com / password123</code> - {t("Copropriétaire", "Co-owner")}</li>
            <li><code>tenant@demo.com / password123</code> - {t("Locataire", "Tenant")}</li>
          </ul>
        </div>
      </Card>

      <div className="portal-switch-note">
        <p>
          {t("Vous êtes gestionnaire? ", "Are you a manager? ")}
          <a href={`${import.meta.env.VITE_MANAGER_PORTAL_URL || (import.meta.env.PROD ? "https://admin.nestreva.com" : "http://localhost:5175")}/login`}>
            {t("Accéder au portail gestion", "Access manager portal")}
          </a>
        </p>
      </div>
    </section>
  );
}
