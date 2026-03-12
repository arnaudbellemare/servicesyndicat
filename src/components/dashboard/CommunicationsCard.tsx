import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare, Megaphone, Calendar, FileText } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";
import {
  getUnreadNotifications,
  type CrossPortalNotification,
} from "../../services/crossPortalNotificationsService";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardValue, BentoCardBody, BentoCardFooter } from "./BentoGrid";
import { SkeletonCard } from "../ui/Skeleton";

const COMM_TYPES = new Set([
  "announcement_posted",
  "meeting_scheduled",
  "meeting_reminder",
  "meeting_minutes_posted",
  "document_shared",
]);

function getCommIcon(type: string): JSX.Element {
  switch (type) {
    case "announcement_posted": return <Megaphone size={13} />;
    case "meeting_scheduled": case "meeting_reminder": case "meeting_minutes_posted": return <Calendar size={13} />;
    case "document_shared": return <FileText size={13} />;
    default: return <MessageSquare size={13} />;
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

export function CommunicationsCard(): JSX.Element {
  const { t } = useLocale();
  const { user, permissions } = useAuth();
  const [comms, setComms] = useState<CrossPortalNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const buildingId = permissions?.managedBuildings?.[0] ?? undefined;

  useEffect(() => {
    if (!user?.id) return;
    getUnreadNotifications(user.id, buildingId)
      .then((all) => setComms(all.filter((n) => COMM_TYPES.has(n.type))))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.id, buildingId]);

  if (loading) return <SkeletonCard className="bento-accent-communications" />;

  const recent = comms.slice(0, 5);

  return (
    <BentoCard accent="communications" delay={360} span={2}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Communications", "Communications")}</BentoCardTitle>
        {comms.length > 0 && (
          <span className="bento-badge">{comms.length}</span>
        )}
      </BentoCardHeader>

      <BentoCardBody>
        {recent.length === 0 ? (
          <div className="bento-empty-block">
            <MessageSquare size={28} style={{ opacity: 0.25 }} aria-hidden />
            <p className="bento-empty-text">
              {t("Aucune communication récente", "No recent communications")}
            </p>
          </div>
        ) : (
          <>
            <BentoCardValue>{comms.length}</BentoCardValue>
            <span className="bento-card-label">
              {t("nouvelles communications", "new communications")}
            </span>
            <ul className="bento-notif-list bento-notif-list-wide" style={{ marginTop: "0.75rem" }}>
              {recent.map((n) => {
                const href = n.actionUrl || "/notifications";
                return (
                  <li key={n.id}>
                    <Link to={href} className="bento-notif-item bento-notif-link">
                      <span className="bento-notif-dot notif-dot-blue" aria-hidden>
                        {getCommIcon(n.type)}
                      </span>
                      <div className="bento-notif-content">
                        <span className="bento-notif-title">{n.title}</span>
                        <span className="bento-notif-meta">{n.message}</span>
                      </div>
                      <span className="bento-notif-time">{relativeTime(n.createdAt, t)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/notifications" className="bento-link">
          {t("Voir toutes les communications", "View all communications")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
