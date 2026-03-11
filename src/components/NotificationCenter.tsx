import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, X, CheckCheck } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getUnreadNotifications,
  markNotificationAsRead,
  subscribeToNotifications,
  type CrossPortalNotification
} from "../services/crossPortalNotificationsService";
import { NotificationItem, groupDate } from "./NotificationItem";

type FilterTab = "all" | "financial" | "requests" | "documents" | "meetings";

const FINANCIAL_TYPES = [
  "condo_fee_generated", "penalty_added", "payment_received",
  "payment_confirmed", "chargeback_added"
];
const REQUEST_TYPES = [
  "request_created", "request_assigned", "request_updated",
  "request_completed", "tenant_issue_added", "work_order_created",
  "work_order_completed"
];
const DOC_TYPES = ["document_required", "document_shared", "document_uploaded"];
const MEETING_TYPES = [
  "meeting_scheduled", "meeting_reminder", "meeting_minutes_posted",
  "announcement_posted"
];

export function NotificationCenter(): JSX.Element {
  const { user, permissions } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<CrossPortalNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>("all");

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
    return subscribeToNotifications(user.id, buildingId, (n) => {
      setNotifications((prev) => {
        if (prev.some((x) => x.id === n.id)) return prev;
        return [n, ...prev];
      });
    });
  }, [user?.id, buildingId]);

  const handleClick = async (n: CrossPortalNotification) => {
    await markNotificationAsRead(n.id);
    setNotifications((prev) => prev.filter((x) => x.id !== n.id));
    if (n.actionUrl?.startsWith("/")) {
      navigate(n.actionUrl);
    } else if (n.actionUrl) {
      window.location.href = n.actionUrl;
    }
  };

  const handleMarkAllRead = async () => {
    await Promise.all(notifications.map((n) => markNotificationAsRead(n.id)));
    setNotifications([]);
  };

  const filtered = useMemo(() => {
    if (filter === "all") return notifications;
    const types =
      filter === "financial" ? FINANCIAL_TYPES
      : filter === "requests" ? REQUEST_TYPES
      : filter === "documents" ? DOC_TYPES
      : MEETING_TYPES;
    return notifications.filter((n) => types.includes(n.type));
  }, [notifications, filter]);

  const dateLabels = {
    today: t("Aujourd'hui", "Today"),
    yesterday: t("Hier", "Yesterday"),
    thisWeek: t("Cette semaine", "This week"),
    older: t("Plus ancien", "Older"),
  };

  const grouped = useMemo(() => {
    const groups: Record<string, CrossPortalNotification[]> = {};
    for (const n of filtered) {
      const label = groupDate(n.createdAt, dateLabels);
      (groups[label] ??= []).push(n);
    }
    return groups;
  }, [filtered, dateLabels.today, dateLabels.yesterday, dateLabels.thisWeek, dateLabels.older]);

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: t("Tout", "All") },
    { key: "financial", label: t("Finances", "Financial") },
    { key: "requests", label: t("Demandes", "Requests") },
    { key: "documents", label: "Documents" },
    { key: "meetings", label: t("Réunions", "Meetings") },
  ];

  return (
    <section className="nc-page">
      <div className="nc-header">
        <h2 className="nc-title">
          <Bell size={20} />
          {t("Notifications", "Notifications")}
          {notifications.length > 0 && (
            <span className="bento-badge">{notifications.length}</span>
          )}
        </h2>
        {notifications.length > 0 && (
          <button
            type="button"
            className="nc-mark-all"
            onClick={handleMarkAllRead}
          >
            <CheckCheck size={14} />
            {t("Tout marquer lu", "Mark all read")}
          </button>
        )}
      </div>

      <div className="nc-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`nc-tab${filter === tab.key ? " nc-tab-active" : ""}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="nc-empty">{t("Chargement...", "Loading...")}</p>
      ) : filtered.length === 0 ? (
        <div className="nc-empty-state">
          <Bell size={32} />
          <p>{t("Aucune notification", "No notifications")}</p>
        </div>
      ) : (
        <div className="nc-groups">
          {Object.entries(grouped).map(([label, items]) => (
            <div key={label} className="nc-group">
              <h3 className="nc-group-label">{label}</h3>
              <div className="nc-group-list">
                {items.map((n) => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    onClick={handleClick}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
