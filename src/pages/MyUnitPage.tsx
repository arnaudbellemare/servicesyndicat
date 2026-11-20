import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { getMyUnit } from "../services/buildingService";
import { listCondoFees, getFeeSummary } from "../services/condoFeesService";
import { listRequests } from "../services/requestsService";
import type { Unit, CondoFee, Request } from "../types/supabase";

const UNIT_TYPE_LABEL: Record<Unit["type"], { fr: string; en: string }> = {
  studio: { fr: "Studio", en: "Studio" },
  "1br": { fr: "1 chambre", en: "1 Bedroom" },
  "2br": { fr: "2 chambres", en: "2 Bedrooms" },
  "3br": { fr: "3 chambres", en: "3 Bedrooms" },
  "4br+": { fr: "4+ chambres", en: "4+ Bedrooms" },
  commercial: { fr: "Commercial", en: "Commercial" },
  other: { fr: "Autre", en: "Other" },
};

const STATUS_LABEL: Record<Request["status"], { fr: string; en: string; cls: string }> = {
  submitted: { fr: "Soumis", en: "Submitted", cls: "status-submitted" },
  assigned: { fr: "Assigné", en: "Assigned", cls: "status-assigned" },
  in_progress: { fr: "En cours", en: "In Progress", cls: "status-progress" },
  completed: { fr: "Complété", en: "Completed", cls: "status-completed" },
  rejected: { fr: "Refusé", en: "Rejected", cls: "status-rejected" },
  on_hold: { fr: "En attente", en: "On Hold", cls: "status-hold" },
};

export function MyUnitPage(): JSX.Element {
  const { user } = useAuth();
  const { t } = useLocale();

  const [unit, setUnit] = useState<Unit | null>(null);
  const [fees, setFees] = useState<CondoFee[]>([]);
  const [openRequests, setOpenRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    void getMyUnit(user.id)
      .then(async (u) => {
        setUnit(u);
        if (!u) return;
        const [feeList, reqList] = await Promise.all([
          listCondoFees({ unitId: u.id }),
          listRequests({ unitId: u.id }),
        ]);
        setFees(feeList);
        setOpenRequests(reqList.filter((r) => r.status !== "completed" && r.status !== "rejected"));
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="page-loading"><p>{t("Chargement…", "Loading…")}</p></div>;
  if (error) return <div className="page-error"><p>{error}</p></div>;
  if (!unit) return <div className="page-empty"><p>{t("Aucune unité associée à votre compte.", "No unit linked to your account.")}</p></div>;

  const typeLabel = UNIT_TYPE_LABEL[unit.type];
  const summary = getFeeSummary(fees);

  return (
    <section className="page-section">
      <h2 className="page-title">
        {t("Mon unité", "My Unit")} – #{unit.unit_number}
      </h2>

      {/* Unit details */}
      <div className="detail-card">
        <div className="detail-card-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <h3>{t("Détails de l'unité", "Unit Details")}</h3>
        </div>
        <dl className="detail-list">
          <div className="detail-row">
            <dt>{t("Numéro d'unité", "Unit number")}</dt>
            <dd>{unit.unit_number}</dd>
          </div>
          {unit.floor !== null && (
            <div className="detail-row">
              <dt>{t("Étage", "Floor")}</dt>
              <dd>{unit.floor}</dd>
            </div>
          )}
          <div className="detail-row">
            <dt>{t("Type", "Type")}</dt>
            <dd>{t(typeLabel.fr, typeLabel.en)}</dd>
          </div>
          {unit.area_sqft && (
            <div className="detail-row">
              <dt>{t("Superficie", "Area")}</dt>
              <dd>{unit.area_sqft} pi²</dd>
            </div>
          )}
          <div className="detail-row">
            <dt>{t("Stationnements", "Parking spots")}</dt>
            <dd>{unit.parking_spots}</dd>
          </div>
          {unit.share_percentage !== null && (
            <div className="detail-row">
              <dt>{t("Quote-part", "Share %")}</dt>
              <dd>{unit.share_percentage.toFixed(4)} %</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Fee summary */}
      <div className="stats-row">
        <div className={`stat-card ${summary.balance > 0 ? "stat-warning" : "stat-ok"}`}>
          <span className="stat-value">
            {new Intl.NumberFormat(undefined, { style: "currency", currency: "CAD" }).format(summary.balance)}
          </span>
          <span className="stat-label">{t("Solde dû", "Balance due")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{fees.length}</span>
          <span className="stat-label">{t("Périodes au dossier", "Periods on file")}</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{openRequests.length}</span>
          <span className="stat-label">{t("Demandes ouvertes", "Open requests")}</span>
        </div>
      </div>

      {/* Active requests */}
      {openRequests.length > 0 && (
        <div className="subsection">
          <h3 className="subsection-title">{t("Demandes en cours", "Active Requests")}</h3>
          <ul className="request-list">
            {openRequests.slice(0, 3).map((req) => {
              const s = STATUS_LABEL[req.status];
              return (
                <li key={req.id} className="request-item">
                  <div className="request-item-header">
                    <span className="request-title">{req.title}</span>
                    <span className={`status-badge ${s.cls}`}>{t(s.fr, s.en)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link to="/demandes" className="view-all-link">
            {t("Voir toutes les demandes →", "View all requests →")}
          </Link>
        </div>
      )}

      {/* Quick links */}
      <div className="quick-links-row">
        <Link to="/demandes" className="quick-link-btn">
          {t("+ Nouvelle demande", "+ New Request")}
        </Link>
        <Link to="/charges" className="quick-link-btn">
          {t("Mes charges", "My Fees")}
        </Link>
      </div>
    </section>
  );
}
