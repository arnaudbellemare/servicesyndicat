import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";
import { getAnnouncement, subscribeToAnnouncements, unsubscribeFromAnnouncements } from "../services/announcementsService";
import type { Announcement } from "../types/supabase";

export function AnnouncementDetailPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { announcementId } = useParams<{ announcementId: string }>();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);

  const fetchAnnouncement = () => {
    if (announcementId) {
      getAnnouncement(announcementId).then(setAnnouncement);
    }
  };

  useEffect(() => {
    fetchAnnouncement();
  }, [announcementId]);

  useEffect(() => {
    const channel = subscribeToAnnouncements(() => {
      void fetchAnnouncement();
    });
    return () => {
      unsubscribeFromAnnouncements(channel);
    };
  }, [announcementId]);

  if (!announcementId) {
    return <section><p>{t("Identifiant manquant", "Missing identifier")}</p></section>;
  }

  if (!announcement) {
    return <section><p>{t("Chargement...", "Loading...")}</p></section>;
  }

  return (
    <section className="stack">
      <div className="row spread align-center">
        <h2>{announcement.title}</h2>
        <Button variant="ghost" onClick={() => navigate("/")}>
          {t("Retour", "Back")}
        </Button>
      </div>
      {announcement.published_at && (
        <p className="muted">
          {t("Publié le", "Published on")}{" "}
          {new Date(announcement.published_at).toLocaleDateString(
            language === "fr" ? "fr-CA" : "en-CA",
            { dateStyle: "long" }
          )}
        </p>
      )}
      <Card>
        <div className="announcement-content whitespace-pre">
          {announcement.content}
        </div>
      </Card>
    </section>
  );
}
