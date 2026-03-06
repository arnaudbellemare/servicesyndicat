import type { ChangeEvent } from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  Inset,
  Heading,
  Text,
  Badge,
  Tabs,
  Field
} from "frosted-ui";
import { Button } from "../components/ui/Button";
import { Wrench, Building2, CreditCard, FileText, ShieldCheck, Key, Check, Inbox, CheckCircle2, AlertCircle } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { listRequests, createRequest, subscribeToRequests, unsubscribeFromRequests } from "../services/requestsService";
import { getRequestStatusLabel, getRequestCategoryLabel } from "../services/requestsService";
import { createManagerNotification } from "../services/crossPortalNotificationsService";
import { getUnit } from "../services/unitsService";
import {
  PAID_SERVICES,
  getPaidService,
  formatAmount,
  type PaidServiceType
} from "../services/paidServicesService";
import type { Request } from "../types/supabase";
import type { RequestCategory } from "../types/supabase";

function statusToBadgeColor(status: Request["status"]): "blue" | "amber" | "green" | "red" | "gray" {
  switch (status) {
    case "new":
    case "assigned":
      return "blue";
    case "in_review":
    case "in_progress":
    case "waiting_info":
      return "amber";
    case "resolved":
    case "closed":
      return "green";
    case "cancelled":
      return "red";
    default:
      return "gray";
  }
}

// Unit work categories (for board review - maps to work_order_category)
const UNIT_WORK_CATEGORIES: { value: string; labelFr: string; labelEn: string }[] = [
  { value: "hvac", labelFr: "Chauffage / Climatisation (HVAC)", labelEn: "HVAC" },
  { value: "plumbing", labelFr: "Plomberie", labelEn: "Plumbing" },
  { value: "electrical", labelFr: "Électricité", labelEn: "Electrical" },
  { value: "structural", labelFr: "Structure", labelEn: "Structural" },
  { value: "cosmetic", labelFr: "Cosmétique", labelEn: "Cosmetic" },
  { value: "other", labelFr: "Autre", labelEn: "Other" }
];

// Common area request categories
const COMMON_AREA_CATEGORIES: { value: RequestCategory; labelFr: string; labelEn: string }[] = [
  { value: "maintenance", labelFr: "Problème / Réparation parties communes", labelEn: "Common area problem / repair" },
  { value: "question", labelFr: "Question gestion parties communes", labelEn: "Common area management question" },
  { value: "administrative", labelFr: "Demande administrative", labelEn: "Administrative request" },
  { value: "other", labelFr: "Autre", labelEn: "Other" }
];

const SERVICE_ICONS: Record<PaidServiceType, JSX.Element> = {
  notary_documents: <FileText size={20} />,
  attestation: <ShieldCheck size={20} />,
  fob_access: <Key size={20} />,
};

function renderProcedure(text: string): JSX.Element {
  const steps = text.split("\n").filter(Boolean).map(s => s.replace(/^\d+\.\s*/, ""));
  return (
    <ol className="paid-service-steps">
      {steps.map((step, i) => (
        <li key={i}>{step}</li>
      ))}
    </ol>
  );
}

