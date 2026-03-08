import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { listRequests, subscribeToRequests, unsubscribeFromRequests } from "../services/requestsService";
import { getRequestStatusLabel, getRequestCategoryLabel } from "../services/requestsService";
import type { Request } from "../types/supabase";

function statusToBadgeColor(status: Request["status"]): "blue" | "amber" | "green" | "red" | "gray" {
  switch (status) {
    case "new":
    case "assigned": return "blue";
    case "in_review":
    case "in_progress":
    case "waiting_info": return "amber";
    case "resolved":
    case "closed": return "green";
    case "cancelled": return "red";
    default: return "gray";
  }
}

export function RequestsListPage(): JSX.Element {
  const { t, language } = useLocale();
  const { permissions } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);

  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const lang = language === "en" ? "en" : "fr";

  const fetchRequests = () => {
    listRequests({}).then((all) =>
      setRequests(all.filter((r) => r.unit_id && unitIds.includes(r.unit_id)))
    );
  };

  useEffect(() => {
    fetchRequests();
  }, [unitIds.join(",")]);

  useEffect(() => {
    const channel = subscribeToRequests(() => {
      void fetchRequests();
    });
    return () => {
      unsubscribeFromRequests(channel);
    };
  }, [unitIds.join(",")]);

  return (
    <section className="stack">
      <p className="section-label-yucca">{t("Demandes", "Requests")}</p>
      <header className="page-header">
        <h1 className="page-header-title">{t("Mes demandes", "My requests")}</h1>
        <p className="page-header-subtitle">
          {t(
            "Vos demandes de maintenance, plaintes et questions liées à votre unité.",
            "Your maintenance requests, complaints and questions related to your unit."
          )}
        </p>
      </header>

      {requests.length === 0 ? (
        <div className="empty-state-card cta-block">
          <p className="cta-block-title">{t("Aucune demande pour le moment", "No requests yet")}</p>
          <p className="cta-block-subtitle">
            {t("Créez une demande depuis la page Demandes et services.", "Create a request from the Requests & services page.")}
          </p>
        </div>
      ) : (
        <div className="list-cards">
          {requests.map((req) => (
            <Card key={req.id} variant="surface" className="list-card">
              <div className="list-card-inner">
                <div className="list-card-main">
                  <Link to={`/requests/${req.id}`} className="list-card-title request-title-link">
                    {req.subject}
                  </Link>
                  <p className="list-card-meta">
                    {getRequestCategoryLabel(req.category, lang)} — {getRequestStatusLabel(req.status, lang)}
                  </p>
                </div>
                <div className="list-card-actions">
                  <Badge color={statusToBadgeColor(req.status)} variant="soft" size="2">
                    {getRequestStatusLabel(req.status, lang)}
                  </Badge>
                  <Link to={`/requests/${req.id}`} className="request-view-link">
                    {t("Voir", "View")}
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
