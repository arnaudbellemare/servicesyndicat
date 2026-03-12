import { useEffect, useState } from "react";
import { ChevronDown, ArrowLeft } from "lucide-react";
import { Accordion } from "../components/ui/Accordion";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { BackToHome } from "../components/BackToHome";
import { useAuth } from "../lib/auth";
import { listFaqs, subscribeToFaqs, unsubscribeFromFaqs } from "../services/faqService";
import { getUnit } from "../services/unitsService";
import type { FaqItem } from "../services/faqService";

export function FaqPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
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
    <section className="faq-page">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Support", "Support")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="faq-header">
        <h1 className="faq-title page-header-title">{t("Questions fréquentes", "Frequently asked questions")}</h1>
        <p className="faq-subtitle page-header-subtitle">
          {t(
            "Réponses aux questions les plus courantes, préparées par le gestionnaire.",
            "Answers to the most common questions, prepared by the manager."
          )}
        </p>
      </header>

      {faqs.length === 0 ? (
        <div className="empty-state-card cta-block">
          <p className="cta-block-title">{t("Questions? On y répond bientôt.", "Questions? We've got answers—coming soon.")}</p>
          <p className="cta-block-subtitle">{t("Aucune FAQ disponible pour le moment.", "No FAQs available yet.")}</p>
          <BackToHome />
        </div>
      ) : (
        <div className="faq-list">
          {faqs.map((faq) => (
            <Accordion.Item key={faq.id} value={faq.id} className="faq-card">
              <Accordion.Trigger>
                <div className="faq-trigger-inner">
                  <span className="faq-question">{lang === "en" ? faq.question_en : faq.question_fr}</span>
                  <ChevronDown className="faq-chevron" size={20} aria-hidden />
                </div>
              </Accordion.Trigger>
              <Accordion.Content>
                <div className="faq-answer">
                  {lang === "en" ? faq.answer_en : faq.answer_fr}
                </div>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </div>
      )}
    </section>
  );
}
