import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Bell, DollarSign, AlertTriangle, Wrench,
  FileText, Calendar, Megaphone, CheckCircle2, ClipboardList,
  CreditCard, Receipt
} from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";
import {
  getUnreadNotifications,
  subscribeToNotifications,
  type CrossPortalNotification,
} from "../../services/crossPortalNotificationsService";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardBody, BentoCardFooter } from "./BentoGrid";
import { SkeletonCard } from "../ui/Skeleton";

function getNotifIcon(type: string): { icon: JSX.Element; colorClass: string } {
  switch (type) {
    case "condo_fee_generated": return { icon: <DollarSign size={13} />, colorClass: "notif-dot-blue" };
    case "penalty_added": return { icon: <AlertTriangle size={13} />, colorClass: "notif-dot-red" };
    case "payment_received": return { icon: <CreditCard size={13} />, colorClass: "notif-dot-green" };
    case "payment_confirmed": return { icon: <CheckCircle2 size={13} />, colorClass: "notif-dot-green" };
    case "chargeback_added": return { icon: <Receipt size={13} />, colorClass: "notif-dot-red" };
    case "request_created": case "request_updated": return { icon: <ClipboardList size={13} />, colorClass: "notif-dot-blue" };
    case "request_assigned": return { icon: <Wrench size={13} />, colorClass: "notif-dot-amber" };
    case "request_completed": return { icon: <CheckCircle2 size={13} />, colorClass: "notif-dot-green" };
    case "work_order_created": return { icon: <Wrench size={13} />, colorClass: "notif-dot-blue" };
    case "work_order_completed": return { icon: <CheckCircle2 size={13} />, colorClass: "notif-dot-green" };
    case "document_required": return { icon: <FileText size={13} />, colorClass: "notif-dot-amber" };
    case "document_shared": case "document_uploaded": return { icon: <FileText size={13} />, colorClass: "notif-dot-blue" };
    case "meeting_scheduled": return { icon: <Calendar size={13} />, colorClass: "notif-dot-blue" };
    case "meeting_reminder": return { icon: <Calendar size={13} />, colorClass: "notif-dot-amber" };
    case "announcement_posted": return { icon: <Megaphone size={13} />, colorClass: "notif-dot-blue" };
    default: return { icon: <Bell size={13} />, colorClass: "notif-dot-gray" };
  }
}

function relativeTime(dateStr: string, t: (fr: string, en: string) => string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return t("À l'instant", "Just now");
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}${t("j", "d")}`;
}

export function NotificationsCard(): JSX.Element {
  const { t } = useLocale();
  const { user, permissions } = useAuth();
  const [notifications, setNotifications] = useState<CrossPortalNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const buildingId = permissions?.managedBuildings?.[0] ?? undefined;

  useEffect(() => {
    if (!user?.id) return;
    getUnreadNotifications(user.id, buildingId)
      .then(setNotifications)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.id, buildingId]);

  useEffect(() => {
    if (!user?.id) return;
    return subscribeToNotifications(user.id, buildingId, (n) => {
      setNotifications((prev) => {
        if (prev.some((x) => x.id === n.id)) return prev;
        return [n, ...prev];
      });
    });
  }, [user?.id, buildingId]);

  if (loading) return <SkeletonCard className="bento-accent-alerts" />;

  const recent = notifications.slice(0, 3);

  return (
    <BentoCard accent="alerts" delay={120}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Notifications", "Notifications")}</BentoCardTitle>
        {notifications.length > 0 && (
          <span className="bento-badge">{notifications.length}</span>
        )}
      </BentoCardHeader>

      <BentoCardBody>
        {recent.length === 0 ? (
          <p className="bento-empty-text">
            {t("Aucune notification récente", "No recent notifications")}
          </p>
        ) : (
          <ul className="bento-notif-list">
            {recent.map((n) => {
              const meta = getNotifIcon(n.type);
              const href = n.actionUrl || "/notifications";
              return (
                <li key={n.id} className={n.priority === "urgent" || n.priority === "high" ? "bento-notif-urgent" : ""}>
                  <Link to={href} className="bento-notif-item bento-notif-link">
                    <span className={`bento-notif-dot ${meta.colorClass}`} aria-hidden>
                      {meta.icon}
                    </span>
                    <div className="bento-notif-content">
                      <span className="bento-notif-title">{n.title}</span>
                      <span className="bento-notif-time">{relativeTime(n.createdAt, t)}</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/notifications" className="bento-link">
          {t("Voir tout", "View all")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
