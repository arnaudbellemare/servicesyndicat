import { useEffect, useState } from "react";
import { Accordion, Card, Heading, Inset, Text } from "frosted-ui";
import { useLocale } from "../i18n/LocaleProvider";
import { BackToHome } from "../components/BackToHome";
import { useAuth } from "../lib/auth";
import { listProtocols } from "../services/protocolsService";
import { getUnit } from "../services/unitsService";
import type { Protocol } from "../services/protocolsService";

export function ProtocolsPage(): JSX.Element {
  const { t, language } = useLocale();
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
    <section className="stack">
      <Heading size="6">{t("Guides et protocoles", "Guides and protocols")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Étapes à suivre pour les situations courantes. Liste à jour fournie par le gestionnaire.",
          "Step-by-step guides for common situations. Updated by the manager."
        )}
      </Text>

      {protocols.length === 0 ? (
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">{t("Aucun protocole disponible.", "No protocols available.")}</Text>
            <BackToHome />
          </Inset>
        </Card>
      ) : (
        <Accordion.Root type="single" className="protocols-accordion">
          {protocols.map((proto) => (
            <Accordion.Item key={proto.id} value={proto.id}>
              <Accordion.Trigger>
                <div>
                  <Text size="2" weight="medium">{lang === "en" ? proto.title_en : proto.title_fr}</Text>
                  <Text size="1" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
                    {lang === "en" ? proto.description_en : proto.description_fr}
                  </Text>
                </div>
              </Accordion.Trigger>
              <Accordion.Content>
                {proto.steps.length > 0 ? (
                  <ol style={{ marginTop: "1rem", paddingLeft: "1.25rem" }}>
                    {proto.steps
                      .sort((a, b) => a.order - b.order)
                      .map((step) => (
                        <li key={step.order} style={{ marginBottom: "0.75rem" }}>
                          <Text size="2" weight="medium">{lang === "en" ? step.title_en : step.title_fr}</Text>
                          <Text size="2" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
                            {lang === "en" ? step.description_en : step.description_fr}
                          </Text>
                        </li>
                      ))}
                  </ol>
                ) : null}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      )}
    </section>
  );
}
