import { useEffect, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import { listAnnouncements } from "../services/announcementsService";
import type { Announcement, AnnouncementCategory } from "../types/supabase";

// ─── Labels ───────────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<AnnouncementCategory, { fr: string; en: string; cls: string }> = {
  maintenance: { fr: "Entretien", en: "Maintenance", cls: "cat-maintenance" },
  financial: { fr: "Finances", en: "Financial", cls: "cat-financial" },
  event: { fr: "Événement", en: "Event", cls: "cat-event" },
  emergency: { fr: "Urgence", en: "Emergency", cls: "cat-emergency" },
  general: { fr: "Général", en: "General", cls: "cat-general" },
};

// ─── Main page ────────────────────────────────────────────────────────────────

export function AnnouncementsPage(): JSX.Element {
  const { t, language } = useLocale();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<AnnouncementCategory | "">("");

  const load = (cat: AnnouncementCategory | "") => {
    setLoading(true);
    void listAnnouncements({ category: cat || undefined })
      .then(setAnnouncements)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(""); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <section className="page-section">
      <h2 className="page-title">{t("Annonces de l'immeuble", "Building Announcements")}</h2>

      {/* Category filter */}
      <div className="filter-bar">
        <button
          className={`filter-chip ${categoryFilter === "" ? "active" : ""}`}
          onClick={() => { setCategoryFilter(""); load(""); }}
        >
          {t("Toutes", "All")}
        </button>
        {(Object.keys(CATEGORY_CONFIG) as AnnouncementCategory[]).map((cat) => {
          const cfg = CATEGORY_CONFIG[cat];
          return (
            <button
              key={cat}
              className={`filter-chip ${cfg.cls} ${categoryFilter === cat ? "active" : ""}`}
              onClick={() => { setCategoryFilter(cat); load(cat); }}
            >
              {t(cfg.fr, cfg.en)}
            </button>
          );
        })}
      </div>

      {error && <div className="page-error">{error}</div>}

      {loading ? (
        <p className="page-loading">{t("Chargement…", "Loading…")}</p>
      ) : announcements.length === 0 ? (
        <div className="empty-state">
          <p>{t("Aucune annonce.", "No announcements.")}</p>
        </div>
      ) : (
        <ul className="announcement-list announcement-list-full">
          {announcements.map((ann) => {
            const cfg = CATEGORY_CONFIG[ann.category];
            return (
              <li key={ann.id} className={`announcement-card ${cfg.cls}`}>
                <div className="ann-meta">
                  <span className={`ann-category-badge ${cfg.cls}`}>
                    {t(cfg.fr, cfg.en)}
                  </span>
                  <span className="ann-date">{formatDate(ann.published_at)}</span>
                  {ann.expires_at && (
                    <span className="ann-expires">
                      {t("Expire le", "Expires")} {formatDate(ann.expires_at)}
                    </span>
                  )}
                </div>
                <h3 className="ann-title">{ann.title}</h3>
                <p className="ann-content">{ann.content}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
