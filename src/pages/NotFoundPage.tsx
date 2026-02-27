import { Link } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";

export function NotFoundPage(): JSX.Element {
  const { t } = useLocale();

  return (
    <Card className="stack not-found-page">
      <h2>{t("Page non trouvée", "Page not found")}</h2>
      <p>{t("Cette page n'existe pas.", "This page does not exist.")}</p>
      <Button asChild>
        <Link to="/">{t("Retour à l'accueil", "Go to home")}</Link>
      </Button>
    </Card>
  );
}
