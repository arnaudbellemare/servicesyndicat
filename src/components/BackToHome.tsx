import { Link } from "react-router-dom";
import { ChevronLeft, Home } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";

type BackToHomeProps = {
  to?: string;
  labelFr?: string;
  labelEn?: string;
  variant?: "home" | "back";
  /** Override margin-top (e.g. "0" when back link is at top of page) */
  style?: React.CSSProperties;
};

export function BackToHome({
  to = "/",
  labelFr = "Retour à l'accueil",
  labelEn = "Back to home",
  variant = "home",
  style,
}: BackToHomeProps): JSX.Element {
  const { t } = useLocale();
  const label = t(labelFr, labelEn);

  return (
    <Link to={to} className="back-to-home" aria-label={label} style={style}>
      {variant === "home" ? (
        <Home size={18} strokeWidth={2} aria-hidden />
      ) : (
        <ChevronLeft size={20} strokeWidth={2} aria-hidden />
      )}
      <span>{label}</span>
    </Link>
  );
}
