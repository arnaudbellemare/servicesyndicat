import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  Inset,
  Heading,
  Text,
  Badge
} from "frosted-ui";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { listWorkOrdersByUnits, subscribeToWorkOrders, unsubscribeFromWorkOrders } from "../services/workOrdersService";
import type { WorkOrder } from "../types/supabase";

const statusLabels: Record<string, { fr: string; en: string }> = {
  draft: { fr: "Brouillon", en: "Draft" },
  approved: { fr: "Approuv\u00e9", en: "Approved" },
  scheduled: { fr: "Planifi\u00e9", en: "Scheduled" },
  in_progress: { fr: "En cours", en: "In progress" },
  on_hold: { fr: "En attente", en: "On hold" },
  completed: { fr: "Termin\u00e9", en: "Completed" },
  cancelled: { fr: "Annul\u00e9", en: "Cancelled" }
};

function statusColor(status: string): "blue" | "amber" | "green" | "red" | "gray" {
  switch (status) {
    case "draft":
    case "approved":
      return "blue";
    case "scheduled":
    case "in_progress":
    case "on_hold":
      return "amber";
    case "completed":
      return "green";
    case "cancelled":
      return "red";
    default:
      return "gray";
  }
}

export function WorkOrdersPage(): JSX.Element {
  const { t, language } = useLocale();
  const { permissions } = useAuth();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const lang = language === "en" ? "en" : "fr";

  const fetchWorkOrders = () => {
    listWorkOrdersByUnits(unitIds)
      .then(setWorkOrders)
      .catch(() => setWorkOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchWorkOrders();
  }, [unitIds.join(",")]);

  useEffect(() => {
    const channel = subscribeToWorkOrders(() => {
      void fetchWorkOrders();
    });
    return () => {
      unsubscribeFromWorkOrders(channel);
    };
  }, [unitIds.join(",")]);

  const active = workOrders.filter((wo) => !["completed", "cancelled"].includes(wo.status));
  const past = workOrders.filter((wo) => ["completed", "cancelled"].includes(wo.status));

  return (
    <section className="stack">
      <Heading size="6">{t("Bons de travail", "Work Orders")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Suivez les travaux planifi\u00e9s et compl\u00e9t\u00e9s pour vos unit\u00e9s.",
          "Track planned and completed work for your units."
        )}
      </Text>

      {loading ? (
        <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
      ) : workOrders.length === 0 ? (
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">
              {t("Aucun bon de travail pour le moment.", "No work orders yet.")}
            </Text>
          </Inset>
        </Card>
      ) : (
        <>
          {active.length > 0 && (
            <>
              <Heading size="4" style={{ marginTop: "0.5rem" }}>
                {t("En cours", "Active")}
              </Heading>
              <div className="stack-sm">
                {active.map((wo) => (
                  <WorkOrderCard key={wo.id} wo={wo} lang={lang} t={t} />
                ))}
              </div>
            </>
          )}
          {past.length > 0 && (
            <>
              <Heading size="4" style={{ marginTop: "1rem" }}>
                {t("Compl\u00e9t\u00e9s / Annul\u00e9s", "Completed / Cancelled")}
              </Heading>
              <div className="stack-sm">
                {past.map((wo) => (
                  <WorkOrderCard key={wo.id} wo={wo} lang={lang} t={t} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}

function WorkOrderCard({
  wo,
  lang,
  t
}: {
  wo: WorkOrder;
  lang: "fr" | "en";
  t: (fr: string, en: string) => string;
}): JSX.Element {
  const label = statusLabels[wo.status]?.[lang] ?? wo.status;

  return (
    <Card variant="surface">
      <Inset side="all" p="current">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem"
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <Link to={`/work-orders/${wo.id}`} className="request-title-link">
              {wo.title}
            </Link>
            <Text size="1" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
              {wo.category ?? ""}{wo.scheduled_date ? ` \u2014 ${new Date(wo.scheduled_date).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA")}` : ""}
            </Text>
            {wo.estimated_cost != null && (
              <Text size="1" color="gray" style={{ display: "block" }}>
                {t("Estimé", "Estimated")}: {wo.estimated_cost.toFixed(2)} $
                {wo.actual_cost != null && ` \u2014 ${t("Réel", "Actual")}: ${wo.actual_cost.toFixed(2)} $`}
              </Text>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Badge color={statusColor(wo.status)} variant="soft" size="2">
              {label}
            </Badge>
            <Link to={`/work-orders/${wo.id}`} className="request-view-link">
              {t("Voir", "View")}
            </Link>
          </div>
        </div>
      </Inset>
    </Card>
  );
}
