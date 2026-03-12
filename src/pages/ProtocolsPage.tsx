import { useEffect, useState } from "react";
import { ChevronDown, ArrowLeft } from "lucide-react";
import { Accordion } from "../components/ui/Accordion";
import { Text } from "../components/ui/Text";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { BackToHome } from "../components/BackToHome";
import { useAuth } from "../lib/auth";
import { listProtocols } from "../services/protocolsService";
import { getUnit } from "../services/unitsService";
import type { Protocol } from "../services/protocolsService";

export function ProtocolsPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [protocols, setProtocols] = useState<Protocol[]>([]);

  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const primaryUnitId = unitIds[0] ?? "unit-001";

  useEffect(() => {
    getUnit(primaryUnitId).then((u) => {
      if (u) listProtocols(u.building_id).then(setProtocols);
    });
  }, [primaryUnitId]);

  const lang = language === "en" ? "en" : "fr";

  return (
    <section className="protocols-page">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Guides", "Guides")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="protocols-header">
        <h1 className="protocols-title page-header-title">{t("Guides et protocoles", "Guides and protocols")}</h1>
        <p className="protocols-subtitle page-header-subtitle">
          {t(
            "Étapes à suivre pour les situations courantes. Liste à jour fournie par le gestionnaire.",
            "Step-by-step guides for common situations. Updated by the manager."
          )}
        </p>
      </header>

      {protocols.length === 0 ? (
        <div className="empty-state-card cta-block">
          <p className="cta-block-title">{t("Aucun protocole disponible", "No protocols available")}</p>
          <p className="cta-block-subtitle">
            {t("Vos guides et protocoles apparaîtront ici quand le gestionnaire les ajoutera.", "Guides and protocols will appear here when added by the manager.")}
          </p>
          <BackToHome />
        </div>
      ) : (
        <div className="protocols-list">
          {protocols.map((proto) => (
            <Accordion.Item key={proto.id} value={proto.id} className="protocol-card">
              <Accordion.Trigger>
                <div className="protocol-trigger-inner">
                  <div className="protocol-text">
                    <span className="protocol-title">{lang === "en" ? proto.title_en : proto.title_fr}</span>
                    <span className="protocol-desc">{lang === "en" ? proto.description_en : proto.description_fr}</span>
                  </div>
                  <ChevronDown className="protocol-chevron" size={20} aria-hidden />
                </div>
              </Accordion.Trigger>
              <Accordion.Content>
                {proto.steps.length > 0 ? (
                  <ol className="protocol-steps">
                    {proto.steps
                      .sort((a, b) => a.order - b.order)
                      .map((step) => (
                        <li key={step.order} className="protocol-step">
                          <Text size="2" weight="medium" as="span" className="protocol-step-title">
                            {lang === "en" ? step.title_en : step.title_fr}
                          </Text>
                          {" "}
                          <Text size="2" color="gray" as="span" className="protocol-step-desc">
                            {lang === "en" ? step.description_en : step.description_fr}
                          </Text>
                        </li>
                      ))}
                  </ol>
                ) : null}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </div>
      )}
    </section>
  );
}
