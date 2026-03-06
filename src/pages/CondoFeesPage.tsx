import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, Heading, Inset, Text, Badge } from "frosted-ui";
import { Button } from "../components/ui/Button";
import { Calendar, ChevronRight, FileDown, CreditCard } from "lucide-react";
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
  const { permissions } = useAuth();
  const [fees, setFees] = useState<CondoFee[]>([]);
  const [unitCharges, setUnitCharges] = useState<UnitCharge[]>([]);
  const [statusFilter, setStatusFilter] = useState<FeeStatus | "all">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const unitIds = [
    ...(permissions?.ownedUnits ?? []),
    ...(permissions?.rentedUnits ?? [])
  ];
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
    <section className="stack">
      <Heading size="6">{t("Frais de condo", "Condo fees")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Cotisations, pénalités et historique de paiement",
          "Fees, penalties and payment history"
        )}
      </Text>

      <div className="fees-summary">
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
        <div className="fees-summary-actions" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link to="/fees/paiement-preautorise">
            <Button size="lg" variant="secondary">
              <CreditCard size={18} aria-hidden />
              {t("Prélèvement préautorisé", "Pre-authorized payment")}
            </Button>
          </Link>
          <Button
            size="lg"
            variant="primary"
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
          </Button>
        </div>
      </div>

      <Card variant="surface" className="filters">
        <select
          className="input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as FeeStatus | "all")}
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {getStatusLabel(s)}
            </option>
          ))}
        </select>
      </Card>

      {loadError && (
        <div className="stack-sm" style={{ marginBottom: "1rem" }}>
          <Text size="2" className="text-warning">{loadError}</Text>
          <Button variant="secondary" size="sm" onClick={loadFees}>
            {t("Réessayer", "Retry")}
          </Button>
        </div>
      )}
      {unitCharges.filter((c) => c.status === "pending").length > 0 && (
        <>
          <Heading size="4" style={{ marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            {t("Factures fournisseurs imputées", "Supplier charges to your unit")}
          </Heading>
          <Text size="2" color="gray" style={{ marginBottom: "1rem" }}>
            {t(
              "Factures de fournisseurs (plombier, réparations) imputées à votre unité par le gestionnaire.",
              "Supplier invoices (plumber, repairs) charged to your unit by the manager."
            )}
          </Text>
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

      <Heading size="4" style={{ marginBottom: "0.5rem" }}>
        {t("Cotisations mensuelles", "Monthly condo fees")}
      </Heading>
      {isLoading ? (
        <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
      ) : (
        <div className="fee-cards-list">
          {fees.map((fee) => (
            <Card key={fee.id} variant="surface" className="fee-card">
              <Inset side="all" p="current">
                <div className="fee-card-header">
                  <div className="fee-card-main">
                    <Heading size="4" className="fee-period">{formatPeriod(fee.period_month, fee.period_year, lang)}</Heading>
                    <span className="fee-due-date">
                      <Calendar size={14} aria-hidden />
                      {t("Échéance", "Due")} {formatDueDate(fee.due_date, lang)}
                    </span>
                  </div>
                  <Badge color={fee.status === "paid" ? "green" : fee.status === "overdue" ? "red" : "amber"} variant="soft" size="2">
                    {getStatusLabel(statuses.find((s) => s.value === fee.status) ?? statuses[0])}
                  </Badge>
                </div>
                {fee.penalty_amount > 0 && (
                  <div className="fee-penalty">
                    <Text size="2" color="gray">
                      {t("Pénalité", "Penalty")}: {formatCurrency(fee.penalty_amount)}
                      {fee.penalty_reason && ` — ${fee.penalty_reason}`}
                      {fee.penalty_tenant_related && (
                        <Badge color="amber" variant="soft" size="1" style={{ marginLeft: "0.5rem" }}>
                          {t("Imputable locataire", "Tenant chargeable")}
                        </Badge>
                      )}
                    </Text>
                  </div>
                )}
                <div className="fee-card-footer">
                  <div className="fee-amount-display">
                    {fee.status === "paid" ? (
                      <span className="fee-amount-paid">{formatCurrency(fee.total_amount)}</span>
                    ) : fee.penalty_amount > 0 && fee.total_amount !== fee.balance ? (
                      <>
                        <span className="fee-amount-original">{formatCurrency(fee.total_amount)}</span>
                        <span className="fee-amount-due">{formatCurrency(fee.balance)}</span>
                      </>
                    ) : (
                      <span className="fee-amount-due">{formatCurrency(fee.balance)}</span>
                    )}
                  </div>
                  <Link to={`/fees/${fee.id}`} className="fee-details-link">
                    {t("Détails", "Details")}
                    <ChevronRight size={16} strokeWidth={2} aria-hidden />
                  </Link>
                </div>
              </Inset>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && fees.length === 0 && (
        <Card variant="surface" className="empty-state">
          <Inset side="all" p="current">
            <Text size="2" color="gray">{t("Aucun frais de condo.", "No condo fees.")}</Text>
            <BackToHome />
          </Inset>
        </Card>
      )}

    </section>
  );
}
