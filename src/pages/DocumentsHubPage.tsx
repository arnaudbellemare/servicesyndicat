import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, Inset } from "../components/ui/Card";
import { Text } from "../components/ui/Text";
import { Button } from "../components/ui/Button";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { listDocumentsByCategory, subscribeToDocuments, unsubscribeFromDocuments } from "../services/documentsService";
import { getUnit } from "../services/unitsService";
import type { Document } from "../types/supabase";

export function DocumentsHubPage(): JSX.Element {
  const { t } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [regulations, setRegulations] = useState<Document[]>([]);
  const [management, setManagement] = useState<Document[]>([]);

  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const primaryUnitId = unitIds[0] ?? "unit-001";

  const [buildingId, setBuildingId] = useState<string | null>(null);

  const fetchDocuments = (bid: string) => {
    listDocumentsByCategory(bid, "regulations").then(setRegulations);
    listDocumentsByCategory(bid, "minutes").then(setManagement);
  };

  useEffect(() => {
    getUnit(primaryUnitId).then((u) => {
      if (u) {
        setBuildingId(u.building_id);
        fetchDocuments(u.building_id);
      }
    });
  }, [primaryUnitId]);

  useEffect(() => {
    const channel = subscribeToDocuments(() => {
      if (buildingId) void fetchDocuments(buildingId);
    });
    return () => {
      unsubscribeFromDocuments(channel);
    };
  }, [buildingId]);

  return (
    <section className="stack page-centered">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Archives", "Archives")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Documents", "Documents")}</h1>
        <p className="page-header-subtitle">
          {t("Accédez à vos documents : règlement, gestion, procès-verbaux.", "Access your documents: by-laws, management, minutes.")}
        </p>
      </header>

      <Card variant="surface" className="list-card doc-section-card">
        <Inset side="all" p="current">
          <h2 className="section-label-yucca" style={{ marginTop: 0 }}>{t("Règlement de copropriété", "By-laws")}</h2>
          <Text size="2" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
            {t("Règles et règlement intérieur.", "Rules and internal regulations.")}
          </Text>
          {regulations.length > 0 ? (
            <div className="polaris-doc-list">
              {regulations.map((doc) => (
                <Link key={doc.id} to={`/documents/${doc.id}?from=hub`} className="polaris-doc-row">
                  <span className="polaris-doc-title">{doc.title}</span>
                  {doc.description && <p className="polaris-doc-desc">{doc.description}</p>}
                </Link>
              ))}
            </div>
          ) : (
            <Text size="2" color="gray" style={{ display: "block", marginTop: "1rem" }}>
              {t("Aucun règlement disponible.", "No by-laws available.")}
            </Text>
          )}
        </Inset>
      </Card>

      <Card variant="surface" className="list-card doc-section-card">
        <Inset side="all" p="current">
          <h2 className="section-label-yucca" style={{ marginTop: 0 }}>{t("Gestion / Administration", "Management / Administration")}</h2>
          <Text size="2" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
            {t("Procès-verbaux, documents financiers.", "Minutes, financial documents.")}
          </Text>
          {management.length > 0 ? (
            <div className="polaris-doc-list">
              {management.map((doc) => (
                <Link key={doc.id} to={`/documents/${doc.id}?from=hub`} className="polaris-doc-row">
                  <span className="polaris-doc-title">{doc.title}</span>
                </Link>
              ))}
            </div>
          ) : (
            <Text size="2" color="gray" style={{ display: "block", marginTop: "1rem" }}>
              {t("Consultez la section Budget pour les mises à jour financières.", "See the Budget section for financial updates.")}
            </Text>
          )}
        </Inset>
      </Card>

      <Text size="2" color="gray">
        {t("Documents du locataire (bail, assurance) :", "Tenant documents (lease, insurance):")}{" "}
        <Link to="/locataire" className="request-title-link">
          {t("Mon locataire", "My tenant")}
        </Link>
      </Text>
    </section>
  );
}
