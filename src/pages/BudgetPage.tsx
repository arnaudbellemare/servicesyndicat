import { useEffect, useState } from "react";
import { Card, Inset } from "../components/ui/Card";
import { Heading } from "../components/ui/Heading";
import { Text } from "../components/ui/Text";
import { TrendingUp, ArrowLeft } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { getBudgetSummary, listBudgetUpdates, subscribeToBudget, unsubscribeFromBudget } from "../services/budgetService";
import { getUnit } from "../services/unitsService";
import { BackToHome } from "../components/BackToHome";

export function BudgetPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof getBudgetSummary>>>(null);
  const [updates, setUpdates] = useState<Awaited<ReturnType<typeof listBudgetUpdates>>>([]);

  const unitIds = [...(permissions?.ownedUnits ?? []), ...(permissions?.rentedUnits ?? [])];
  const primaryUnitId = unitIds[0] ?? "unit-001";

  const [buildingId, setBuildingId] = useState<string | null>(null);

  const fetchBudget = (bid: string) => {
    getBudgetSummary(bid).then(setSummary);
    listBudgetUpdates(bid).then(setUpdates);
  };

  useEffect(() => {
    getUnit(primaryUnitId).then((u) => {
      if (u) {
        setBuildingId(u.building_id);
        fetchBudget(u.building_id);
      }
    });
  }, [primaryUnitId]);

  useEffect(() => {
    const channel = subscribeToBudget(() => {
      if (buildingId) void fetchBudget(buildingId);
    });
    return () => {
      unsubscribeFromBudget(channel);
    };
  }, [buildingId]);

  const lang = language === "en" ? "en" : "fr";
  const formatCurrency = (n: number) =>
    new Intl.NumberFormat(lang === "en" ? "en-CA" : "fr-CA", { style: "currency", currency: "CAD" }).format(n);

  const progressPercent = summary && summary.total_budgeted > 0
    ? Math.min(100, (summary.total_actual / summary.total_budgeted) * 100)
    : 0;

  return (
    <section className="stack budget-page">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Finances", "Finances")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Budget et finances", "Budget and finances")}</h1>
        <p className="page-header-subtitle">
          {t(
            "Résumé budgétaire et mises à jour mensuelles issues des réunions du CA.",
            "Budget summary and monthly updates from board meetings."
          )}
        </p>
      </header>

      {summary && (
        <Card variant="surface" className="budget-summary-card">
          <Inset side="all" p="current">
            <div className="budget-year-header">
              <TrendingUp size={20} strokeWidth={2} className="budget-icon" aria-hidden />
              <Heading size="4">{t("Exercice", "Fiscal year")} {summary.fiscal_year}</Heading>
            </div>
            <div className="budget-figures">
              <div className="budget-figure">
                <Text size="1" color="gray">{t("Budget total", "Total budget")}</Text>
                <Text size="3" weight="bold">{formatCurrency(summary.total_budgeted)}</Text>
              </div>
              <div className="budget-figure">
                <Text size="1" color="gray">{t("Réalisé (YTD)", "Actual (YTD)")}</Text>
                <Text size="3" weight="bold">{formatCurrency(summary.total_actual)}</Text>
              </div>
            </div>
            <div className="budget-progress">
              <div className="budget-progress-bar" style={{ width: `${progressPercent}%` }} />
            </div>
            <Text size="1" color="gray" className="budget-updated">
              {t("Dernière mise à jour:", "Last updated:")}{" "}
              {new Date(summary.last_updated).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}
            </Text>
          </Inset>
        </Card>
      )}

      <p className="budget-updates-section-label">
        {t("Mises à jour mensuelles", "Monthly updates")}
      </p>
      {updates.length === 0 ? (
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">{t("Aucune mise à jour récente.", "No recent updates.")}</Text>
            <BackToHome />
          </Inset>
        </Card>
      ) : (
        <div className="budget-updates-list">
          {updates.map((u) => (
            <article key={u.id} className="budget-update-card">
              <div className="budget-update-header">
                <span className="budget-update-month">
                  {new Date(u.year, u.month - 1).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA", { month: "long", year: "numeric" })}
                </span>
                <span className="budget-update-date">
                  {t("CA du", "Board")} {new Date(u.meeting_date).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
              <p className="budget-update-summary">
                {lang === "en" ? u.summary_en : u.summary_fr}
              </p>
              <ul className="budget-highlights">
                {(lang === "en" ? u.highlights_en : u.highlights_fr).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
