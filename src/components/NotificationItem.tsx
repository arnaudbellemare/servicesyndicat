import { TIME } from "../lib/constants";
import {
  Bell,
  DollarSign,
  AlertTriangle,
  Wrench,
  FileText,
  Calendar,
  Megaphone,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Receipt
} from "lucide-react";
import type { CrossPortalNotification } from "../services/crossPortalNotificationsService";

export function getNotificationMeta(type: string): { icon: JSX.Element; colorClass: string } {
  switch (type) {
    case "condo_fee_generated":
      return { icon: <DollarSign size={16} />, colorClass: "notif-icon-blue" };
    case "penalty_added":
      return { icon: <AlertTriangle size={16} />, colorClass: "notif-icon-red" };
    case "payment_received":
      return { icon: <CreditCard size={16} />, colorClass: "notif-icon-green" };
    case "payment_confirmed":
      return { icon: <CheckCircle2 size={16} />, colorClass: "notif-icon-green" };
    case "chargeback_added":
      return { icon: <Receipt size={16} />, colorClass: "notif-icon-red" };
    case "request_created":
      return { icon: <ClipboardList size={16} />, colorClass: "notif-icon-blue" };
    case "request_assigned":
      return { icon: <Wrench size={16} />, colorClass: "notif-icon-amber" };
    case "request_updated":
      return { icon: <ClipboardList size={16} />, colorClass: "notif-icon-amber" };
    case "request_completed":
      return { icon: <CheckCircle2 size={16} />, colorClass: "notif-icon-green" };
    case "tenant_issue_added":
      return { icon: <AlertTriangle size={16} />, colorClass: "notif-icon-red" };
    case "work_order_created":
      return { icon: <Wrench size={16} />, colorClass: "notif-icon-blue" };
    case "work_order_completed":
      return { icon: <CheckCircle2 size={16} />, colorClass: "notif-icon-green" };
    case "document_required":
      return { icon: <FileText size={16} />, colorClass: "notif-icon-amber" };
    case "document_shared":
      return { icon: <FileText size={16} />, colorClass: "notif-icon-blue" };
    case "document_uploaded":
      return { icon: <FileText size={16} />, colorClass: "notif-icon-blue" };
    case "meeting_scheduled":
      return { icon: <Calendar size={16} />, colorClass: "notif-icon-blue" };
    case "meeting_reminder":
      return { icon: <Calendar size={16} />, colorClass: "notif-icon-amber" };
    case "meeting_minutes_posted":
      return { icon: <Calendar size={16} />, colorClass: "notif-icon-green" };
    case "announcement_posted":
      return { icon: <Megaphone size={16} />, colorClass: "notif-icon-blue" };
    default:
      return { icon: <Bell size={16} />, colorClass: "notif-icon-gray" };
  }
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString("fr-CA", { dateStyle: "short" });
}

function groupDate(iso: string, labels: { today: string; yesterday: string; thisWeek: string; older: string }): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const dayMs = TIME.MS_PER_DAY;

  if (diff < dayMs && d.getDate() === now.getDate()) return labels.today;
  if (diff < 2 * dayMs) return labels.yesterday;
  if (diff < 7 * dayMs) return labels.thisWeek;
  return labels.older;
}

interface NotificationItemProps {
  notification: CrossPortalNotification;
  onClick: (n: CrossPortalNotification) => void;
}

export function NotificationItem({ notification, onClick }: NotificationItemProps): JSX.Element {
  const meta = getNotificationMeta(notification.type);
  const isUrgent = notification.priority === "urgent" || notification.priority === "high";

  return (
    <button
      type="button"
      className={`nc-item${isUrgent ? " nc-item-urgent" : ""}`}
      onClick={() => onClick(notification)}
    >
      <span className={`nc-item-icon ${meta.colorClass}`} aria-hidden>
        {meta.icon}
      </span>
      <div className="nc-item-body">
        <strong className="nc-item-title">{notification.title}</strong>
        {notification.message && (
          <span className="nc-item-message">{notification.message}</span>
        )}
        <span className="nc-item-time">{relativeTime(notification.createdAt)}</span>
      </div>
    </button>
  );
}

export { groupDate, relativeTime };
