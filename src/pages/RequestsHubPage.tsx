import type { ChangeEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Text } from "../components/ui/Text";
import { Field } from "../components/ui/Field";
import { Button } from "../components/ui/Button";
import { PolarisSelect } from "../components/PolarisSelect";
import { Wrench, Building2, CreditCard, FileText, ShieldCheck, Key, Check, Inbox, CheckCircle2, AlertCircle, X, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { listRequests, createRequest, subscribeToRequests, unsubscribeFromRequests } from "../services/requestsService";
import { getRequestStatusLabel, getRequestCategoryLabel } from "../services/requestsService";
import { createManagerNotification } from "../services/crossPortalNotificationsService";
import { resolveSubmitterIds } from "../services/submitterResolverService";
import { getUnit } from "../services/unitsService";
import {
  PAID_SERVICES,
  getPaidService,
  formatAmount,
  type PaidServiceType
} from "../services/paidServicesService";
import type { Request } from "../types/supabase";
import type { RequestCategory } from "../types/supabase";
import { TIMEOUTS, type RequestTab } from "../lib/constants";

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
  const navigate = useNavigate();
  const { user, permissions } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [activeTab, setActiveTab] = useState<RequestTab>("list");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-dismiss success banner after 6 seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), TIMEOUTS.SUCCESS_DISMISS);
    return () => clearTimeout(timer);
  }, [success]);

  // Auto-dismiss error banner after 8 seconds
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), TIMEOUTS.ERROR_DISMISS);
    return () => clearTimeout(timer);
  }, [error]);

  // Paid service form – multi-select with optional quantity for FOB
  const [selectedServices, setSelectedServices] = useState<Set<PaidServiceType>>(new Set());
  const [addServiceDropdown, setAddServiceDropdown] = useState("");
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
      const isIncidentReport = (request: (typeof all)[0]) =>
        request.category === "rule_violation" ||
        (request.category === "complaint" && !request.submitted_by_co_owner_id && !request.submitted_by_tenant_id);
      setRequests(forUnits.filter((request) => !isIncidentReport(request)));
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
    setAddServiceDropdown("");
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

  const paidServicesTotal = useMemo(() => {
    let total = 0;
    selectedServices.forEach((serviceType) => {
      const service = getPaidService(serviceType);
      if (service) {
        total += serviceType === "fob_access" ? service.amount * fobQuantity : service.amount;
      }
    });
    return total;
  }, [selectedServices, fobQuantity]);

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

      const submitter = user?.id
        ? await resolveSubmitterIds(
            user.id,
            primaryUnitId,
            permissions?.ownedUnits ?? [],
            permissions?.rentedUnits ?? []
          )
        : { coOwnerId: null as string | null, tenantId: null as string | null };

      const req = await createRequest({
        building_id: buildingId,
        unit_id: primaryUnitId,
        submitted_by_co_owner_id: submitter.coOwnerId,
        submitted_by_tenant_id: submitter.tenantId,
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

      const submitter = user?.id
        ? await resolveSubmitterIds(
            user.id,
            primaryUnitId,
            permissions?.ownedUnits ?? [],
            permissions?.rentedUnits ?? []
          )
        : { coOwnerId: null as string | null, tenantId: null as string | null };

      const req = await createRequest({
        building_id: buildingId,
        unit_id: primaryUnitId,
        submitted_by_co_owner_id: submitter.coOwnerId,
        submitted_by_tenant_id: submitter.tenantId,
        category: "maintenance",
        priority: "medium",
        subject,
        description: unitWorkDescription.trim() || subject
      });

      await createManagerNotification({
        type: "unit_work_requested",
        targetBuildingId: buildingId,
        targetUnitId: primaryUnitId,
        title: lang === "fr" ? `Demande: ${subject}` : `Request: ${subject}`,
        message:
          lang === "fr"
            ? "Demande de travaux dans l'unité soumise pour examen du conseil."
            : "Unit work request submitted for board review.",
        data: { requestId: req.id, subject, unitId: primaryUnitId, category: unitWorkCategory },
        actionUrl: `/requests/${req.id}`,
        priority: "high"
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
      const submitter = user?.id
        ? await resolveSubmitterIds(
            user.id,
            null,
            permissions?.ownedUnits ?? [],
            permissions?.rentedUnits ?? []
          )
        : { coOwnerId: null as string | null, tenantId: null as string | null };

      const req = await createRequest({
        building_id: buildingId,
        unit_id: null,
        submitted_by_co_owner_id: submitter.coOwnerId,
        submitted_by_tenant_id: submitter.tenantId,
        category: commonAreaCategory,
        priority: "medium",
        subject: commonAreaSubject.trim(),
        description: commonAreaDescription.trim() || commonAreaSubject.trim()
      });

      await createManagerNotification({
        type: "common_area_requested",
        targetBuildingId: buildingId,
        targetUnitId: null,
        title: lang === "fr" ? `Demande: ${commonAreaSubject.trim()}` : `Request: ${commonAreaSubject.trim()}`,
        message:
          lang === "fr"
            ? "Demande concernant les parties communes soumise au gestionnaire."
            : "Common area request submitted to the manager.",
        data: { requestId: req.id, subject: commonAreaSubject.trim(), category: commonAreaCategory },
        actionUrl: `/requests/${req.id}`,
        priority: "normal"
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

  const navItems = [
    { value: "list" as const, icon: Inbox, label: t("Mes demandes", "My requests") },
    { value: "paid" as const, icon: CreditCard, label: t("Services payants", "Paid services") },
    { value: "unit-work" as const, icon: Wrench, label: t("Travaux unité", "Unit work") },
    { value: "common" as const, icon: Building2, label: t("Parties communes", "Common areas") },
  ];

  return (
    <section className="stack demandes-page">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Services", "Services")}</p>
        <Button variant="ghost" onClick={() => navigate("/")} icon={<ArrowLeft size={16} />}>
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header demandes-header">
        <h1 className="page-header-title">{t("Demandes et services", "Requests & services")}</h1>
        <p className="page-header-subtitle">{t("Mes demandes, services payants, travaux ou parties communes.", "My requests, paid services, unit work or common areas.")}</p>
      </header>

      {success && (
        <div className="feedback-banner feedback-banner-success">
          <CheckCircle2 size={18} />
          <Text size="2">{success}</Text>
          <button type="button" className="feedback-banner-dismiss" onClick={() => setSuccess(null)} aria-label={t("Fermer", "Close")}><X size={16} /></button>
        </div>
      )}
      {error && (
        <div className="feedback-banner feedback-banner-error">
          <AlertCircle size={18} />
          <Text size="2">{error}</Text>
          <button type="button" className="feedback-banner-dismiss" onClick={() => setError(null)} aria-label={t("Fermer", "Close")}><X size={16} /></button>
        </div>
      )}

      <div className="demandes-layout">
        <nav className="demandes-nav" aria-label={t("Navigation demandes", "Requests navigation")}>
          {navItems.map(({ value, icon: Icon, label }) => (
            <button
              key={value}
              type="button"
              className={`demandes-nav-item ${activeTab === value ? "active" : ""}`}
              onClick={() => { setActiveTab(value); setSuccess(null); setError(null); }}
            >
              <Icon size={20} aria-hidden />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <main className="demandes-main">
          {activeTab === "list" && (
            <div className="demandes-content">
              {requests.length === 0 ? (
                <div className="demandes-empty">
                  <div className="demandes-empty-icon"><Inbox size={48} /></div>
                  <h2 className="section-label" style={{ marginTop: 0, marginBottom: "0.5rem" }}>{t("Aucune demande", "No requests")}</h2>
                  <Text size="2" color="gray">{t("Choisissez une option à gauche pour en créer une.", "Choose an option on the left to create one.")}</Text>
                </div>
              ) : (
                <div className="demandes-table-wrap">
                  <table className="demandes-table">
                    <thead>
                      <tr>
                        <th>{t("Sujet", "Subject")}</th>
                        <th>{t("Catégorie", "Category")}</th>
                        <th>{t("Statut", "Status")}</th>
                        <th className="demandes-table-actions">{t("Action", "Action")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req) => (
                        <tr key={req.id}>
                          <td>
                            <Link to={`/requests/${req.id}?from=demandes`} className="demandes-link">{req.subject}</Link>
                          </td>
                          <td><Text size="1" color="gray">{getRequestCategoryLabel(req.category, lang)}</Text></td>
                          <td>
                            <Badge color={statusToBadgeColor(req.status)} variant="soft" size="2">{getRequestStatusLabel(req.status, lang)}</Badge>
                          </td>
                          <td className="demandes-table-actions">
                            <Link to={`/requests/${req.id}`} className="demandes-link">{t("Voir", "View")}</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "paid" && (
            <div className="demandes-content demandes-content-wide">
              <div className="demandes-content-head">
                <h2 className="demandes-content-title">{t("Services payants", "Paid services")}</h2>
                <Text size="2" color="gray">{t("Ajoutez des services à votre demande, puis soumettez.", "Add services to your request, then submit.")}</Text>
              </div>

              <div className="paid-services-layout">
                {/* Left column: service selector + service cards */}
                <div className="paid-services-left">
                  <PolarisSelect
                    id="paid-add-service"
                    label={t("Ajouter un service", "Add a service")}
                    value={addServiceDropdown}
                    onChange={(value) => {
                      if (value) {
                        setSelectedServices((prev) => {
                          const next = new Set(prev);
                          next.add(value as PaidServiceType);
                          return next;
                        });
                        setAddServiceDropdown("");
                      }
                    }}
                    placeholder={t("Choisir un service...", "Choose a service...")}
                    options={PAID_SERVICES.map((s) => ({
                      value: s.type,
                      label: lang === "fr" ? `${s.labelFr} — ${formatAmount(s.amount, lang)}` : `${s.labelEn} — ${formatAmount(s.amount, lang)}`
                    }))}
                  />

                  <h3 className="demandes-section-label">{t("Services disponibles", "Available services")}</h3>
                  <div className="demandes-service-grid">
                    {PAID_SERVICES.map((svc) => (
                      <div
                        key={svc.type}
                        className={`demandes-service-card ${selectedServices.has(svc.type) ? "is-selected" : ""}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => togglePaidService(svc.type)}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); togglePaidService(svc.type); } }}
                      >
                        {selectedServices.has(svc.type) && <span className="demandes-service-card-badge"><Check size={16} /></span>}
                        <span className="demandes-service-card-icon">{SERVICE_ICONS[svc.type]}</span>
                        <span className="demandes-service-card-title">{lang === "fr" ? svc.labelFr : svc.labelEn}</span>
                        <span className="demandes-service-card-desc">{lang === "fr" ? svc.descriptionFr : svc.descriptionEn}</span>
                        <span className="demandes-service-card-price">{formatAmount(svc.amount, lang)}</span>
                        <details className="demandes-service-card-procedure" onClick={(e) => e.stopPropagation()}>
                          <summary>{t("Procédure", "Procedure")}</summary>
                          {renderProcedure(lang === "fr" ? svc.procedureFr : svc.procedureEn)}
                        </details>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right column: cart + options + submit */}
                <aside className="paid-services-right">
                  {selectedServices.size > 0 ? (
                    <>
                      <div className="demandes-cart">
                        <h3 className="demandes-cart-title">{t("Votre demande", "Your request")}</h3>
                        <div className="demandes-table-wrap">
                          <table className="demandes-table">
                            <thead>
                              <tr>
                                <th>{t("Service", "Service")}</th>
                                <th className="demandes-table-numeric">{t("Montant", "Amount")}</th>
                                <th className="demandes-table-actions">{t("Action", "Action")}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Array.from(selectedServices).map((type) => {
                                const svc = getPaidService(type);
                                if (!svc) return null;
                                const qty = type === "fob_access" ? fobQuantity : 1;
                                return (
                                  <tr key={type}>
                                    <td>{lang === "fr" ? svc.labelFr : svc.labelEn}{qty > 1 ? ` × ${qty}` : ""}</td>
                                    <td className="demandes-table-numeric">{formatAmount(svc.amount * qty, lang)}</td>
                                    <td className="demandes-table-actions">
                                      <button type="button" className="demandes-btn-text" onClick={() => togglePaidService(type)}>{t("Retirer", "Remove")}</button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <div className="demandes-cart-total">
                          <span>{t("Total", "Total")}</span>
                          <span>{formatAmount(paidServicesTotal, lang)}</span>
                        </div>
                      </div>

                      <div className="demandes-form-footer">
                        {selectedServices.has("fob_access") && (
                          <PolarisSelect
                            label={t("Nombre de FOB", "Number of FOBs")}
                            value={String(fobQuantity)}
                            onChange={(v) => setFobQuantity(Number(v))}
                            options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: String(n), label: String(n) }))}
                          />
                        )}
                        <Field.Root>
                          <Field.Label>{t("Notes (optionnel)", "Notes (optional)")}</Field.Label>
                          <textarea
                            className="input"
                            rows={3}
                            value={paidServiceNotes}
                            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setPaidServiceNotes(e.target.value)}
                            placeholder={lang === "fr" ? "Ex: notaire, type d'attestation..." : "E.g. notary, attestation type..."}
                          />
                        </Field.Root>
                        <Button variant="primary" onClick={handlePaidServiceSubmit} disabled={submitting}>
                          {submitting ? t("Envoi...", "Submitting...") : t("Soumettre la demande", "Submit request")}
                        </Button>
                      </div>
                    </>
                  ) : (
                    <div className="demandes-cart-empty">
                      <p>{t("Sélectionnez un service pour commencer.", "Select a service to get started.")}</p>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          )}

          {activeTab === "unit-work" && (
            <div className="demandes-content demandes-content-form">
              <div className="demandes-content-head">
                <h2 className="demandes-content-title">{t("Travaux dans votre unité", "Work in your unit")}</h2>
                <Text size="2" color="gray">{t("Demande de travaux pour examen du conseil.", "Work request for board review.")}</Text>
              </div>
              <PolarisSelect
                id="unit-work-type"
                label={t("Type de travaux", "Work type")}
                value={unitWorkCategory}
                onChange={setUnitWorkCategory}
                placeholder={t("Sélectionnez un type...", "Select a type...")}
                required
                options={UNIT_WORK_CATEGORIES.map((c) => ({ value: c.value, label: lang === "fr" ? c.labelFr : c.labelEn }))}
              />
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Sujet", "Subject")} <span className="polaris-required" aria-hidden> *</span></label>
                <input type="text" className="polaris-form-input" value={unitWorkSubject} onChange={(e) => setUnitWorkSubject(e.target.value)} placeholder={lang === "fr" ? "Ex: Fuite sous l'évier" : "E.g. Leak under sink"} />
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Description", "Description")} <span className="optional">({t("optionnel", "optional")})</span></label>
                <textarea className="polaris-form-input" rows={4} value={unitWorkDescription} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setUnitWorkDescription(e.target.value)} placeholder={lang === "fr" ? "Décrivez le problème..." : "Describe the issue..."} />
              </div>
              <div className="polaris-form-actions">
                <Button variant="primary" onClick={handleUnitWorkSubmit} disabled={submitting || !unitWorkCategory || !unitWorkSubject.trim()}>
                  {submitting ? t("Envoi...", "Submitting...") : t("Soumettre pour examen du conseil", "Submit for board review")}
                </Button>
              </div>
            </div>
          )}

          {activeTab === "common" && (
            <div className="demandes-content demandes-content-form">
              <div className="demandes-content-head">
                <h2 className="demandes-content-title">{t("Parties communes", "Common areas")}</h2>
                <Text size="2" color="gray">{t("Signalez un problème ou posez une question.", "Report an issue or ask a question.")}</Text>
              </div>
              <PolarisSelect
                id="common-area-category"
                label={t("Catégorie", "Category")}
                value={commonAreaCategory}
                onChange={(v) => setCommonAreaCategory(v as RequestCategory)}
                options={COMMON_AREA_CATEGORIES.map((c) => ({ value: c.value, label: lang === "fr" ? c.labelFr : c.labelEn }))}
              />
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Sujet", "Subject")} <span className="polaris-required" aria-hidden> *</span></label>
                <input type="text" className="polaris-form-input" value={commonAreaSubject} onChange={(e) => setCommonAreaSubject(e.target.value)} placeholder={lang === "fr" ? "Ex: Lumière au sous-sol" : "E.g. Basement light"} />
              </div>
              <div className="polaris-form-group">
                <label className="polaris-form-label">{t("Description", "Description")} <span className="optional">({t("optionnel", "optional")})</span></label>
                <textarea className="polaris-form-input" rows={4} value={commonAreaDescription} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setCommonAreaDescription(e.target.value)} placeholder={lang === "fr" ? "Décrivez..." : "Describe..."} />
              </div>
              <div className="polaris-form-actions">
                <Button variant="primary" onClick={handleCommonAreaSubmit} disabled={submitting || !commonAreaSubject.trim()}>
                  {submitting ? t("Envoi...", "Submitting...") : t("Soumettre", "Submit")}
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </section>
  );
}
