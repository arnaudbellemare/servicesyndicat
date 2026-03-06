import { useEffect, useState } from "react";
import { Accordion, Card, Heading, Inset, Text } from "frosted-ui";
import { useLocale } from "../i18n/LocaleProvider";
import { BackToHome } from "../components/BackToHome";
import { useAuth } from "../lib/auth";
import { listFaqs, subscribeToFaqs, unsubscribeFromFaqs } from "../services/faqService";
import { getUnit } from "../services/unitsService";
import type { FaqItem } from "../services/faqService";

export function FaqPage(): JSX.Element {
  const { t, language } = useLocale();
  const { permissions } = useAuth();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const primaryUnitId = unitIds[0] ?? "unit-001";

  const [buildingId, setBuildingId] = useState<string | null>(null);

  const fetchFaqs = (bid: string) => {
    listFaqs(bid).then(setFaqs);
  };

  useEffect(() => {
    getUnit(primaryUnitId).then((u) => {
      if (u) {
        setBuildingId(u.building_id);
        fetchFaqs(u.building_id);
      }
    });
  }, [primaryUnitId]);

  useEffect(() => {
    const channel = subscribeToFaqs(() => {
      if (buildingId) void fetchFaqs(buildingId);
    });
    return () => {
      unsubscribeFromFaqs(channel);
    };
  }, [buildingId]);

  const lang = language === "en" ? "en" : "fr";

  return (
    <section className="stack">
      <Heading size="6">{t("Questions fréquentes", "Frequently asked questions")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Réponses aux questions les plus courantes, préparées par le gestionnaire.",
          "Answers to the most common questions, prepared by the manager."
        )}
      </Text>

      {faqs.length === 0 ? (
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">{t("Aucune FAQ disponible pour le moment.", "No FAQs available yet.")}</Text>
            <BackToHome />
          </Inset>
        </Card>
      ) : (
        <Accordion.Root type="single" className="faq-accordion">
          {faqs.map((faq) => (
            <Accordion.Item key={faq.id} value={faq.id}>
              <Accordion.Trigger>
                <Text size="2" weight="medium">{lang === "en" ? faq.question_en : faq.question_fr}</Text>
              </Accordion.Trigger>
              <Accordion.Content>
                <Text size="2" color="gray" style={{ display: "block", marginTop: "0.5rem" }}>
                  {lang === "en" ? faq.answer_en : faq.answer_fr}
                </Text>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      )}
    </section>
  );
}
