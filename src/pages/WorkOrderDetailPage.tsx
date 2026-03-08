import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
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

function formatCost(value: number, lang: string): string {
  return new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value) + " $";
}

export function WorkOrderDetailPage(): JSX.Element {
  const { t, language } = useLocale();
  const { workOrderId } = useParams<{ workOrderId: string }>();
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const lang = language === "fr" ? "fr" : "en";

  const fetchWorkOrder = () => {
    if (workOrderId) getWorkOrder(workOrderId).then(setWorkOrder);
  };

  useEffect(() => {
    fetchWorkOrder();
  }, [workOrderId]);

  useEffect(() => {
    const channel = subscribeToWorkOrders(() => void fetchWorkOrder());
    return () => unsubscribeFromWorkOrders(channel);
  }, [workOrderId]);

  if (!workOrderId) {
    return <section className="work-order-detail"><p>{t("Identifiant manquant", "Missing identifier")}</p></section>;
  }

  if (!workOrder) {
    return <section className="work-order-detail"><p className="work-order-detail-muted">{t("Chargement...", "Loading...")}</p></section>;
  }

  const statusLabel = statusLabels[workOrder.status]?.[lang] ?? workOrder.status;
  const statusVariant =
    workOrder.status === "completed" ? "green" :
    workOrder.status === "cancelled" ? "red" :
    workOrder.status === "in_progress" || workOrder.status === "scheduled" ? "amber" : "muted";
  const dateOpts = { dateStyle: "long" as const };

  return (
    <section className="detail-page">
      <header className="detail-page-header">
        <p className="section-label-yucca" style={{ marginBottom: "0.5rem" }}>
          {t("Bon de travail", "Work order")}
        </p>
        <Link to="/work-orders" className="detail-back">
          ← {t("Retour aux bons de travail", "Back to work orders")}
        </Link>
        <h1 className="detail-title">{workOrder.title}</h1>
        <div className="detail-badges">
          <span className={`detail-badge detail-badge--${statusVariant}`}>{statusLabel}</span>
        </div>
      </header>

      <div className="detail-layout">
        <main className="detail-main">
          <div className="detail-card">
            <h2 className="detail-card-label">{t("Description", "Description")}</h2>
            <div className="detail-description">
              {workOrder.description}
            </div>
          </div>

          <div className="detail-card">
            <h2 className="detail-card-label">{t("Conditions", "Conditions")}</h2>
            <table className="detail-table">
              <tbody>
                {workOrder.scheduled_date && (
                  <tr>
                    <th scope="row" className="detail-th">{t("Date prévue", "Scheduled date")}</th>
                    <td className="detail-td">
                      {new Date(workOrder.scheduled_date).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", dateOpts)}
                    </td>
                  </tr>
                )}
                {workOrder.completed_date && (
                  <tr>
                    <th scope="row" className="detail-th">{t("Date de complétion", "Completed")}</th>
                    <td className="detail-td">
                      {new Date(workOrder.completed_date).toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", dateOpts)}
                    </td>
                  </tr>
                )}
                {workOrder.estimated_cost != null && (
                  <tr>
                    <th scope="row" className="detail-th">{t("Coût estimé", "Estimated cost")}</th>
                    <td className="detail-td tabular-nums">{formatCost(workOrder.estimated_cost, lang)}</td>
                  </tr>
                )}
                {workOrder.actual_cost != null && (
                  <tr>
                    <th scope="row" className="detail-th">{t("Coût réel", "Actual cost")}</th>
                    <td className="detail-td tabular-nums">{formatCost(workOrder.actual_cost, lang)}</td>
                  </tr>
                )}
              </tbody>
              </table>
          </div>
        </main>

        <aside className="detail-sidebar">
          {workOrder.related_request_id && (
            <div className="detail-card">
              <Link
                to={`/requests/${workOrder.related_request_id}`}
                className="detail-cta-btn"
                style={{ textDecoration: "none" }}
              >
                {t("Voir la demande associée", "View related request")}
                <ArrowLeft size={18} style={{ transform: "rotate(180deg)" }} aria-hidden />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
