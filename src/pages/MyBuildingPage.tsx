import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { getMyBuilding } from "../services/buildingService";
import { listAnnouncements } from "../services/announcementsService";
import type { Building, Announcement } from "../types/supabase";

function formatDate(dateStr: string | null, language: string): string {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const CATEGORY_LABEL: Record<Announcement["category"], { fr: string; en: string }> = {
  maintenance: { fr: "Entretien", en: "Maintenance" },
  financial: { fr: "Finances", en: "Financial" },
  event: { fr: "Événement", en: "Event" },
  emergency: { fr: "Urgence", en: "Emergency" },
  general: { fr: "Général", en: "General" },
};

export function MyBuildingPage(): JSX.Element {
  const { user } = useAuth();
  const { language, t } = useLocale();

  const [building, setBuilding] = useState<Building | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    void Promise.all([
      getMyBuilding(user.id),
      listAnnouncements({ activeOnly: true }),
    ])
      .then(([bld, ann]) => {
        setBuilding(bld);
        setAnnouncements(ann.slice(0, 5));
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div className="page-loading">
        <p>{t("Chargement…", "Loading…")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <p>{error}</p>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="page-empty">
        <p>{t("Aucun immeuble associé à votre compte.", "No building linked to your account.")}</p>
      </div>
    );
  }

  return (
    <section className="page-section">
      <h2 className="page-title">{t("Mon immeuble", "My Building")}</h2>

      {/* Building card */}
      <div className="detail-card">
        <div className="detail-card-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <h3>{building.name}</h3>
        </div>
        <dl className="detail-list">
          <div className="detail-row">
            <dt>{t("Adresse", "Address")}</dt>
            <dd>{building.address}, {building.city}{building.postal_code ? ` ${building.postal_code}` : ""}</dd>
          </div>
          <div className="detail-row">
            <dt>{t("Unités totales", "Total units")}</dt>
            <dd>{building.total_units}</dd>
          </div>
          {building.year_built && (
            <div className="detail-row">
              <dt>{t("Année de construction", "Year built")}</dt>
              <dd>{building.year_built}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Quick links */}
      <div className="quick-links-row">
        <Link to="/documents" className="quick-link-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8L14 2z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          {t("Documents", "Documents")}
        </Link>
        <Link to="/assemblees" className="quick-link-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          {t("Assemblées", "Meetings")}
        </Link>
        <Link to="/annonces" className="quick-link-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 01-3.46 0"/>
          </svg>
          {t("Annonces", "Announcements")}
        </Link>
      </div>

      {/* Recent announcements */}
      {announcements.length > 0 && (
        <div className="subsection">
          <h3 className="subsection-title">{t("Annonces récentes", "Recent Announcements")}</h3>
          <ul className="announcement-list">
            {announcements.map((ann) => {
              const catLabel = CATEGORY_LABEL[ann.category];
              return (
                <li key={ann.id} className={`announcement-item ann-cat-${ann.category}`}>
                  <div className="ann-meta">
                    <span className="ann-category">{t(catLabel.fr, catLabel.en)}</span>
                    <span className="ann-date">{formatDate(ann.published_at, language)}</span>
                  </div>
                  <p className="ann-title">{ann.title}</p>
                  <p className="ann-preview">{ann.content.slice(0, 140)}{ann.content.length > 140 ? "…" : ""}</p>
                </li>
              );
            })}
          </ul>
          <Link to="/annonces" className="view-all-link">
            {t("Voir toutes les annonces →", "View all announcements →")}
          </Link>
        </div>
      )}
    </section>
  );
}
