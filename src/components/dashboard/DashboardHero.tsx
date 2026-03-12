import { DollarSign, ClipboardList, Calendar, HelpCircle } from "lucide-react";
import { useState } from "react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";
import { Skeleton } from "../ui/Skeleton";
import { UserGuideModal } from "../UserGuideModal";

interface DashboardStats {
  balance: number | null;
  openRequests: number | null;
  nextMeeting: string | null;
  loading: boolean;
}

function getTimeGreeting(language: "fr" | "en"): string {
  const hour = new Date().getHours();
  if (language === "fr") {
    if (hour < 12) return "Bon matin";
    if (hour < 18) return "Bonne après-midi";
    return "Bonsoir";
  }
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardHero({ balance, openRequests, nextMeeting, loading }: DashboardStats): JSX.Element {
  const { language, t } = useLocale();
  const { user } = useAuth();
  const greeting = getTimeGreeting(language as "fr" | "en");
  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ??
    user?.email?.split("@")[0] ??
    "";
  const [guideOpen, setGuideOpen] = useState(false);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(amount);

  return (
    <section className="dashboard-hero" aria-label={t("Tableau de bord", "Dashboard")}>
      <div className="dashboard-hero-header">
        <div className="dashboard-hero-text">
          <h1 className="dashboard-hero-greeting">
            {greeting}{displayName ? `, ${displayName}` : ""}
          </h1>
          <p className="dashboard-hero-sub">
            {t(
              "Votre espace copropriété en un coup d'œil",
              "Your condo at a glance"
            )}
          </p>
        </div>
        <button
          type="button"
          className="guide-btn"
          onClick={() => setGuideOpen(true)}
          aria-label={t("Guide d'utilisation", "User guide")}
        >
          <HelpCircle size={16} aria-hidden />
          {t("Guide d'utilisation", "User guide")}
        </button>
      </div>

      <div className="dashboard-stats-row">
        <div className="dashboard-stat">
          <span className="dashboard-stat-icon stat-icon-finance" aria-hidden>
            <DollarSign size={14} />
          </span>
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              {t("Solde", "Balance")}
            </span>
            {loading ? (
              <Skeleton width="4rem" height="1.125rem" />
            ) : (
              <span className={`dashboard-stat-value ${(balance ?? 0) > 0 ? "stat-warning" : "stat-ok"}`}>
                {balance !== null ? formatCurrency(balance) : "—"}
              </span>
            )}
          </div>
        </div>

        <div className="dashboard-stat-divider" aria-hidden />

        <div className="dashboard-stat">
          <span className="dashboard-stat-icon stat-icon-requests" aria-hidden>
            <ClipboardList size={14} />
          </span>
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              {t("Demandes ouvertes", "Open requests")}
            </span>
            {loading ? (
              <Skeleton width="2rem" height="1.125rem" />
            ) : (
              <span className="dashboard-stat-value">
                {openRequests ?? 0}
              </span>
            )}
          </div>
        </div>

        <div className="dashboard-stat-divider" aria-hidden />

        <div className="dashboard-stat">
          <span className="dashboard-stat-icon stat-icon-meetings" aria-hidden>
            <Calendar size={14} />
          </span>
          <div className="dashboard-stat-content">
            <span className="dashboard-stat-label">
              {t("Prochaine réunion", "Next meeting")}
            </span>
            {loading ? (
              <Skeleton width="5rem" height="1.125rem" />
            ) : (
              <span className="dashboard-stat-value">
                {nextMeeting ?? t("Aucune", "None")}
              </span>
            )}
          </div>
        </div>
      </div>
      <UserGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </section>
  );
}
