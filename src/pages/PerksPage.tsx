import { Card, Inset } from "../components/ui/Card";
import { Heading } from "../components/ui/Heading";
import { Text } from "../components/ui/Text";
import { Gift, Info, ArrowLeft } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { BackToHome } from "../components/BackToHome";

const demoPerks = [
  {
    id: "1",
    titleFr: "Assurance habitation – 10 % de rabais",
    titleEn: "Home insurance – 10% discount",
    descFr: "Entente avec un courtier partenaire pour les copropriétaires.",
    descEn: "Partner broker agreement for co-owners.",
    partner: "Assurances Syndic"
  },
  {
    id: "2",
    titleFr: "Entretien climatisation",
    titleEn: "AC maintenance",
    descFr: "Tarif préférentiel pour l'entretien annuel des appareils.",
    descEn: "Preferred rate for annual unit appliance maintenance.",
    partner: "Climatisation Pro"
  }
];

export function PerksPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const isEn = language === "en";

  return (
    <section className="stack">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Avantages", "Perks")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Avantages exclusifs", "Exclusive perks")}</h1>
        <p className="page-header-subtitle">
        {t(
          "Offres spéciales et privilèges de notre réseau pour les copropriétaires.",
          "Special deals and privileges from our network for co-owners."
        )}
        </p>
      </header>

      <div className="perks-list" style={{ marginTop: "1.5rem" }}>
        {demoPerks.map((p) => (
          <Card key={p.id} variant="surface" className="perk-card">
            <Inset side="all" p="current">
              <div className="perk-header">
                <div className="perk-icon-wrap">
                  <Gift size={20} strokeWidth={2} aria-hidden />
                </div>
                <div className="perk-title-wrap">
                  <Heading size="4" style={{ margin: 0 }}>{isEn ? p.titleEn : p.titleFr}</Heading>
                  <span className="perk-partner">{p.partner}</span>
                </div>
              </div>
              <Text size="2" color="gray" style={{ display: "block", marginTop: "0.75rem", lineHeight: 1.55 }}>
                {isEn ? p.descEn : p.descFr}
              </Text>
            </Inset>
          </Card>
        ))}
      </div>

      <Card variant="surface" className="perks-footer">
        <Inset side="all" p="current">
          <div className="perks-footer-inner">
            <Info size={18} strokeWidth={2} className="perks-footer-icon" aria-hidden />
            <Text size="2" color="gray" style={{ lineHeight: 1.5 }}>
              {t(
                "Le gestionnaire met à jour les avantages disponibles. Consultez régulièrement cette section.",
                "The manager updates available perks. Check this section regularly."
              )}
            </Text>
          </div>
          <BackToHome />
        </Inset>
      </Card>
    </section>
  );
}
