import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, Badge, Inset, Heading, Text } from "frosted-ui";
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
      <Heading size="6">{t("Mes demandes", "My requests")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Vos demandes de maintenance, plaintes et questions liées à votre unité.",
          "Your maintenance requests, complaints and questions related to your unit."
        )}
      </Text>

      {requests.length === 0 ? (
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">{t("Aucune demande pour le moment.", "No requests yet.")}</Text>
          </Inset>
        </Card>
      ) : (
        <div className="stack-sm">
          {requests.map((req) => (
            <Card key={req.id} variant="surface">
              <Inset side="all" p="current">
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/requests/${req.id}`} className="request-title-link">
                      {req.subject}
                    </Link>
                    <Text size="1" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
                      {getRequestCategoryLabel(req.category, lang)} — {getRequestStatusLabel(req.status, lang)}
                    </Text>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <Badge color={statusToBadgeColor(req.status)} variant="soft" size="2">
                      {getRequestStatusLabel(req.status, lang)}
                    </Badge>
                    <Link to={`/requests/${req.id}`} className="request-view-link">
                      {t("Voir", "View")}
                    </Link>
                  </div>
                </div>
              </Inset>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