export function RequestsHubPage(): JSX.Element {
  const { t, language } = useLocale();
  const { user, permissions } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [activeTab, setActiveTab] = useState<string>("list");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Paid service form – multi-select with optional quantity for FOB
  const [selectedServices, setSelectedServices] = useState<Set<PaidServiceType>>(new Set());
  const [fobQuantity, setFobQuantity] = useState(1);
  const [paidServiceNotes, setPaidServiceNotes] = useState("");

  // Unit work form
  const [unitWorkCategory, setUnitWorkCategory] = useState("");
  const [unitWorkSubject, setUnitWorkSubject] = useState("");
  const [unitWorkDescription, setUnitWorkDescription] = useState("");

  // Common area form
  const [commonAreaCategory, setCommonAreaCategory] = useState<RequestCategory>("maintenance");
  const [commonAreaSubject, setCommonAreaSubject] = useState("");
  const [commonAreaDescription, setCommonAreaDescription] = useState("");

  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const primaryUnitId = unitIds[0] ?? "unit-001";
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const lang = language === "en" ? "en" : "fr";

  const fetchRequests = () => {
    listRequests({}).then((all) => {
      // Mes demandes = requests initiated by co-owner or tenant (maintenance, admin, etc.) – exclude incidents
      const forUnits = all.filter((r) => r.unit_id && unitIds.includes(r.unit_id));
      const incidents = (r: (typeof all)[0]) =>
        r.category === "rule_violation" ||
        (r.category === "complaint" && !r.submitted_by_co_owner_id && !r.submitted_by_tenant_id);
      setRequests(forUnits.filter((r) => !incidents(r)));
    });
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

  useEffect(() => {
    if (primaryUnitId) {
      getUnit(primaryUnitId).then((u) => (u ? setBuildingId(u.building_id) : setBuildingId(null)));
    }
  }, [primaryUnitId]);

  const resetForms = () => {
    setSelectedServices(new Set());
    setFobQuantity(1);
    setPaidServiceNotes("");
    setUnitWorkCategory("");
    setUnitWorkSubject("");
    setUnitWorkDescription("");
    setCommonAreaCategory("maintenance");
    setCommonAreaSubject("");
    setCommonAreaDescription("");
    setError(null);
  };

  const paidServicesTotal = (() => {
    let total = 0;
    selectedServices.forEach((type) => {
      const svc = getPaidService(type);
      if (svc) {
        total += type === "fob_access" ? svc.amount * fobQuantity : svc.amount;
      }
    });
    return total;
  })();

  const togglePaidService = (type: PaidServiceType) => {
    setSelectedServices((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  const handlePaidServiceSubmit = async () => {
    if (selectedServices.size === 0 || !buildingId || !primaryUnitId) return;

    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const items: { type: PaidServiceType; label: string; amount: number; qty?: number }[] = [];
      selectedServices.forEach((type) => {
        const svc = getPaidService(type);
        if (svc) {
          const qty = type === "fob_access" ? fobQuantity : 1;
          items.push({
            type,
            label: lang === "fr" ? svc.labelFr : svc.labelEn,
            amount: svc.amount * qty,
            qty: type === "fob_access" ? qty : undefined
          });
        }
      });
      const subject =
        items.length === 1
          ? items[0].label + (items[0].qty && items[0].qty > 1 ? ` (×${items[0].qty})` : "")
          : lang === "fr"
            ? "Demande de services payants multiples"
            : "Multiple paid services request";
      const lines = items.map(
        (i) =>
          `- ${i.label}${i.qty && i.qty > 1 ? ` × ${i.qty}` : ""}: ${formatAmount(i.amount, lang)}`
      );
      const description = [
        lang === "fr"
          ? `Demande de services payants:\n${lines.join("\n")}`
          : `Paid services request:\n${lines.join("\n")}`,
        paidServiceNotes ? `\nNotes: ${paidServiceNotes}` : "",
        selectedServices.has("fob_access")
          ? `\n${lang === "fr" ? "Les FOB seront déposés dans l'Expedibox du hall. Vous recevrez un code pour les retirer." : "FOBs will be placed in the lobby Expedibox. You will receive a code to pick them up."}`
          : "",
        `\n${lang === "fr" ? "Montant total" : "Total"}: ${formatAmount(paidServicesTotal, lang)}. ${lang === "fr" ? "Un courriel Square sera envoyé pour le paiement." : "A Square invoice will be sent by email."}`
      ].join("");

      const req = await createRequest({
        building_id: buildingId,
        unit_id: primaryUnitId,
        submitted_by_co_owner_id: user?.id ?? null,
        category: "administrative",
        priority: "medium",
        subject,
        description
      });

      await createManagerNotification({
        type: "paid_service_requested",
        targetBuildingId: buildingId,
        targetUnitId: primaryUnitId,
        title: lang === "fr" ? `Demande: ${subject}` : `Request: ${subject}`,
        message:
          lang === "fr"
            ? `${subject} – Montant: ${formatAmount(paidServicesTotal, lang)}. Square facture sera envoyée.${selectedServices.has("fob_access") ? " FOB → Expedibox." : ""}`
            : `${subject} – Amount: ${formatAmount(paidServicesTotal, lang)}. Square invoice will be sent.${selectedServices.has("fob_access") ? " FOB → Expedibox." : ""}`,
        data: {
          requestId: req.id,
          serviceTypes: Array.from(selectedServices),
          fobQuantity: selectedServices.has("fob_access") ? fobQuantity : null,
          amount: paidServicesTotal,
          unitId: primaryUnitId
        },
        actionUrl: `/requests/${req.id}`,
        priority: "high"
      });

      setSuccess(
        lang === "fr"
          ? "Demande envoyée. Vous recevrez une facture Square par courriel. Le gestionnaire a été notifié."
          : "Request submitted. You will receive a Square invoice by email. The manager has been notified."
      );
      setRequests((prev) => [req, ...prev]);
      resetForms();
      setActiveTab("list");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Erreur", "Error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnitWorkSubmit = async () => {
    if (!unitWorkCategory || !unitWorkSubject.trim() || !buildingId || !primaryUnitId) return;

    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const cat = UNIT_WORK_CATEGORIES.find((c) => c.value === unitWorkCategory);
      const subject = `${cat ? (lang === "fr" ? cat.labelFr : cat.labelEn) : unitWorkCategory} – ${unitWorkSubject}`;

      const req = await createRequest({
        building_id: buildingId,
        unit_id: primaryUnitId,
        submitted_by_co_owner_id: user?.id ?? null,
        category: "maintenance",
        priority: "medium",
        subject,
        description: unitWorkDescription.trim() || subject
      });

      setSuccess(
        lang === "fr"
          ? "Demande envoyée pour examen du conseil."
          : "Request submitted for board review."
      );
      setRequests((prev) => [req, ...prev]);
      resetForms();
      setActiveTab("list");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Erreur", "Error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommonAreaSubmit = async () => {
    if (!commonAreaSubject.trim() || !buildingId) return;

    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const req = await createRequest({
        building_id: buildingId,
        unit_id: null,
        submitted_by_co_owner_id: user?.id ?? null,
        category: commonAreaCategory,
        priority: "medium",
        subject: commonAreaSubject.trim(),
        description: commonAreaDescription.trim() || commonAreaSubject.trim()
      });

      setSuccess(
        lang === "fr"
          ? "Demande envoyée. Le gestionnaire en prendra connaissance."
          : "Request submitted. The manager will review it."
      );
      setRequests((prev) => [req, ...prev]);
      resetForms();
      setActiveTab("list");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Erreur", "Error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="stack requests-hub">
      <Heading size="6">{t("Demandes et services", "Requests & services")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Soumettez des demandes de services payants, travaux dans votre unité ou parties communes.",
          "Submit paid service requests, unit work requests, or common area requests."
        )}
      </Text>

      {success && (
        <div className="feedback-banner feedback-banner-success">
          <CheckCircle2 size={18} />
          <Text size="2">{success}</Text>
        </div>
      )}
      {error && (
        <div className="feedback-banner feedback-banner-error">
          <AlertCircle size={18} />
          <Text size="2">{error}</Text>
        </div>
      )}

      <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
        <Tabs.List size="2" color="green" highContrast style={{ marginBottom: "1rem" }}>
          <Tabs.Trigger value="list">{t("Mes demandes", "My requests")}</Tabs.Trigger>
          <Tabs.Trigger value="paid">{t("Services payants", "Paid services")}</Tabs.Trigger>
          <Tabs.Trigger value="unit-work">{t("Travaux unité", "Unit work")}</Tabs.Trigger>
          <Tabs.Trigger value="common">{t("Parties communes", "Common areas")}</Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="list">
          {requests.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Inbox size={40} />
              </div>
              <Heading size="3" style={{ marginTop: "1rem" }}>
                {t("Aucune demande pour le moment", "No requests yet")}
              </Heading>
              <Text size="2" color="gray" style={{ marginTop: "0.5rem", maxWidth: "320px", margin: "0.5rem auto 0" }}>
                {t(
                  "Soumettez une demande via les onglets ci-dessus pour commencer.",
                  "Submit a request using the tabs above to get started."
                )}
              </Text>
            </div>
          ) : (
            <div className="polaris-table-wrap">
              <table className="polaris-table">
                <thead>
                  <tr>
                    <th>{t("Sujet", "Subject")}</th>
                    <th>{t("Catégorie", "Category")}</th>
                    <th>{t("Statut", "Status")}</th>
                    <th className="polaris-table-actions">{t("Action", "Action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id}>
                      <td>
                        <Link to={`/requests/${req.id}?from=demandes`} className="request-title-link">
                          {req.subject}
                        </Link>
                      </td>
                      <td>
                        <Text size="1" color="gray">
                          {getRequestCategoryLabel(req.category, lang)}
                        </Text>
                      </td>
                      <td>
                        <Badge color={statusToBadgeColor(req.status)} variant="soft" size="2">
                          {getRequestStatusLabel(req.status, lang)}
                        </Badge>
                      </td>
                      <td className="polaris-table-actions">
                        <Link to={`/requests/${req.id}`} className="request-view-link">
                          {t("Voir", "View")}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Tabs.Content>

        <Tabs.Content value="paid">
          <Card variant="surface" className="card-frosted">
            <Inset side="all" p="current">
              <Heading size="4">
                <CreditCard size={20} style={{ verticalAlign: "middle", marginRight: "0.5rem" }} />
                {t("Services payants", "Paid services")}
              </Heading>
              <Text size="2" color="gray" style={{ marginTop: "0.5rem", marginBottom: "1.25rem" }}>
                {t(
                  "Cliquez sur un service pour l'ajouter à votre demande. Cliquez à nouveau pour le retirer.",
                  "Click a service to add it to your request. Click again to remove it."
                )}
              </Text>

              {selectedServices.size > 0 && (
                <div className="paid-service-demand-list" style={{ marginBottom: "1.5rem" }}>
                  <p className="paid-service-section-label">
                    {t("Votre demande", "Your request")}
                  </p>
                  <div className="polaris-table-wrap">
                  <table className="polaris-table">
                    <thead>
                      <tr>
                        <th>{t("Service", "Service")}</th>
                        <th className="polaris-table-numeric">{t("Montant", "Amount")}</th>
                        <th className="polaris-table-actions">{t("Action", "Action")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from(selectedServices).map((type) => {
                        const svc = getPaidService(type);
                        if (!svc) return null;
                        const qty = type === "fob_access" ? fobQuantity : 1;
                        const lineTotal = svc.amount * qty;
                        return (
                          <tr key={type}>
                            <td>
                              {lang === "fr" ? svc.labelFr : svc.labelEn}
                              {qty > 1 ? ` × ${qty}` : ""}
                            </td>
                            <td className="polaris-table-numeric">{formatAmount(lineTotal, lang)}</td>
                            <td className="polaris-table-actions">
                              <button
                                type="button"
                                className="remove-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  togglePaidService(type);
                                }}
                                aria-label={t("Retirer", "Remove")}
                              >
                                {t("Retirer", "Remove")}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                  <div className="paid-service-total" style={{ marginTop: "1rem" }}>
                    <span>{t("Total", "Total")}</span>
                    <span className="total-amount">{formatAmount(paidServicesTotal, lang)}</span>
                  </div>
                </div>
              )}

              <p className="paid-service-section-label">
                {t("Services disponibles", "Available services")}
              </p>
              <div className="paid-services-list">
                {PAID_SERVICES.map((svc) => (
                  <Card
                    key={svc.type}
                    variant="surface"
                    className={`paid-service-card ${selectedServices.has(svc.type) ? "selected" : ""}`}
                    style={{ cursor: "pointer", position: "relative" }}
                    onClick={() => togglePaidService(svc.type)}
                  >
                    {selectedServices.has(svc.type) && (
                      <div className="paid-service-check">
                        <Check size={14} />
                      </div>
                    )}
                    <Inset side="all" p="current">
                      <div className="paid-service-header">
                        <div className="paid-service-icon">{SERVICE_ICONS[svc.type]}</div>
                        <div className="paid-service-header-text">
                          <Heading size="3">{lang === "fr" ? svc.labelFr : svc.labelEn}</Heading>
                          <span className="paid-service-amount">
                          {formatAmount(svc.amount, lang)}
                          {svc.type === "fob_access" && selectedServices.has(svc.type) && fobQuantity > 1
                            ? ` × ${fobQuantity}`
                            : ""}
                        </span>
                        </div>
                      </div>
                      <Text size="2" color="gray">
                        {lang === "fr" ? svc.descriptionFr : svc.descriptionEn}
                      </Text>
                      {svc.type === "fob_access" && (
                        <Text size="2" color="gray" style={{ marginTop: "0.5rem" }}>
                          {lang === "fr"
                            ? "Les FOB seront déposés dans l'Expedibox du hall. Code de retrait envoyé par courriel."
                            : "FOBs will be placed in the lobby Expedibox. Pickup code sent by email."}
                        </Text>
                      )}
                      <details className="paid-service-procedure" onClick={(e) => e.stopPropagation()}>
                        <summary>{t("Procédure", "Procedure")}</summary>
                        {renderProcedure(lang === "fr" ? svc.procedureFr : svc.procedureEn)}
                      </details>
                    </Inset>
                  </Card>
                ))}
              </div>

              {selectedServices.size > 0 && (
                <div className="paid-service-form" style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)" }}>
                  {selectedServices.has("fob_access") && (
                    <Field.Root style={{ marginBottom: "1rem" }}>
                      <Field.Label>
                        {t("Nombre de FOB", "Number of FOBs")}
                      </Field.Label>
                      <select
                        className="input"
                        value={fobQuantity}
                        onChange={(e) => setFobQuantity(Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </Field.Root>
                  )}

                  <Field.Root>
                    <Field.Label>
                      {t("Notes ou précisions (optionnel)", "Notes or details (optional)")}
                    </Field.Label>
                    <textarea
                      className="input"
                      rows={3}
                      value={paidServiceNotes}
                      onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setPaidServiceNotes(e.target.value)}
                      placeholder={
                        lang === "fr"
                          ? "Ex: Coordonnées du notaire, type d'attestation..."
                          : "E.g. Notary contact, type of attestation..."
                      }
                    />
                  </Field.Root>
                  <Button
                    variant="primary"
                    onClick={handlePaidServiceSubmit}
                    disabled={submitting}
                    style={{ marginTop: "1rem" }}
                  >
                    {submitting
                      ? t("Envoi...", "Submitting...")
                      : t("Soumettre la demande", "Submit request")}
                  </Button>
                </div>
              )}
            </Inset>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="unit-work">
          <div className="polaris-card">
            <div className="polaris-card-section">
              <div className="polaris-card-header">
                <div className="polaris-card-icon" aria-hidden>
                  <Wrench size={20} />
                </div>
                <div>
                  <h2 className="polaris-card-title">{t("Travaux dans votre unité", "Work in your unit")}</h2>
                  <p className="polaris-card-desc">
                    {t(
                      "Demande de travaux techniques pour examen du conseil. Plomberie, HVAC, électricité, etc.",
                      "Technical work request for board review. Plumbing, HVAC, electrical, etc."
                    )}
                  </p>
                </div>
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Type de travaux", "Work type")} *</label>
                <select
                  className="polaris-form-input"
                  value={unitWorkCategory}
                  onChange={(e) => setUnitWorkCategory(e.target.value)}
                >
                  <option value="">{t("Sélectionnez...", "Select...")}</option>
                  {UNIT_WORK_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {lang === "fr" ? c.labelFr : c.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Sujet", "Subject")} *</label>
                <input
                  type="text"
                  className="polaris-form-input"
                  value={unitWorkSubject}
                  onChange={(e) => setUnitWorkSubject(e.target.value)}
                  placeholder={lang === "fr" ? "Ex: Fuite sous l'évier" : "E.g. Leak under sink"}
                />
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">
                  {t("Description détaillée", "Detailed description")}{" "}
                  <span className="optional">({t("optionnel", "optional")})</span>
                </label>
                <textarea
                  className="polaris-form-input"
                  rows={4}
                  value={unitWorkDescription}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setUnitWorkDescription(e.target.value)}
                  placeholder={
                    lang === "fr"
                      ? "Décrivez le problème ou les travaux souhaités..."
                      : "Describe the issue or work needed..."
                  }
                />
              </div>
              <div className="polaris-form-actions">
                <Button
                  variant="primary"
                  onClick={handleUnitWorkSubmit}
                  disabled={submitting || !unitWorkCategory || !unitWorkSubject.trim()}
                >
                  {submitting
                    ? t("Envoi...", "Submitting...")
                    : t("Soumettre pour examen du conseil", "Submit for board review")}
                </Button>
              </div>
            </div>
          </div>
        </Tabs.Content>

        <Tabs.Content value="common">
          <div className="polaris-card">
            <div className="polaris-card-section">
              <div className="polaris-card-header">
                <div className="polaris-card-icon" aria-hidden>
                  <Building2 size={20} />
                </div>
                <div>
                  <h2 className="polaris-card-title">{t("Parties communes", "Common areas")}</h2>
                  <p className="polaris-card-desc">
                    {t(
                      "Signalez un problème dans les parties communes ou adressez une question de gestion.",
                      "Report a problem in common areas or ask a management question."
                    )}
                  </p>
                </div>
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Catégorie", "Category")}</label>
                <select
                  className="polaris-form-input"
                  value={commonAreaCategory}
                  onChange={(e) => setCommonAreaCategory(e.target.value as RequestCategory)}
                >
                  {COMMON_AREA_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {lang === "fr" ? c.labelFr : c.labelEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Sujet", "Subject")} *</label>
                <input
                  type="text"
                  className="polaris-form-input"
                  value={commonAreaSubject}
                  onChange={(e) => setCommonAreaSubject(e.target.value)}
                  placeholder={
                    lang === "fr"
                      ? "Ex: Lumière défectueuse au sous-sol"
                      : "E.g. Broken light in basement"
                  }
                />
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">
                  {t("Description", "Description")}{" "}
                  <span className="optional">({t("optionnel", "optional")})</span>
                </label>
                <textarea
                  className="polaris-form-input"
                  rows={4}
                  value={commonAreaDescription}
                  onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setCommonAreaDescription(e.target.value)}
                  placeholder={
                    lang === "fr"
                      ? "Décrivez le problème ou votre question..."
                      : "Describe the problem or your question..."
                  }
                />
              </div>
              <div className="polaris-form-actions">
                <Button
                  variant="primary"
                  onClick={handleCommonAreaSubmit}
                  disabled={submitting || !commonAreaSubject.trim()}
                >
                  {submitting ? t("Envoi...", "Submitting...") : t("Soumettre", "Submit")}
                </Button>
              </div>
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </section>
  );
}
