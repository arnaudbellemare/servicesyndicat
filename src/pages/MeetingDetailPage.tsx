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

      {/* Meeting Details Card */}
      <Card variant="surface" className="meeting-detail-card">
        <table className="meeting-detail-table">
          <tbody>
            {/* Date */}
            <tr>
              <td className="meeting-detail-cell meeting-detail-cell-icon">
                <Calendar size={18} />
              </td>
              <td className="meeting-detail-cell meeting-detail-cell-label">
                {t("Date", "Date")}
              </td>
              <td className="meeting-detail-cell meeting-detail-cell-value">
                {new Date(meeting.scheduled_date).toLocaleDateString(dateLocale, { dateStyle: "full" })}
              </td>
            </tr>

            {/* Time */}
            {meeting.start_time && (
              <tr>
                <td className="meeting-detail-cell meeting-detail-cell-icon">
                  <Clock size={18} />
                </td>
                <td className="meeting-detail-cell meeting-detail-cell-label">
                  {t("Heure", "Time")}
                </td>
                <td className="meeting-detail-cell meeting-detail-cell-value">
                  {meeting.start_time}{meeting.end_time && ` – ${meeting.end_time}`}
                </td>
              </tr>
            )}

            {/* Location */}
            {meeting.location && (
              <tr>
                <td className="meeting-detail-cell meeting-detail-cell-icon">
                  <MapPin size={18} />
                </td>
                <td className="meeting-detail-cell meeting-detail-cell-label">
                  {t("Lieu", "Location")}
                </td>
                <td className="meeting-detail-cell meeting-detail-cell-value">
                  {meeting.location}
                </td>
              </tr>
            )}

            {/* Virtual Link */}
            {meeting.is_virtual && meeting.meeting_link && (
              <tr>
                <td className="meeting-detail-cell meeting-detail-cell-icon">
                  <Video size={18} />
                </td>
                <td className="meeting-detail-cell meeting-detail-cell-label" colSpan={2}>
                  <a
                    href={meeting.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="meeting-join-link"
                  >
                    {t("Rejoindre en ligne", "Join online")} →
                  </a>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Description */}
        {meeting.description && (
          <div className="meeting-detail-section">
            <h3 className="meeting-detail-section-title">{t("Description", "Description")}</h3>
            <p className="meeting-detail-text">{meeting.description}</p>
          </div>
        )}

        {/* Agenda */}
        {meeting.agenda && (
          <div className="meeting-detail-section">
            <h3 className="meeting-detail-section-title">{t("Ordre du jour", "Agenda")}</h3>
            <div className="meeting-agenda-list">
              {meeting.agenda.split('\n').filter(item => item.trim()).map((item, index) => (
                <div key={index} className="meeting-agenda-item">
                  <span className="meeting-agenda-number">{index + 1}</span>
                  <span className="meeting-agenda-text">{item.replace(/^\d+[.\-]\s*/, '').trim()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Minutes */}
        {meeting.minutes && (
          <div className="meeting-detail-section">
            <h3 className="meeting-detail-section-title">{t("Procès-verbal", "Minutes")}</h3>
            <div className="meeting-detail-text whitespace-pre-line">{meeting.minutes}</div>
          </div>
        )}
      </Card>
    </section>
  );
}
