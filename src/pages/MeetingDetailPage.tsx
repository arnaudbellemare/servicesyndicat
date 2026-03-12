import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, MapPin, Video } from "lucide-react";
import { Card } from "../components/ui/Card";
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

      {/* Info Grid */}
      <div className="meeting-grid">
        <Card variant="surface" className="meeting-box">
          <div className="meeting-box-icon"><Calendar size={22} /></div>
          <div className="meeting-box-label">{t("Date", "Date")}</div>
          <div className="meeting-box-value">
            {new Date(meeting.scheduled_date).toLocaleDateString(dateLocale, { dateStyle: "full" })}
          </div>
        </Card>

        {meeting.start_time && (
          <Card variant="surface" className="meeting-box">
            <div className="meeting-box-icon"><Clock size={22} /></div>
            <div className="meeting-box-label">{t("Heure", "Time")}</div>
            <div className="meeting-box-value">
              {meeting.start_time}{meeting.end_time && ` – ${meeting.end_time}`}
            </div>
          </Card>
        )}

        {meeting.location && (
          <Card variant="surface" className="meeting-box meeting-box-wide">
            <div className="meeting-box-icon"><MapPin size={22} /></div>
            <div className="meeting-box-label">{t("Lieu", "Location")}</div>
            <div className="meeting-box-value">{meeting.location}</div>
          </Card>
        )}

        {meeting.is_virtual && meeting.meeting_link && (
          <Card variant="surface" className="meeting-box meeting-box-wide meeting-box-link">
            <div className="meeting-box-icon"><Video size={22} /></div>
            <a
              href={meeting.meeting_link}
              target="_blank"
              rel="noopener noreferrer"
              className="meeting-box-link-text"
            >
              {t("Rejoindre en ligne", "Join online")} →
            </a>
          </Card>
        )}
      </div>

      {meeting.description && (
        <Card variant="surface" className="meeting-section-box">
          <h3 className="meeting-section-title">{t("Description", "Description")}</h3>
          <p className="meeting-section-text">{meeting.description}</p>
        </Card>
      )}

      {meeting.agenda && (
        <Card variant="surface" className="meeting-section-box">
          <h3 className="meeting-section-title">{t("Ordre du jour", "Agenda")}</h3>
          <div className="meeting-agenda-list">
            {meeting.agenda.split('\n').filter(item => item.trim()).map((item, index) => (
              <div key={index} className="meeting-agenda-item">
                <span className="meeting-agenda-number">{index + 1}</span>
                <span className="meeting-agenda-text">{item.replace(/^\d+[.\-]\s*/, '').trim()}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {meeting.minutes && (
        <Card variant="surface" className="meeting-section-box">
          <h3 className="meeting-section-title">{t("Procès-verbal", "Minutes")}</h3>
          <div className="meeting-section-text">{meeting.minutes}</div>
        </Card>
      )}
    </section>
  );
}
