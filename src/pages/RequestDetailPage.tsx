import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { Heading, Text, Badge, Button } from "frosted-ui";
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

  return (
    <section className="stack request-detail-page">
      <Link to={backTo} className="request-title-link request-detail-back">
        ← {backLabel}
      </Link>

      <Heading size="6" className="request-detail-title">
        {request.subject}
      </Heading>

      <section className="request-detail-section" aria-labelledby="incident-status-heading">
        <div className="request-detail-meta">
          <Badge color={badgeColor} variant="soft" size="2">
            {statusLabel}
          </Badge>
          <Text size="2" color="gray">
            {categoryLabel}
          </Text>
        </div>
      </section>

      <section className="request-detail-section" aria-labelledby="incident-description-heading">
        <Heading id="incident-description-heading" size="3" className="request-section-heading">
          {t("Description", "Description")}
        </Heading>
        <Text size="2" className="request-description">
          {request.description}
        </Text>
      </section>

      {(request.assigned_to || request.target_resolution_date || request.resolution_summary) && (
        <section className="request-detail-section" aria-labelledby="incident-details-heading">
          <Heading id="incident-details-heading" size="3" className="request-section-heading">
            {t("Détails", "Details")}
          </Heading>
          <div className="request-detail-grid">
            {request.assigned_to && (
              <div className="request-detail-row">
                <span className="request-detail-label">{t("Assigné à", "Assigned to")}</span>
                <Text size="2">{request.assigned_to}</Text>
              </div>
            )}
            {request.target_resolution_date && (
              <div className="request-detail-row">
                <span className="request-detail-label">{t("Date cible", "Target date")}</span>
                <Text size="2">
                  {new Date(request.target_resolution_date).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}
                </Text>
              </div>
            )}
            {request.resolution_summary && (
              <div className="request-detail-row request-detail-row--full">
                <span className="request-detail-label">{t("Résolution", "Resolution")}</span>
                <Text size="2">{request.resolution_summary}</Text>
              </div>
            )}
          </div>
        </section>
      )}

      {isIncidentOrViolation && linkedFees.length > 0 && (
        <section className="request-detail-section" aria-labelledby="penalty-fees-heading">
          <Heading id="penalty-fees-heading" size="3" className="request-section-heading">
            {t("Pénalités liées (Frais de condo)", "Related penalty fees (Condo fees)")}
          </Heading>
          <p className="request-detail-hint">
            {t(
              "Ces pénalités ont été ajoutées aux frais de condo et sont imputables au locataire.",
              "These penalties have been added to condo fees and are chargeable to the tenant."
            )}
          </p>
          <div className="request-penalty-list">
            {linkedFees.map((fee) => (
              <Link
                key={fee.id}
                to={`/fees/${fee.id}`}
                className="request-penalty-item"
              >
                <span className="request-penalty-period">
                  {formatPeriod(fee.period_month, fee.period_year, lang)}
                </span>
                <span className="request-penalty-amount text-warning">
                  {formatCurrency(fee.penalty_amount)}
                </span>
              </Link>
            ))}
          </div>
          {canEmailTenant && (
            <Button
              variant="soft"
              color="blue"
              onClick={handleEmailTenant}
              disabled={isSending}
              style={{ marginTop: "0.75rem" }}
            >
              <Mail size={16} aria-hidden />
              {isSending
                ? t("Envoi...", "Sending...")
                : t("Envoyer une demande de remboursement au locataire", "Send chargeback request to tenant")}
            </Button>
          )}
        </section>
      )}

      {isIncidentOrViolation && linkedFees.length === 0 && tenant?.email && (
        <section className="request-detail-section">
          <Text size="2" color="gray">
            {t(
              "Aucune pénalité liée à cet incident n'a été enregistrée dans les frais de condo pour le moment.",
              "No penalty linked to this incident has been recorded in condo fees yet."
            )}
          </Text>
        </section>
      )}
    </section>
  );
}
