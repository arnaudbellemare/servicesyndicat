/**
 * Board CA Meetings Page
 * Board meeting dates and notifications for board members.
 */

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { useLocale } from "../../i18n/LocaleProvider";
import { Button } from "../../components/ui/Button";
import { listMeetings } from "../../services/meetingsService";

export function BoardMeetingsPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [meetings, setMeetings] = useState<Awaited<ReturnType<typeof listMeetings>>>([]);
  const [isLoading, setIsLoading] = useState(true);

  const buildingIds = permissions?.managedBuildings?.length
    ? permissions.managedBuildings
    : ["building-001", "1"];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const bId = buildingIds[0];
        const data = await listMeetings(bId, { upcoming: true });
        if (!cancelled) setMeetings(data);
      } catch {
        if (!cancelled) setMeetings([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [buildingIds[0]]);

  const typeLabels: Record<string, { fr: string; en: string }> = {
    annual_general: { fr: "Assemblée générale annuelle", en: "Annual General Meeting" },
    board: { fr: "Réunion CA", en: "Board Meeting" },
    special: { fr: "Assemblée spéciale", en: "Special Meeting" }
  };

  return (
    <section className="page-section">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Conseil", "Board")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <div className="page-header">
        <div>
          <h1>{t("Réunions du conseil", "Board Meetings")}</h1>
          <p className="muted">
            {t("Dates des réunions CA et assemblées - notifications", "CA meeting dates and notifications")}
          </p>
        </div>
      </div>

      {isLoading ? (
        <p>{t("Chargement...", "Loading...")}</p>
      ) : meetings.length === 0 ? (
        <div className="card p-12 text-center text-muted">
          <p>{t("Aucune réunion à venir", "No upcoming meetings")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {meetings.map((m) => {
            const tl = typeLabels[m.meeting_type] || { fr: m.meeting_type, en: m.meeting_type };
            return (
              <Link
                key={m.id}
                to={`/meetings/${m.id}`}
                className="card p-5 hover:shadow-md transition-shadow block"
              >
                <div className="text-sm text-muted mb-1">
                  {language === "fr" ? tl.fr : tl.en}
                </div>
                <h3 className="font-semibold mb-2">{m.title}</h3>
                <p className="text-sm text-muted">
                  {new Date(m.scheduled_date).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  })}
                  {m.start_time && ` • ${m.start_time}`}
                </p>
                {m.location && (
                  <p className="text-xs text-muted mt-1">{m.location}</p>
                )}
                <span
                  className={`badge mt-2 ${
                    m.status === "scheduled"
                      ? "badge-info"
                      : m.status === "completed"
                      ? "badge-success"
                      : "badge-outline"
                  }`}
                >
                  {m.status}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
