import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { IconButton } from "./ui/IconButton";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getUnreadNotifications,
  markNotificationAsRead,
  subscribeToNotifications,
  type CrossPortalNotification
} from "../services/crossPortalNotificationsService";
import { getNotificationMeta } from "./NotificationItem";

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

  const handleViewAll = () => {
    setOpen(false);
    navigate("/notifications");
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
                {notifications.slice(0, 5).map((n) => {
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
            {notifications.length > 0 && (
              <button
                type="button"
                className="notification-view-all"
                onClick={handleViewAll}
              >
                {t("Voir tout", "View all")}
              </button>
            )}
          </div>
        </>,
          document.body
        )}
    </div>
  );
}
