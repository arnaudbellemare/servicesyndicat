import { useLocale } from "../i18n/LocaleProvider";
import type { GrievanceStatus } from "../types/supabase";

interface GrievanceStatusBadgeProps {
  status: GrievanceStatus;
}

const statusMap: Record<
  GrievanceStatus,
  { labelFr: string; labelEn: string; className: string }
> = {
  submitted: {
    labelFr: "Soumise",
    labelEn: "Submitted",
    className: "status-submitted"
  },
  under_review: {
    labelFr: "En révision",
    labelEn: "Under review",
    className: "status-under-review"
  },
  in_negotiation: {
    labelFr: "En négociation",
    labelEn: "In negotiation",
    className: "status-in-negotiation"
  },
  resolved: {
    labelFr: "Résolue",
    labelEn: "Resolved",
    className: "status-resolved"
  },
  withdrawn: {
    labelFr: "Retirée",
    labelEn: "Withdrawn",
    className: "status-withdrawn"
  },
  escalated: {
    labelFr: "Escaladée",
    labelEn: "Escalated",
    className: "status-escalated"
  }
};

export function GrievanceStatusBadge({ status }: GrievanceStatusBadgeProps): JSX.Element {
  const { language } = useLocale();
  const config = statusMap[status];
  const label = language === "en" ? config.labelEn : config.labelFr;

  return <span className={`grievance-status ${config.className}`}>{label}</span>;
}
