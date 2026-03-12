import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Card, Inset } from "../components/ui/Card";
import { Heading } from "../components/ui/Heading";
import { Text } from "../components/ui/Text";
import { ChevronRight, FileDown, CreditCard, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import {
  listCondoFees,
  getCondoFeeSummary,
  formatPeriod,
  formatCurrency,
  formatDueDate,
  subscribeToCondoFees,
  unsubscribeFromCondoFees
} from "../services/condoFeesService";
import {
  listUnitChargesByUnits,
  subscribeToUnitCharges,
  unsubscribeFromUnitCharges
} from "../services/unitChargesService";
import { BackToHome } from "../components/BackToHome";
import { downloadAccountStatementPDF } from "../reports/accountStatementReport";
import type { CondoFee, FeeStatus, UnitCharge } from "../types/supabase";

const statuses: { value: FeeStatus | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Tous", labelEn: "All" },
  { value: "paid", labelFr: "Payé", labelEn: "Paid" },
  { value: "pending", labelFr: "En attente", labelEn: "Pending" },
  { value: "partial", labelFr: "Partiel", labelEn: "Partial" },
  { value: "overdue", labelFr: "En retard", labelEn: "Overdue" }
];

export function CondoFeesPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [fees, setFees] = useState<CondoFee[]>([]);
  const [unitCharges, setUnitCharges] = useState<UnitCharge[]>([]);
  const [statusFilter, setStatusFilter] = useState<FeeStatus | "all">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const unitIds = useMemo(
    () => [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])],
    [
      permissions?.ownedUnits?.join(",") ?? "",
      permissions?.rentedUnits?.join(",") ?? ""
    ]
  );
  const primaryUnitId = unitIds[0] ?? "unit-001"; // unit-001 matches demo condo fees

  const loadFees = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    Promise.all([
      listCondoFees(primaryUnitId, {
        status: statusFilter === "all" ? undefined : statusFilter
      }),
      listUnitChargesByUnits(unitIds.length ? unitIds : ["unit-001"])
    ])
      .then(([feeData, chargeData]) => {
        setFees(feeData);
        setUnitCharges(chargeData);
        setLoadError(null);
      })
      .catch((err) => {
        setFees([]);
        setUnitCharges([]);
        setLoadError(err?.message ?? t("Erreur lors du chargement", "Load error"));
      })
      .finally(() => setIsLoading(false));
  }, [primaryUnitId, statusFilter, unitIds, t]);

  useEffect(() => {
    loadFees();
  }, [loadFees]);

  useEffect(() => {
    const feeChannel = subscribeToCondoFees(() => {
      void loadFees();
    });
    const chargeChannel = subscribeToUnitCharges(() => {
      void loadFees();
    });
    return () => {
      unsubscribeFromCondoFees(feeChannel);
      unsubscribeFromUnitCharges(chargeChannel);
    };
  }, [loadFees]);

  const summary = getCondoFeeSummary(fees);
  const pendingChargesTotal = unitCharges
    .filter((c) => c.status === "pending")
    .reduce((sum, c) => sum + c.amount, 0);
  const totalBalanceWithCharges = summary.totalBalance + pendingChargesTotal;
  const lang = language === "en" ? "en" : "fr";
  const getStatusLabel = (s: (typeof statuses)[0]) =>
    language === "en" ? s.labelEn : s.labelFr;

  return (
    <section className="stack page-centered">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Finances", "Finances")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Frais de condo", "Condo fees")}</h1>
        <p className="page-header-subtitle">
          {t(
            "Cotisations, pénalités et historique de paiement",
            "Fees, penalties and payment history"
          )}
        </p>
      </header>

      <div className="fees-summary mission-card">
        <div className="fees-summary-hero">
          <span className="fees-summary-hero-label">{t("Solde à payer", "Balance due")}</span>
          <span className="fees-summary-hero-amount">{formatCurrency(totalBalanceWithCharges)}</span>
        </div>
        <div className="fees-summary-stats">
          <div className="fees-summary-stat">
            <span className="fees-summary-stat-label">{t("Total facturé", "Total billed")}</span>
            <span className="fees-summary-stat-value">{formatCurrency(summary.totalBilled)}</span>
          </div>
          <div className="fees-summary-stat">
            <span className="fees-summary-stat-label">{t("Total payé", "Total paid")}</span>
            <span className="fees-summary-stat-value">{formatCurrency(summary.totalPaid)}</span>
          </div>
          <div className="fees-summary-stat">
            <span className="fees-summary-stat-label">{t("Pénalités", "Penalties")}</span>
            <span className={`fees-summary-stat-value ${summary.totalPenalties > 0 ? "fees-summary-stat-penalty" : ""}`}>
              {formatCurrency(summary.totalPenalties)}
            </span>
          </div>
        </div>
        <div className="fees-summary-actions">
          <Link to="/fees/paiement-preautorise" className="fees-action-btn fees-action-btn--secondary">
            <CreditCard size={18} aria-hidden />
            {t("Prélèvement préautorisé", "Pre-authorized payment")}
          </Link>
          <button
            type="button"
            className="fees-action-btn fees-action-btn--primary"
            onClick={() =>
              downloadAccountStatementPDF({
                unitId: primaryUnitId,
                fees,
                summary,
                language: lang
              })
            }
          >
            <FileDown size={18} aria-hidden />
            {t("Exporter en PDF", "Export PDF")}
          </button>
        </div>
      </div>

      <div className="fees-filter">
        <select
          className="fees-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as FeeStatus | "all")}
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {getStatusLabel(s)}
            </option>
          ))}
        </select>
      </div>

      {loadError && (
        <div className="stack-sm" style={{ marginBottom: "1rem" }}>
          <Text size="2" className="text-warning">{loadError}</Text>
          <button type="button" className="retry-btn" onClick={loadFees}>
            {t("Réessayer", "Retry")}
          </button>
        </div>
      )}
      {unitCharges.filter((c) => c.status === "pending").length > 0 && (
        <>
          <p className="section-label-yucca" style={{ marginTop: "1.5rem" }}>
            {t("Imputations", "Charges")}
          </p>
          <h2 className="mission-card-title" style={{ marginBottom: "0.5rem" }}>
            {t("Factures fournisseurs imputées", "Supplier charges to your unit")}
          </h2>
          <p className="mission-card-body" style={{ marginBottom: "1rem" }}>
            {t(
              "Factures de fournisseurs (plombier, réparations) imputées à votre unité par le gestionnaire.",
              "Supplier invoices (plumber, repairs) charged to your unit by the manager."
            )}
          </p>
          <div className="fee-cards-list" style={{ marginBottom: "1.5rem" }}>
            {unitCharges
              .filter((c) => c.status === "pending")
              .map((ch) => (
                <Card key={ch.id} variant="surface" className="fee-card">
                  <Inset side="all" p="current">
                    <div className="fee-card-header">
                      <div className="fee-card-main">
                        <Heading size="4" className="fee-period">{ch.vendor_name}</Heading>
                        {ch.description && (
                          <span className="fee-due-date" style={{ fontSize: "0.875rem" }}>
                            {ch.description}
                          </span>
                        )}
                      </div>
                      <Badge color="amber" variant="soft" size="2">
                        {t("En attente", "Pending")}
                      </Badge>
                    </div>
                    <div className="fee-card-footer">
                      <div className="fee-amount-display">
                        <span className="fee-amount-due">{formatCurrency(ch.amount)}</span>
                      </div>
                      <Link to={`/fees/charges/${ch.id}`} className="fee-details-link">
                        {t("Payer", "Pay")}
                        <ChevronRight size={16} strokeWidth={2} aria-hidden />
                      </Link>
                    </div>
                  </Inset>
                </Card>
              ))}
          </div>
        </>
      )}

      <div className="fees-section">
        <p className="section-label-yucca" style={{ marginTop: "1.5rem" }}>{t("Historique", "History")}</p>
        <h2 className="fees-section-title">{t("Cotisations mensuelles", "Monthly condo fees")}</h2>
        {isLoading ? (
          <div className="fees-loading">
            <div className="fees-loading-spinner" aria-hidden />
            <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
          </div>
        ) : (
        <div className="fee-cards-list">
          {fees.map((fee) => (
            <Link key={fee.id} to={`/fees/${fee.id}`} className="fee-row">
              <div className="fee-row-main">
                <span className="fee-row-period">{formatPeriod(fee.period_month, fee.period_year, lang)}</span>
                <span className="fee-row-due">
                  {t("Échéance", "Due")} {formatDueDate(fee.due_date, lang)}
                </span>
                {fee.penalty_amount > 0 && (
                  <span className="fee-row-penalty">
                    {t("Pénalité", "Penalty")} {formatCurrency(fee.penalty_amount)}
                  </span>
                )}
              </div>
              <div className="fee-row-meta">
                <span className={
                  fee.status === "paid"
                    ? "fee-row-amount fee-row-amount--paid"
                    : "fee-row-amount fee-row-amount--due"
                }>
                  {fee.status === "paid"
                    ? formatCurrency(fee.total_amount)
                    : fee.penalty_amount > 0 && fee.total_amount !== fee.balance
                      ? formatCurrency(fee.balance)
                      : formatCurrency(fee.balance)}
                </span>
                <span className={`fee-row-status fee-row-status--${fee.status === "paid" ? "paid" : fee.status === "overdue" ? "overdue" : "pending"}`}>
                  {getStatusLabel(statuses.find((s) => s.value === fee.status) ?? statuses[0])}
                </span>
                <ChevronRight size={18} strokeWidth={2} className="fee-row-chevron" aria-hidden />
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>

      {!isLoading && fees.length === 0 && (
        <div className="empty-state-card cta-block">
          <p className="cta-block-title">{t("Aucun frais pour le moment", "No fees yet")}</p>
          <p className="cta-block-subtitle">
            {t("Vos cotisations apparaîtront ici lorsqu'elles seront facturées.", "Your fees will appear here when billed.")}
          </p>
          <BackToHome />
        </div>
      )}

    </section>
  );
}
