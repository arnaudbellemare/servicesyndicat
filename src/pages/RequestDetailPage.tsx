import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { Text } from "../components/ui/Text";
import { Mail } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { getRequest, subscribeToRequests, unsubscribeFromRequests } from "../services/requestsService";
import { getRequestStatusLabel, getRequestCategoryLabel } from "../services/requestsService";
import { listCondoFees } from "../services/condoFeesService";
import { listTenantsByUnits } from "../services/tenantsService";
import { formatCurrency, formatPeriod } from "../services/condoFeesService";
import { sendTenantChargebackEmail } from "../services/emailService";
import type { Request } from "../types/supabase";
import type { CondoFee } from "../types/supabase";

export function RequestDetailPage(): JSX.Element {
  const { t, language } = useLocale();
  const { requestId } = useParams<{ requestId: string }>();
  const fromParam = new URLSearchParams(useLocation().search).get("from");
  const [request, setRequest] = useState<Request | null>(null);
  const [linkedFees, setLinkedFees] = useState<CondoFee[]>([]);
  const [tenant, setTenant] = useState<{ first_name: string; last_name: string; email: string | null } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const fetchRequest = () => {
    if (requestId) {
      getRequest(requestId).then(setRequest);
    }
  };

  useEffect(() => {
    fetchRequest();
  }, [requestId]);

  useEffect(() => {
    const channel = subscribeToRequests(() => {
      void fetchRequest();
    });
    return () => {
      unsubscribeFromRequests(channel);
    };
  }, [requestId]);

  useEffect(() => {
    if (request?.unit_id) {
      listCondoFees(request.unit_id).then((fees) => {
        const withPenalty = fees.filter(
          (f) => f.penalty_amount > 0 && f.penalty_tenant_related
        );
        setLinkedFees(withPenalty);
      });
      listTenantsByUnits([request.unit_id]).then((tenants) => {
        const t0 = tenants[0];
        setTenant(t0 ? { first_name: t0.first_name, last_name: t0.last_name, email: t0.email } : null);
      });
    } else {
      setLinkedFees([]);
      setTenant(null);
    }
  }, [request?.unit_id]);

  if (!requestId) {
    return (
      <section>
        <p>{t("Identifiant manquant", "Missing identifier")}</p>
      </section>
    );
  }

  if (!request) {
    return <section><p>{t("Chargement...", "Loading...")}</p></section>;
  }

  const lang = language === "en" ? "en" : "fr";
  const statusLabel = getRequestStatusLabel(request.status, lang);
  const categoryLabel = getRequestCategoryLabel(request.category, lang);
  const badgeColor = request.status === "resolved" || request.status === "closed" ? "green" : request.status === "cancelled" ? "red" : "amber";
  const isIncidentOrViolation =
    request.category === "rule_violation" || request.category === "complaint";
  const canEmailTenant = tenant?.email && linkedFees.length > 0 && isIncidentOrViolation;

  const handleEmailTenant = async () => {
    if (!tenant?.email || linkedFees.length === 0) return;
    setIsSending(true);
    try {
      const fee = linkedFees[0];
      const periodLabel = formatPeriod(fee.period_month, fee.period_year, lang);
      await sendTenantChargebackEmail({
        tenantEmail: tenant.email,
        tenantName: `${tenant.first_name} ${tenant.last_name}`,
        incidentSubject: request.subject,
        incidentDescription: request.description,
        penaltyAmount: fee.penalty_amount,
        periodLabel,
        lang
      });
    } finally {
      setIsSending(false);
    }
  };

  const backTo = fromParam === "demandes" ? "/requests" : "/locataire";
  const backLabel = fromParam === "demandes"
    ? t("Retour aux demandes", "Back to requests")
    : t("Retour aux incidents", "Back to incidents");
  const dateOpts = { dateStyle: "long" as const };

  return (
    <section className="detail-page">
      <header className="detail-page-header">
        <p className="section-label-yucca" style={{ marginBottom: "0.5rem" }}>
          {t("Demande", "Request")}
        </p>
        <Link to={backTo} className="detail-back">
          ← {backLabel}
        </Link>
        <h1 className="detail-title">{request.subject}</h1>
        <div className="detail-badges">
          <span className={`detail-badge detail-badge--${badgeColor}`}>{statusLabel}</span>
          <span className="detail-badge detail-badge--muted">{categoryLabel}</span>
        </div>
      </header>

      <div className="detail-layout">
        <main className="detail-main">
          <div className="detail-card">
            <h2 className="detail-card-label">{t("Description", "Description")}</h2>
            <div className="detail-description">
              {request.description}
            </div>
          </div>

          {(request.assigned_to || request.target_resolution_date || request.resolution_summary) && (
            <div className="detail-card">
              <h2 className="detail-card-label">{t("Conditions", "Conditions")}</h2>
              <table className="detail-table">
                <tbody>
                  {request.assigned_to && (
                    <tr>
                      <th scope="row" className="detail-th">{t("Assigné à", "Assigned to")}</th>
                      <td className="detail-td">{request.assigned_to}</td>
                    </tr>
                  )}
                  {request.target_resolution_date && (
                    <tr>
                      <th scope="row" className="detail-th">{t("Date cible", "Target date")}</th>
                      <td className="detail-td">
                        {new Date(request.target_resolution_date).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA", dateOpts)}
                      </td>
                    </tr>
                  )}
                  {request.resolution_summary && (
                    <tr>
                      <th scope="row" className="detail-th">{t("Résolution", "Resolution")}</th>
                      <td className="detail-td detail-td--block">{request.resolution_summary}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>

        <aside className="detail-sidebar">
          {isIncidentOrViolation && linkedFees.length > 0 && (
            <div className="detail-card detail-card--alert">
              <h2 className="detail-card-label detail-card-label--alert">
                {t("Pénalités liées (Frais de condo)", "Related penalty fees (Condo fees)")}
              </h2>
              <p className="detail-hint">
                {t("Ces pénalités ont été ajoutées aux frais de condo et sont imputables au locataire.", "These penalties have been added to condo fees and are chargeable to the tenant.")}
              </p>
              <div className="detail-list">
                {linkedFees.map((fee) => (
                  <Link key={fee.id} to={`/fees/${fee.id}`} className="detail-list-item">
                    <span className="detail-value">{formatPeriod(fee.period_month, fee.period_year, lang)}</span>
                    <span className="detail-value detail-value--bold tabular-nums">{formatCurrency(fee.penalty_amount)}</span>
                  </Link>
                ))}
              </div>
              {canEmailTenant && (
                <button
                  type="button"
                  onClick={handleEmailTenant}
                  disabled={isSending}
                  className="detail-cta-btn"
                >
                  <Mail size={18} aria-hidden />
                  {isSending ? t("Envoi...", "Sending...") : t("Demander remboursement au locataire", "Request chargeback from tenant")}
                </button>
              )}
            </div>
          )}

          {isIncidentOrViolation && linkedFees.length === 0 && tenant?.email && (
            <div className="detail-card">
              <Text size="2" color="gray">
                {t("Aucune pénalité liée à cet incident n'a été enregistrée dans les frais de condo pour le moment.", "No penalty linked to this incident has been recorded in condo fees yet.")}
              </Text>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
