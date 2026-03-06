import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { useLocale } from "../i18n/LocaleProvider";
import { getWorkOrder, subscribeToWorkOrders, unsubscribeFromWorkOrders } from "../services/workOrdersService";
import type { WorkOrder } from "../types/supabase";

const statusLabels: Record<string, { fr: string; en: string }> = {
  draft: { fr: "Brouillon", en: "Draft" },
  approved: { fr: "Approuvé", en: "Approved" },
  scheduled: { fr: "Planifié", en: "Scheduled" },
  in_progress: { fr: "En cours", en: "In progress" },
  on_hold: { fr: "En attente", en: "On hold" },
  completed: { fr: "Terminé", en: "Completed" },
  cancelled: { fr: "Annulé", en: "Cancelled" }
};

export function WorkOrderDetailPage(): JSX.Element {
  const { t, language } = useLocale();
  const { workOrderId } = useParams<{ workOrderId: string }>();
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);

  const fetchWorkOrder = () => {
    if (workOrderId) {
      getWorkOrder(workOrderId).then(setWorkOrder);
    }
  };

  useEffect(() => {
    fetchWorkOrder();
  }, [workOrderId]);

  useEffect(() => {
    const channel = subscribeToWorkOrders(() => {
      void fetchWorkOrder();
    });
    return () => {
      unsubscribeFromWorkOrders(channel);
    };
  }, [workOrderId]);

  if (!workOrderId) {
    return <section><p>{t("Identifiant manquant", "Missing identifier")}</p></section>;
  }

  if (!workOrder) {
    return <section><p>{t("Chargement...", "Loading...")}</p></section>;
  }

  const statusLabel = statusLabels[workOrder.status]?.[language === "fr" ? "fr" : "en"] ?? workOrder.status;

  return (
    <section className="stack">
      <Link to="/work-orders" className="back-link">
        ← {t("Retour aux bons de travail", "Back to work orders")}
      </Link>
      <h2>{workOrder.title}</h2>
      <Card>
        <div className="stack-sm">
          <div className="row spread">
            <span className={`badge status-${workOrder.status}`}>{statusLabel}</span>
          </div>
          <div className="field">
            <strong>{t("Description:", "Description:")}</strong>
            <p>{workOrder.description}</p>
          </div>
          {workOrder.scheduled_date && (
            <div>
              <span className="muted">{t("Date prévue:", "Scheduled:")}</span>{" "}
              {new Date(workOrder.scheduled_date).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA")}
            </div>
          )}
          {workOrder.completed_date && (
            <div>
              <span className="muted">{t("Date de complétion:", "Completed:")}</span>{" "}
              {new Date(workOrder.completed_date).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA")}
            </div>
          )}
          {workOrder.estimated_cost != null && (
            <div>
              <span className="muted">{t("Coût estimé:", "Estimated cost:")}</span>{" "}
              {workOrder.estimated_cost.toFixed(2)} $
            </div>
          )}
          {workOrder.actual_cost != null && (
            <div>
              <span className="muted">{t("Coût réel:", "Actual cost:")}</span>{" "}
              {workOrder.actual_cost.toFixed(2)} $
            </div>
          )}
          {workOrder.related_request_id && (
            <div style={{ marginTop: "0.5rem" }}>
              <Link to={`/requests/${workOrder.related_request_id}`} className="back-link">
                {t("Voir la demande associée →", "View related request →")}
              </Link>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}
