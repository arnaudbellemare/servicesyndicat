import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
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
import { IconButton } from "./ui/IconButton";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getUnreadNotifications,
  markNotificationAsRead,
  subscribeToNotifications,
  type CrossPortalNotification
} from "../services/crossPortalNotificationsService";

/**
 * Returns a Lucide icon + color class for each notification type.
 */
function getNotificationMeta(type: string): { icon: JSX.Element; colorClass: string } {
  switch (type) {
    // Condo fees & payments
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

    // Requests & work orders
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

    // Documents
    case "document_required":
      return { icon: <FileText size={16} />, colorClass: "notif-icon-amber" };
    case "document_shared":
      return { icon: <FileText size={16} />, colorClass: "notif-icon-blue" };
    case "document_uploaded":
      return { icon: <FileText size={16} />, colorClass: "notif-icon-blue" };

    // Meetings
    case "meeting_scheduled":
      return { icon: <Calendar size={16} />, colorClass: "notif-icon-blue" };
    case "meeting_reminder":
      return { icon: <Calendar size={16} />, colorClass: "notif-icon-amber" };
    case "meeting_minutes_posted":
      return { icon: <Calendar size={16} />, colorClass: "notif-icon-green" };

    // Announcements
    case "announcement_posted":
      return { icon: <Megaphone size={16} />, colorClass: "notif-icon-blue" };

    default:
      return { icon: <Bell size={16} />, colorClass: "notif-icon-gray" };
  }
}

function priorityBadge(priority: CrossPortalNotification["priority"]): string | null {
  if (priority === "urgent") return "urgent";
  if (priority === "high") return "high";
  return null;
}

export function NotificationBell(): JSX.Element {
  const { user, permissions } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<CrossPortalNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const buildingId = permissions?.managedBuildings?.[0] ?? undefined;

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    getUnreadNotifications(user.id, buildingId)
      .then(setNotifications)
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [user?.id, buildingId]);

  useEffect(() => {
    if (!user?.id) return;
    const unsub = subscribeToNotifications(user.id, buildingId, (n) => {
      setNotifications((prev) => {
        if (prev.some((x) => x.id === n.id)) return prev;
        return [n, ...prev];
      });
    });
    return unsub;
  }, [user?.id, buildingId]);

  const handleNotificationClick = async (n: CrossPortalNotification) => {
    await markNotificationAsRead(n.id);
    setNotifications((prev) => prev.filter((x) => x.id !== n.id));
    setOpen(false);
    if (n.actionUrl && n.actionUrl.startsWith("/")) {
      navigate(n.actionUrl);
    } else if (n.actionUrl) {
      window.location.href = n.actionUrl;
    }
  };

  const unreadCount = notifications.length;

  const dropdownStyle = (() => {
    if (!open || !bellRef.current) return {};
    const rect = bellRef.current.getBoundingClientRect();
    return {
      position: "fixed" as const,
      top: rect.bottom + 8,
      right: Math.max(16, window.innerWidth - rect.right),
    };
  })();

  return (
    <div className="notification-bell-wrap">
      <div ref={bellRef} style={{ position: "relative" }}>
        <IconButton
          variant="soft"
          color="gray"
          size="2"
          aria-label={t("Notifications", "Notifications")}
          onClick={() => setOpen(!open)}
          className="notification-bell"
          data-count={unreadCount > 0 ? Math.min(unreadCount, 99) : undefined}
        >
          <Bell size={18} />
        </IconButton>
      </div>
      {open &&
        createPortal(
          <>
            <div
              className="notification-overlay"
              aria-hidden
              onClick={() => setOpen(false)}
            />
            <div className="notification-dropdown" style={dropdownStyle}>
            <div className="notification-header">
              <span>{t("Notifications", "Notifications")}</span>
              {unreadCount > 0 && (
                <span className="notification-count">{unreadCount}</span>
              )}
            </div>
            {loading ? (
              <p className="notification-empty">{t("Chargement...", "Loading...")}</p>
            ) : notifications.length === 0 ? (
              <p className="notification-empty">
                {t("Aucune notification", "No notifications")}
              </p>
            ) : (
              <ul className="notification-list">
                {notifications.map((n) => {
                  const meta = getNotificationMeta(n.type);
                  const badge = priorityBadge(n.priority);
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        className={`notification-item${badge ? ` notification-${badge}` : ""}`}
                        onClick={() => handleNotificationClick(n)}
                      >
                        <span className={`notification-type-icon ${meta.colorClass}`} aria-hidden>
                          {meta.icon}
                        </span>
                        <div className="notification-body">
                          <strong>{n.title}</strong>
                          {n.message && (
                            <span className="notification-message">{n.message}</span>
                          )}
                          <span className="notification-meta">
                            {new Date(n.createdAt).toLocaleDateString("fr-CA", {
                              dateStyle: "short"
                            })}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>,
          document.body
        )}
    </div>
  );
}
