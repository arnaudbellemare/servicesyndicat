import { useEffect, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { listCondoFees, getFeeSummary } from "../services/condoFeesService";
import { getMyUnit } from "../services/buildingService";
import type { CondoFee, FeeStatus } from "../types/supabase";

// ─── Labels ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<FeeStatus, { fr: string; en: string; cls: string }> = {
  pending: { fr: "En attente", en: "Pending", cls: "status-submitted" },
  partial: { fr: "Partiel", en: "Partial", cls: "status-progress" },
  paid: { fr: "Payé", en: "Paid", cls: "status-completed" },
  overdue: { fr: "En retard", en: "Overdue", cls: "status-rejected" },
  waived: { fr: "Dispensé", en: "Waived", cls: "status-hold" },
};

const MONTH_NAMES_FR = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const PAYMENT_METHOD_LABELS: Record<NonNullable<CondoFee["payment_method"]>, { fr: string; en: string }> = {
  bank_transfer: { fr: "Virement bancaire", en: "Bank Transfer" },
  cheque: { fr: "Chèque", en: "Cheque" },
  online: { fr: "En ligne", en: "Online" },
  cash: { fr: "Comptant", en: "Cash" },
};

// ─── Formatter helpers ────────────────────────────────────────────────────────

function formatCAD(amount: number): string {
  return new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(amount);
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function CondoFeesPage(): JSX.Element {
  const { user } = useAuth();
  const { t, language } = useLocale();

  const [fees, setFees] = useState<CondoFee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    void getMyUnit(user.id)
      .then(async (unit) => {
        if (!unit) return [];
        return listCondoFees({ unitId: unit.id });
      })
      .then(setFees)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="page-loading"><p>{t("Chargement…", "Loading…")}</p></div>;
  if (error) return <div className="page-error"><p>{error}</p></div>;

  const summary = getFeeSummary(fees);
  const monthNames = language === "fr" ? MONTH_NAMES_FR : MONTH_NAMES_EN;

  return (
    <section className="page-section">
      <h2 className="page-title">{t("Mes charges de copropriété", "My Condo Fees")}</h2>

      {/* Summary cards */}
      <div className="stats-row">
        <div className={`stat-card ${summary.overdueCount > 0 ? "stat-danger" : summary.balance > 0 ? "stat-warning" : "stat-ok"}`}>
          <span className="stat-value">{formatCAD(summary.balance)}</span>
          <span className="stat-label">{t("Solde dû", "Balance due")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatCAD(summary.totalPaid)}</span>
          <span className="stat-label">{t("Total payé", "Total paid")}</span>
        </div>
        {summary.overdueCount > 0 && (
          <div className="stat-card stat-danger">
            <span className="stat-value">{summary.overdueCount}</span>
            <span className="stat-label">{t("En retard", "Overdue")}</span>
          </div>
        )}
      </div>

      {fees.length === 0 ? (
        <div className="empty-state">
          <p>{t("Aucune charge au dossier.", "No fees on record.")}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("Période", "Period")}</th>
                <th>{t("Montant dû", "Amount Due")}</th>
                <th>{t("Montant payé", "Amount Paid")}</th>
                <th>{t("Date paiement", "Payment Date")}</th>
                <th>{t("Mode", "Method")}</th>
                <th>{t("Statut", "Status")}</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => {
                const s = STATUS_CONFIG[fee.status];
                const monthLabel = monthNames[fee.period_month - 1] ?? String(fee.period_month);
                const pm = fee.payment_method ? PAYMENT_METHOD_LABELS[fee.payment_method] : null;
                return (
                  <tr key={fee.id}>
                    <td>{monthLabel} {fee.period_year}</td>
                    <td>{formatCAD(fee.amount_due)}</td>
                    <td>{formatCAD(fee.amount_paid)}</td>
                    <td>
                      {fee.payment_date
                        ? new Date(fee.payment_date).toLocaleDateString()
                        : "–"}
                    </td>
                    <td>{pm ? t(pm.fr, pm.en) : "–"}</td>
                    <td>
                      <span className={`status-badge ${s.cls}`}>{t(s.fr, s.en)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="info-box">
        <p>
          {t(
            "Pour tout paiement ou question concernant vos charges, contactez votre gestionnaire d'immeuble.",
            "For any payment or question about your fees, contact your building manager."
          )}
        </p>
      </div>
    </section>
  );
}
