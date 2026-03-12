import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Circle } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { listRequests } from "../../services/requestsService";
import type { Request } from "../../types/supabase";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardValue, BentoCardBody, BentoCardFooter } from "./BentoGrid";
import { SkeletonCard } from "../ui/Skeleton";

const STATUS_COLORS: Record<string, string> = {
  new: "#3b82f6",
  in_review: "#8b5cf6",
  assigned: "#f59e0b",
  in_progress: "#f97316",
  waiting_info: "#eab308",
  resolved: "#10b981",
  closed: "#6b7280",
  cancelled: "#6b7280",
};

function statusLabel(status: string, t: (fr: string, en: string) => string): string {
  const labels: Record<string, [string, string]> = {
    new: ["Nouvelle", "New"],
    in_review: ["En révision", "In review"],
    assigned: ["Assignée", "Assigned"],
    in_progress: ["En cours", "In progress"],
    waiting_info: ["Info requise", "Awaiting info"],
    resolved: ["Résolue", "Resolved"],
    closed: ["Fermée", "Closed"],
    cancelled: ["Annulée", "Cancelled"],
  };
  const pair = labels[status];
  return pair ? t(pair[0], pair[1]) : status;
}

export function RequestsCard(): JSX.Element {
  const { t } = useLocale();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listRequests()
      .then(setRequests)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard className="bento-accent-requests" />;

  const openStatuses = ["new", "in_review", "assigned", "in_progress", "waiting_info"];
  const open = requests.filter((r) => openStatuses.includes(r.status));
  const latest = open[0];

  return (
    <BentoCard accent="requests" delay={60}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Demandes", "Requests")}</BentoCardTitle>
      </BentoCardHeader>

      <BentoCardBody>
        <BentoCardValue>{open.length}</BentoCardValue>
        <span className="bento-card-label">
          {t("demandes ouvertes", "open requests")}
        </span>

        {latest && (
          <Link to={`/requests/${latest.id}`} className="bento-latest-item bento-latest-link">
            <Circle
              size={8}
              fill={STATUS_COLORS[latest.status] ?? "#6b7280"}
              stroke="none"
              aria-hidden
            />
            <div className="bento-latest-content">
              <span className="bento-latest-title">{latest.subject}</span>
              <span className="bento-latest-meta">
                {statusLabel(latest.status, t)}
              </span>
            </div>
          </Link>
        )}
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/requests" className="bento-link">
          {t("Toutes les demandes", "All requests")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
