import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { acceptInvitation } from "../services/acceptInvitationService";
import { useLocale } from "../i18n/LocaleProvider";
import { Building2, CheckCircle, XCircle } from "lucide-react";

const inviteLinkingLive = import.meta.env.VITE_INVITE_LINKING_LIVE !== "false";

export function AcceptInvitePage(): JSX.Element {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLocale();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error" | "need_login" | "coming_soon"
  >("idle");
  const [errorCode, setErrorCode] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !email) {
      setStatus("error");
      setErrorCode("invalid_link");
      return;
    }

    if (!user) {
      setStatus("need_login");
      return;
    }

    if (!inviteLinkingLive) {
      setStatus("coming_soon");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    acceptInvitation(token, email).then((result) => {
      if (cancelled) return;
      if (result.success) {
        setStatus("success");
        setTimeout(() => navigate("/", { replace: true }), 2000);
      } else {
        setStatus("error");
        setErrorCode(result.error ?? "unknown");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, email, user, navigate]);

  const loginUrl = `/login?redirect=${encodeURIComponent(
    `/accept-invite?token=${token}&email=${encodeURIComponent(email)}`
  )}`;

  const errorMessage =
    errorCode === "expired"
      ? t("L'invitation a expiré.", "This invitation has expired.")
      : errorCode === "already_accepted"
        ? t("Cette invitation a déjà été utilisée.", "This invitation was already used.")
        : errorCode === "email_mismatch"
          ? t("L'adresse courriel ne correspond pas.", "Email does not match.")
          : errorCode === "invalid_link"
            ? t("Lien d'invitation invalide.", "Invalid invitation link.")
            : t("Une erreur s'est produite.", "Something went wrong.");

  return (
    <div className="min-h-screen bg-[#0f1419] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white/5 border border-white/10 p-8">
        <div className="flex justify-center mb-6">
          <Building2 size={48} className="text-white/80" />
        </div>
        <h1 className="text-xl font-semibold text-center mb-2">
          {t("Lier votre compte", "Link your account")}
        </h1>
        <p className="text-white/60 text-center text-sm mb-8">
          {t(
            "Connectez votre compte au portail copropriétaire.",
            "Link your account to the co-owner portal."
          )}
        </p>

        {status === "need_login" && (
          <div className="space-y-4">
            <p className="text-white/80 text-center text-sm">
              {t(
                "Connectez-vous pour accepter cette invitation.",
                "Please log in to accept this invitation."
              )}
            </p>
            <Link
              to={loginUrl}
              className="block w-full py-3 rounded-lg bg-white text-black font-medium text-center hover:opacity-90 transition-opacity"
            >
              {t("Se connecter", "Log in")}
            </Link>
          </div>
        )}

        {status === "coming_soon" && (
          <div className="space-y-4">
            <p className="text-amber-200/90 text-center text-sm font-medium tracking-wide uppercase">
              Bientôt
            </p>
            <p className="text-white/80 text-center text-sm">
              {t(
                "La liaison automatique au portail n'est pas encore activée. Votre gestionnaire pourra finaliser l'accès.",
                "Automatic portal linking is not active yet. Your manager can finalize access."
              )}
            </p>
            <Link
              to="/login"
              className="block w-full py-3 rounded-lg bg-white/10 text-white font-medium text-center border border-white/20 hover:bg-white/15 transition-colors"
            >
              {t("Retour à la connexion", "Back to sign in")}
            </Link>
          </div>
        )}

        {status === "loading" && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <p className="text-white/60 text-sm">
              {t("Vérification en cours...", "Verifying...")}
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center gap-4">
            <CheckCircle size={48} className="text-green-500" />
            <p className="text-white/90 text-center">
              {t(
                "Votre compte a été lié avec succès. Redirection...",
                "Your account has been linked successfully. Redirecting..."
              )}
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-4">
            <XCircle size={48} className="text-red-400" />
            <p className="text-white/90 text-center">{errorMessage}</p>
            <Link
              to="/login"
              className="text-sm text-white/60 hover:text-white underline"
            >
              {t("Retour à la connexion", "Back to login")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
