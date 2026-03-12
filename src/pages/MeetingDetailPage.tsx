import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
    <section className="stack">
      <div className="row spread align-center">
        <h2>{meeting.title}</h2>
        <Button variant="ghost" onClick={() => navigate("/assemblees")}>
          {t("Retour", "Back")}
        </Button>
      </div>
      <Card>
        <div className="stack-sm">
          <div>
            <strong>{t("Date:", "Date:")}</strong>{" "}
            {new Date(meeting.scheduled_date).toLocaleDateString(dateLocale, { dateStyle: "full" })}
          </div>
          {meeting.start_time && (
            <div>
              <strong>{t("Heure:", "Time:")}</strong>{" "}
              {meeting.start_time}
              {meeting.end_time && ` – ${meeting.end_time}`}
            </div>
          )}
          {meeting.location && (
            <div>
              <strong>{t("Lieu:", "Location:")}</strong> {meeting.location}
            </div>
          )}
          {meeting.is_virtual && meeting.meeting_link && (
            <div>
              <a
                href={meeting.meeting_link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link"
              >
                {t("Rejoindre en ligne", "Join online")} →
              </a>
            </div>
          )}
          {meeting.description && (
            <div className="field">
              <strong>{t("Description:", "Description:")}</strong>
              <p className="whitespace-pre">{meeting.description}</p>
            </div>
          )}
          {meeting.agenda && (
            <div className="field">
              <strong>{t("Ordre du jour:", "Agenda:")}</strong>
              <p className="whitespace-pre">{meeting.agenda}</p>
            </div>
          )}
          {meeting.minutes && (
            <div className="field">
              <strong>{t("Procès-verbal:", "Minutes:")}</strong>
              <p className="whitespace-pre">{meeting.minutes}</p>
            </div>
          )}
        </div>
      </Card>
    </section>
  );
}
