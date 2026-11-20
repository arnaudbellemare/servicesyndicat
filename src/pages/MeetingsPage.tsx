import { useEffect, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import { listMeetings } from "../services/meetingsService";
import type { Meeting, MeetingStatus, MeetingType } from "../types/supabase";

// ─── Labels ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<MeetingStatus, { fr: string; en: string; cls: string }> = {
  scheduled: { fr: "Planifiée", en: "Scheduled", cls: "status-submitted" },
  completed: { fr: "Tenue", en: "Completed", cls: "status-completed" },
  cancelled: { fr: "Annulée", en: "Cancelled", cls: "status-rejected" },
  postponed: { fr: "Reportée", en: "Postponed", cls: "status-hold" },
};

const TYPE_CONFIG: Record<MeetingType, { fr: string; en: string }> = {
  annual_general: { fr: "AGA", en: "AGM" },
  special: { fr: "Assemblée spéciale", en: "Special Assembly" },
  board: { fr: "Réunion du C.A.", en: "Board Meeting" },
  information: { fr: "Réunion d'information", en: "Information Session" },
};

// ─── Main page ────────────────────────────────────────────────────────────────

export function MeetingsPage(): JSX.Element {
  const { t, language } = useLocale();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    setLoading(true);
    void listMeetings()
      .then(setMeetings)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><p>{t("Chargement…", "Loading…")}</p></div>;
  if (error) return <div className="page-error"><p>{error}</p></div>;

  const now = new Date().toISOString();
  const upcoming = meetings.filter(
    (m) => m.scheduled_date >= now && m.status === "scheduled"
  );
  const past = meetings.filter(
    (m) => m.status === "completed" || m.scheduled_date < now
  );

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString(language === "fr" ? "fr-CA" : "en-CA", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <section className="page-section">
      <h2 className="page-title">{t("Assemblées et réunions", "Meetings & Assemblies")}</h2>

      {/* Upcoming */}
      <div className="subsection">
        <h3 className="subsection-title">{t("À venir", "Upcoming")}</h3>
        {upcoming.length === 0 ? (
          <p className="empty-note">{t("Aucune assemblée planifiée.", "No meetings scheduled.")}</p>
        ) : (
          <ul className="meeting-list">
            {upcoming.map((m) => {
              const type = TYPE_CONFIG[m.type];
              const s = STATUS_CONFIG[m.status];
              return (
                <li key={m.id} className="meeting-card meeting-upcoming">
                  <div className="meeting-date-block">
                    <span className="meeting-day">
                      {new Date(m.scheduled_date).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                    </span>
                    <span className="meeting-time">{formatTime(m.scheduled_date)}</span>
                  </div>
                  <div className="meeting-info">
                    <div className="meeting-header">
                      <span className="meeting-type">{t(type.fr, type.en)}</span>
                      <span className={`status-badge ${s.cls}`}>{t(s.fr, s.en)}</span>
                    </div>
                    <p className="meeting-title">{m.title}</p>
                    <p className="meeting-full-date">{formatDate(m.scheduled_date)}</p>
                    {m.location && (
                      <p className="meeting-location">
                        📍 {m.location}
                      </p>
                    )}
                    {m.virtual_link && (
                      <a
                        href={m.virtual_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="meeting-virtual-link"
                      >
                        🔗 {t("Rejoindre en ligne", "Join online")}
                      </a>
                    )}
                    {m.description && (
                      <p className="meeting-description">{m.description}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Past meetings toggle */}
      <div className="subsection">
        <button
          className="toggle-btn"
          onClick={() => setShowPast((v) => !v)}
          aria-expanded={showPast}
        >
          {showPast
            ? t("▾ Masquer les réunions passées", "▾ Hide past meetings")
            : t("▸ Afficher les réunions passées", "▸ Show past meetings")}
          {` (${past.length})`}
        </button>

        {showPast && past.length > 0 && (
          <ul className="meeting-list meeting-past">
            {past.map((m) => {
              const type = TYPE_CONFIG[m.type];
              const s = STATUS_CONFIG[m.status];
              return (
                <li key={m.id} className="meeting-card meeting-past-card">
                  <div className="meeting-info">
                    <div className="meeting-header">
                      <span className="meeting-type">{t(type.fr, type.en)}</span>
                      <span className={`status-badge ${s.cls}`}>{t(s.fr, s.en)}</span>
                    </div>
                    <p className="meeting-title">{m.title}</p>
                    <p className="meeting-full-date">{formatDate(m.scheduled_date)}</p>
                    {m.minutes_url && (
                      <a
                        href={m.minutes_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="minutes-link"
                      >
                        📄 {t("Procès-verbal", "Minutes")}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
