import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, MapPin, Video } from "lucide-react";
import { LegacyCard } from "@shopify/polaris";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";
import { getMeeting, subscribeToMeetings, unsubscribeFromMeetings } from "../services/meetingsService";
import type { Meeting } from "../types/supabase";

export function MeetingDetailPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { meetingId } = useParams<{ meetingId: string }>();
  const [meeting, setMeeting] = useState<Meeting | null>(null);

  const fetchMeeting = () => {
    if (meetingId) {
      getMeeting(meetingId).then(setMeeting);
    }
  };

  useEffect(() => {
    fetchMeeting();
  }, [meetingId]);

  useEffect(() => {
    const channel = subscribeToMeetings(() => {
      void fetchMeeting();
    });
    return () => {
      unsubscribeFromMeetings(channel);
    };
  }, [meetingId]);

  if (!meetingId) {
    return <section><p>{t("Identifiant manquant", "Missing identifier")}</p></section>;
  }

  if (!meeting) {
    return <section><p>{t("Chargement...", "Loading...")}</p></section>;
  }

  const dateLocale = language === "fr" ? "fr-CA" : "en-CA";

  return (
    <section className="stack page-centered">
      {/* Header with back button */}
      <div className="row spread align-center" style={{ marginBottom: "0.5rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Assemblées", "Assemblies")}</p>
        <Button variant="ghost" onClick={() => navigate("/")} icon={<ArrowLeft size={16} />}>
          {t("Retour", "Back")}
        </Button>
      </div>

      {/* Meeting Title */}
      <header className="page-header" style={{ marginBottom: "1.5rem" }}>
        <h1 className="page-header-title">{meeting.title}</h1>
      </header>

      {/* Info List */}
      <div style={{ marginBottom: "1.5rem" }}>
        <LegacyCard>
          <div style={{ padding: "2.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Date */}
              <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                <Calendar size={20} style={{ color: "var(--muted)", flexShrink: 0 }} />
                <span style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--muted)", width: "60px" }}>
                  {t("Date", "Date")}
                </span>
                <span style={{ fontSize: "1rem", color: "var(--ink)" }}>
                  {new Date(meeting.scheduled_date).toLocaleDateString(dateLocale, { dateStyle: "full" })}
                </span>
              </div>

              {/* Time */}
              {meeting.start_time && (
                <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                  <Clock size={20} style={{ color: "var(--muted)", flexShrink: 0 }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--muted)", width: "60px" }}>
                    {t("Heure", "Time")}
                  </span>
                  <span style={{ fontSize: "1rem", color: "var(--ink)" }}>
                    {meeting.start_time}{meeting.end_time && ` – ${meeting.end_time}`}
                  </span>
                </div>
              )}

              {/* Location */}
              {meeting.location && (
                <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                  <MapPin size={20} style={{ color: "var(--muted)", flexShrink: 0 }} />
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--muted)", width: "60px" }}>
                    {t("Lieu", "Location")}
                  </span>
                  <span style={{ fontSize: "1rem", color: "var(--ink)" }}>
                    {meeting.location}
                  </span>
                </div>
              )}

              {/* Virtual Link */}
              {meeting.is_virtual && meeting.meeting_link && (
                <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                  <Video size={20} style={{ color: "var(--muted)", flexShrink: 0 }} />
                  <a
                    href={meeting.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--link-blue)", fontSize: "1rem", fontWeight: 500, textDecoration: "none" }}
                  >
                    {t("Rejoindre en ligne", "Join online")} →
                  </a>
                </div>
              )}
            </div>
          </div>
        </LegacyCard>
      </div>

      {/* Description */}
      {meeting.description && (
        <div style={{ marginBottom: "1.5rem" }}>
          <LegacyCard>
            <div style={{ padding: "2.5rem" }}>
              <h3 style={{ fontSize: "0.75rem", fontWeight: 600, margin: "0 0 1.25rem 0", color: "var(--ink)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {t("Description", "Description")}
              </h3>
              <p style={{ fontSize: "1rem", lineHeight: 1.7, color: "var(--muted)", margin: 0 }}>
                {meeting.description}
              </p>
            </div>
          </LegacyCard>
        </div>
      )}

      {/* Agenda */}
      {meeting.agenda && (
        <div style={{ marginBottom: "1.5rem" }}>
          <LegacyCard>
            <div style={{ padding: "2.5rem" }}>
              <h3 style={{ fontSize: "0.75rem", fontWeight: 600, margin: "0 0 1.5rem 0", color: "var(--ink)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {t("Ordre du jour", "Agenda")}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {meeting.agenda.split('\n').filter(item => item.trim()).map((item, index) => (
                  <div key={index} style={{ display: "flex", alignItems: "baseline", gap: "1.25rem" }}>
                    <span style={{ fontSize: "1rem", fontWeight: 500, color: "var(--muted)", minWidth: "1.5rem", textAlign: "right" }}>
                      {index + 1}
                    </span>
                    <span style={{ fontSize: "1rem", color: "var(--ink)" }}>
                      {item.replace(/^\d+[.\-]\s*/, '').trim()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </LegacyCard>
        </div>
      )}

      {/* Minutes */}
      {meeting.minutes && (
        <LegacyCard>
          <div style={{ padding: "2.5rem" }}>
            <h3 style={{ fontSize: "0.75rem", fontWeight: 600, margin: "0 0 1.25rem 0", color: "var(--ink)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {t("Procès-verbal", "Minutes")}
            </h3>
            <div style={{ fontSize: "1rem", lineHeight: 1.7, color: "var(--muted)", whiteSpace: "pre-wrap" }}>
              {meeting.minutes}
            </div>
          </div>
        </LegacyCard>
      )}
    </section>
  );
}
