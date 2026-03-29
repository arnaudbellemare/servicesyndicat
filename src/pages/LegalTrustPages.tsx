import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { Building2 } from "lucide-react";

function Shell({ children, title }: { children: React.ReactNode; title: string }): JSX.Element {
  return (
    <div className="login-page">
      <div className="login-container" style={{ maxWidth: 560 }}>
        <div className="login-header">
          <div className="login-logo">
            <Building2 size={48} />
          </div>
          <h1>{title}</h1>
        </div>
        <div className="login-card" style={{ textAlign: "left" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function LegalPrivacyPage(): JSX.Element {
  const { t } = useLocale();
  const external = import.meta.env.VITE_LEGAL_PRIVACY_URL?.trim();

  return (
    <Shell title={t("Confidentialité", "Privacy")}>
      <p className="demo-text">
        {t(
          "Remplacez ce texte par votre politique ou liez une page externe via VITE_LEGAL_PRIVACY_URL (conformité PIPEDA / Loi 25 — faites valider par un conseiller).",
          "Replace this with your policy or set VITE_LEGAL_PRIVACY_URL to an external page (PIPEDA / Québec law 25 — have counsel review)."
        )}
      </p>
      {external && (
        <p style={{ marginTop: "1rem" }}>
          <a href={external} className="forgot-password" target="_blank" rel="noopener noreferrer">
            {t("Politique complète (externe)", "Full policy (external)")}
          </a>
        </p>
      )}
      <p className="portal-switch" style={{ marginTop: "1.5rem" }}>
        <Link to="/login">{t("Retour à la connexion", "Back to sign in")}</Link>
      </p>
    </Shell>
  );
}

export function LegalTermsPage(): JSX.Element {
  const { t } = useLocale();
  const external = import.meta.env.VITE_LEGAL_TERMS_URL?.trim();

  return (
    <Shell title={t("Conditions d'utilisation", "Terms of use")}>
      <p className="demo-text">
        {t(
          "Publiez vos conditions ici ou définissez VITE_LEGAL_TERMS_URL vers votre site.",
          "Publish your terms here or set VITE_LEGAL_TERMS_URL to your site."
        )}
      </p>
      {external && (
        <p style={{ marginTop: "1rem" }}>
          <a href={external} className="forgot-password" target="_blank" rel="noopener noreferrer">
            {t("Conditions complètes (externe)", "Full terms (external)")}
          </a>
        </p>
      )}
      <p className="portal-switch" style={{ marginTop: "1.5rem" }}>
        <Link to="/login">{t("Retour à la connexion", "Back to sign in")}</Link>
      </p>
    </Shell>
  );
}

export function SupportPage(): JSX.Element {
  const { t } = useLocale();
  const support = import.meta.env.VITE_SUPPORT_URL?.trim();

  return (
    <Shell title={t("Aide et contact", "Help & contact")}>
      <p className="demo-text">
        {t(
          "Pour l'assistance syndic ou technique, votre gestionnaire est le premier point de contact.",
          "For syndicate or technical help, your property manager is the first point of contact."
        )}
      </p>
      {support ? (
        <p style={{ marginTop: "1rem" }}>
          <a href={support} className="btn btn-primary btn-lg" style={{ display: "inline-block" }}>
            {t("Contacter le support", "Contact support")}
          </a>
        </p>
      ) : (
        <p className="access-note" style={{ marginTop: "1rem" }}>
          {t(
            "Définissez VITE_SUPPORT_URL (ex. mailto:support@example.com) pour afficher un lien.",
            "Set VITE_SUPPORT_URL (e.g. mailto:support@example.com) to show a link."
          )}
        </p>
      )}
      <p className="portal-switch" style={{ marginTop: "1.5rem" }}>
        <Link to="/login">{t("Retour à la connexion", "Back to sign in")}</Link>
      </p>
    </Shell>
  );
}
