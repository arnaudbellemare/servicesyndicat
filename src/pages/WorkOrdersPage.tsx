import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Text } from "../components/ui/Text";
import { Button } from "../components/ui/Button";
import { ArrowLeft } from "lucide-react";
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
  const navigate = useNavigate();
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
    <section className="stack page-centered">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Travaux", "Work")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Bons de travail", "Work Orders")}</h1>
        <p className="page-header-subtitle">
          {t(
            "Suivez les travaux planifiés et complétés pour vos unités.",
            "Track planned and completed work for your units."
          )}
        </p>
      </header>

      {loading ? (
        <div className="loading-state">
          <div className="fees-loading-spinner" aria-hidden />
          <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
        </div>
      ) : workOrders.length === 0 ? (
        <div className="empty-state-card cta-block">
          <p className="cta-block-title">{t("Aucun bon de travail", "No work orders yet")}</p>
          <p className="cta-block-subtitle">
            {t("Vos travaux planifiés apparaîtront ici.", "Your scheduled work will appear here.")}
          </p>
        </div>
      ) : (
        <div className="workorders-sections">
          {active.length > 0 && (
            <div className="skyfast-section">
              <h2 className="skyfast-section-label">{t("En cours", "Active")}</h2>
              <div className="wo-list">
                {active.map((wo) => (
                  <WorkOrderCard key={wo.id} wo={wo} lang={lang} t={t} />
                ))}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div className="skyfast-section">
              <h2 className="skyfast-section-label">{t("Complétés / Annulés", "Completed / Cancelled")}</h2>
              <div className="wo-list">
                {past.map((wo) => (
                  <WorkOrderCard key={wo.id} wo={wo} lang={lang} t={t} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

const categoryLabels: Record<string, { fr: string; en: string }> = {
  plumbing: { fr: "Plomberie", en: "Plumbing" },
  electrical: { fr: "Électricité", en: "Electrical" },
  hvac: { fr: "CVC", en: "HVAC" },
  elevator: { fr: "Ascenseur", en: "Elevator" },
  structural: { fr: "Structurel", en: "Structural" },
  cosmetic: { fr: "Cosmétique", en: "Cosmetic" },
  cleaning: { fr: "Nettoyage", en: "Cleaning" },
  security: { fr: "Sécurité", en: "Security" },
  other: { fr: "Autre", en: "Other" }
};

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
  const catLabel = (wo.category && categoryLabels[wo.category]?.[lang]) ?? wo.category ?? "";
  const meta = [
    catLabel,
    wo.scheduled_date ? new Date(wo.scheduled_date).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA") : ""
  ].filter(Boolean).join(" - ");
  const costLine = wo.estimated_cost != null
    ? `${t("Estimé", "Estimated")}: ${wo.estimated_cost.toFixed(2)} $`
    : "";

  return (
    <Link to={`/work-orders/${wo.id}`} className="wo-card">
      <div className="wo-card-main">
        <span className="wo-card-title">{wo.title}</span>
        {meta && <span className="wo-card-meta">{meta}</span>}
        {costLine && <span className="wo-card-meta">{costLine}</span>}
      </div>
      <div className="wo-card-actions">
        <span className={`wo-status-badge wo-status-${statusColor(wo.status)}`}>{label}</span>
        <span className="wo-view-btn">{t("Voir", "View")}</span>
      </div>
    </Link>
  );
}
