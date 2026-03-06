import { Card } from "../components/ui/Card";
import { BackToHome } from "../components/BackToHome";
import { useLocale } from "../i18n/LocaleProvider";

export function NotFoundPage(): JSX.Element {
  const { t } = useLocale();

  return (
    <Card className="stack not-found-page">
      <h2>{t("Page non trouvée", "Page not found")}</h2>
      <p>{t("Cette page n'existe pas.", "This page does not exist.")}</p>
      <BackToHome />
    </Card>
  );
}
