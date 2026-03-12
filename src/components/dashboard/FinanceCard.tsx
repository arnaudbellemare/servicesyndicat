import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp, TrendingDown } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";
import { listCondoFees, getCondoFeeSummary, type CondoFeeSummary } from "../../services/condoFeesService";
import type { CondoFee } from "../../types/supabase";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardValue, BentoCardBody, BentoCardFooter } from "./BentoGrid";
import { SkeletonCard } from "../ui/Skeleton";

export function FinanceCard(): JSX.Element {
  const { t, language } = useLocale();
  const { permissions } = useAuth();
  const [summary, setSummary] = useState<CondoFeeSummary | null>(null);
  const [fees, setFees] = useState<CondoFee[]>([]);
  const [loading, setLoading] = useState(true);

  const unitId = permissions?.ownedUnits?.[0];

  useEffect(() => {
    listCondoFees(unitId)
      .then((data) => {
        setFees(data);
        setSummary(getCondoFeeSummary(data));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [unitId]);

  if (loading) return <SkeletonCard className="bento-span-2 bento-accent-finance" />;

  const balance = summary?.totalBalance ?? 0;
  const statusClass = balance > 0 ? "value-warning" : "value-ok";

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(amount);

  // Get last 6 months for mini chart
  const last6 = fees
    .sort((a, b) => {
      const dateA = a.period_year * 100 + a.period_month;
      const dateB = b.period_year * 100 + b.period_month;
      return dateA - dateB;
    })
    .slice(-6);

  const maxAmount = Math.max(...last6.map((f) => f.total_amount), 1);

  return (
    <BentoCard span={2} accent="finance" delay={0}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Finances", "Finances")}</BentoCardTitle>
        {balance > 0 ? (
          <TrendingDown size={14} className="bento-trend-icon trend-warning" />
        ) : (
          <TrendingUp size={14} className="bento-trend-icon trend-ok" />
        )}
      </BentoCardHeader>

      <BentoCardBody>
        <div className="finance-main">
          <div className="finance-balance">
            <span className="bento-card-label">{t("Solde courant", "Current balance")}</span>
            <BentoCardValue className={statusClass}>
              {formatCurrency(balance)}
            </BentoCardValue>
          </div>

          {last6.length > 0 && (
            <div className="finance-chart" aria-hidden>
              {last6.map((fee) => {
                const pct = (fee.total_amount / maxAmount) * 100;
                const isPaid = fee.status === "paid";
                return (
                  <div key={fee.id} className="finance-bar-wrap">
                    <div
                      className={`finance-bar ${isPaid ? "bar-paid" : "bar-pending"}`}
                      style={{ height: `${Math.max(pct, 8)}%` }}
                    />
                    <span className="finance-bar-label">
                      {new Date(fee.period_year, fee.period_month - 1).toLocaleDateString(language === "en" ? "en-CA" : "fr-CA", { month: "narrow" })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="finance-stats">
          <div className="finance-stat-item">
            <span className="finance-stat-label">{t("Facturé", "Billed")}</span>
            <span className="finance-stat-amount">{formatCurrency(summary?.totalBilled ?? 0)}</span>
          </div>
          <div className="finance-stat-item">
            <span className="finance-stat-label">{t("Payé", "Paid")}</span>
            <span className="finance-stat-amount value-ok">{formatCurrency(summary?.totalPaid ?? 0)}</span>
          </div>
          {(summary?.totalPenalties ?? 0) > 0 && (
            <div className="finance-stat-item">
              <span className="finance-stat-label">{t("Pénalités", "Penalties")}</span>
              <span className="finance-stat-amount value-warning">{formatCurrency(summary?.totalPenalties ?? 0)}</span>
            </div>
          )}
        </div>
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/fees" className="bento-link">
          {t("Voir les détails", "View details")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
