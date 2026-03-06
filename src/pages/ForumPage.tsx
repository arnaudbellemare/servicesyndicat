import { Link } from "react-router-dom";
import { Card, Heading, Inset, Text } from "frosted-ui";
import { useLocale } from "../i18n/LocaleProvider";
import { BackToHome } from "../components/BackToHome";

export function ForumPage(): JSX.Element {
  const { t } = useLocale();

  return (
    <section className="stack">
      <Heading size="6">{t("Forum communautaire", "Community forum")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Discussions, annonces et échanges entre copropriétaires.",
          "Discussions, announcements and exchanges between co-owners."
        )}
      </Text>

      <Card variant="surface">
        <Inset side="all" p="current">
          <Text size="2" color="gray" style={{ lineHeight: 1.6 }}>
            {t(
              "Le forum communautaire sera bientôt disponible. En attendant, consultez les annonces et les réunions du CA pour les dernières nouvelles.",
              "The community forum will be available soon. In the meantime, check announcements and board meetings for the latest news."
            )}
          </Text>
          <div className="forum-actions">
            <Link to="/annonces" className="forum-action-link">
              {t("Voir les annonces", "View announcements")}
            </Link>
            <Link to="/assemblees" className="forum-action-link">
              {t("Réunions du CA", "Board meetings")}
            </Link>
          </div>
          <BackToHome />
        </Inset>
      </Card>
    </section>
  );
}
