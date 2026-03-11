import { Link } from "react-router-dom";
import { Plus, DollarSign, FileText, Users, Wrench, HelpCircle } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";

interface QuickAction {
  key: string;
  labelFr: string;
  labelEn: string;
  to: string;
  icon: JSX.Element;
  accent?: string;
}

const coOwnerActions: QuickAction[] = [
  {
    key: "new-request",
    labelFr: "Nouvelle demande",
    labelEn: "New request",
    to: "/requests",
    icon: <Plus size={15} />,
    accent: "primary",
  },
  {
    key: "fees",
    labelFr: "Frais de condo",
    labelEn: "Condo fees",
    to: "/fees",
    icon: <DollarSign size={15} />,
  },
  {
    key: "documents",
    labelFr: "Documents",
    labelEn: "Documents",
    to: "/documents",
    icon: <FileText size={15} />,
  },
  {
    key: "tenant",
    labelFr: "Mon locataire",
    labelEn: "My tenant",
    to: "/locataire",
    icon: <Users size={15} />,
  },
  {
    key: "work-orders",
    labelFr: "Bons de travail",
    labelEn: "Work orders",
    to: "/work-orders",
    icon: <Wrench size={15} />,
  },
  {
    key: "faq",
    labelFr: "FAQ",
    labelEn: "FAQ",
    to: "/faq",
    icon: <HelpCircle size={15} />,
  },
];

export function QuickActions(): JSX.Element {
  const { t } = useLocale();
  const { hasAnyRole } = useAuth();
  const isCoOwner = hasAnyRole(["co_owner", "tenant"]);

  if (!isCoOwner) return <></>;

  return (
    <nav className="quick-actions" aria-label={t("Actions rapides", "Quick actions")}>
      {coOwnerActions.map((action) => (
        <Link
          key={action.key}
          to={action.to}
          className={`quick-action-pill ${action.accent === "primary" ? "quick-action-primary" : ""}`}
        >
          <span className="quick-action-icon" aria-hidden>
            {action.icon}
          </span>
          {t(action.labelFr, action.labelEn)}
        </Link>
      ))}
    </nav>
  );
}
