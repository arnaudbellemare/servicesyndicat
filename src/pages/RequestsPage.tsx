import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import {
  listRequests,
  createRequest,
  type CreateRequestPayload,
  type RequestFilters,
} from "../services/requestsService";
import { getMyUnit } from "../services/buildingService";
import type { Request, RequestCategory, RequestStatus } from "../types/supabase";

// ─── Status & category labels ─────────────────────────────────────────────────

const STATUS_CONFIG: Record<RequestStatus, { fr: string; en: string; cls: string }> = {
  submitted: { fr: "Soumis", en: "Submitted", cls: "status-submitted" },
  assigned: { fr: "Assigné", en: "Assigned", cls: "status-assigned" },
  in_progress: { fr: "En cours", en: "In Progress", cls: "status-progress" },
  completed: { fr: "Complété", en: "Completed", cls: "status-completed" },
  rejected: { fr: "Refusé", en: "Rejected", cls: "status-rejected" },
  on_hold: { fr: "En attente", en: "On Hold", cls: "status-hold" },
};

const CATEGORY_OPTIONS: { value: RequestCategory; fr: string; en: string }[] = [
  { value: "plumbing", fr: "Plomberie", en: "Plumbing" },
  { value: "electrical", fr: "Électricité", en: "Electrical" },
  { value: "hvac", fr: "Chauffage/Climatisation", en: "HVAC" },
  { value: "structural", fr: "Structure", en: "Structural" },
  { value: "common_area", fr: "Parties communes", en: "Common Area" },
  { value: "appliance", fr: "Électroménager", en: "Appliance" },
  { value: "pest", fr: "Insectes/Rongeurs", en: "Pest Control" },
  { value: "other", fr: "Autre", en: "Other" },
];

// ─── Create request form ──────────────────────────────────────────────────────

interface CreateFormProps {
  unitId: string | null;
  onCreated: (r: Request) => void;
  onCancel: () => void;
}

function CreateRequestForm({ unitId, onCreated, onCancel }: CreateFormProps): JSX.Element {
  const { t } = useLocale();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<RequestCategory>("other");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setErr(null);
    try {
      const payload: CreateRequestPayload = {
        title: title.trim(),
        description: description.trim() || null,
        category,
        priority,
        unit_id: unitId,
        created_by: user?.id ?? null,
      };
      const created = await createRequest(payload);
      onCreated(created);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="create-form" onSubmit={(e) => void handleSubmit(e)}>
      <h3 className="form-title">{t("Nouvelle demande", "New Request")}</h3>

      {err && <div className="form-error">{err}</div>}

      <div className="form-field">
        <label>{t("Titre *", "Title *")}</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("Ex: Fuite sous l'évier", "E.g. Leak under the sink")}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-field">
          <label>{t("Catégorie", "Category")}</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as RequestCategory)}>
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.fr, opt.en)}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>{t("Priorité", "Priority")}</label>
          <select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
            <option value="low">{t("Faible", "Low")}</option>
            <option value="medium">{t("Moyenne", "Medium")}</option>
            <option value="high">{t("Haute", "High")}</option>
            <option value="urgent">{t("Urgente", "Urgent")}</option>
          </select>
        </div>
      </div>

      <div className="form-field">
        <label>{t("Description", "Description")}</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder={t("Décrivez le problème en détail…", "Describe the problem in detail…")}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>
          {t("Annuler", "Cancel")}
        </button>
        <button type="submit" className="btn-primary" disabled={submitting || !title.trim()}>
          {submitting ? t("Envoi…", "Sending…") : t("Soumettre", "Submit")}
        </button>
      </div>
    </form>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function RequestsPage(): JSX.Element {
  const { user } = useAuth();
  const { t } = useLocale();

  const [requests, setRequests] = useState<Request[]>([]);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState<RequestFilters>({});

  const load = (f: RequestFilters = filters) => {
    setLoading(true);
    void listRequests(f)
      .then(setRequests)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) return;
    void getMyUnit(user.id).then((u) => {
      const uid = u?.id ?? null;
      setUnitId(uid);
      const f: RequestFilters = uid ? { unitId: uid } : {};
      setFilters(f);
      load(f);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleStatusFilter = (status: RequestStatus | "") => {
    const f: RequestFilters = { ...filters, status: status || undefined };
    setFilters(f);
    load(f);
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <h2 className="page-title">{t("Mes demandes", "My Requests")}</h2>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          {t("+ Nouvelle demande", "+ New Request")}
        </button>
      </div>

      {showForm && (
        <div className="form-overlay">
          <CreateRequestForm
            unitId={unitId}
            onCreated={(r) => {
              setRequests((prev) => [r, ...prev]);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Status filter bar */}
      <div className="filter-bar">
        <button className="filter-chip" onClick={() => handleStatusFilter("")}>
          {t("Toutes", "All")}
        </button>
        {(["submitted", "in_progress", "completed"] as RequestStatus[]).map((s) => {
          const cfg = STATUS_CONFIG[s];
          return (
            <button
              key={s}
              className={`filter-chip ${cfg.cls}`}
              onClick={() => handleStatusFilter(s)}
            >
              {t(cfg.fr, cfg.en)}
            </button>
          );
        })}
      </div>

      {error && <div className="page-error">{error}</div>}

      {loading ? (
        <p className="page-loading">{t("Chargement…", "Loading…")}</p>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <p>{t("Aucune demande pour le moment.", "No requests yet.")}</p>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            {t("Soumettre une demande", "Submit a request")}
          </button>
        </div>
      ) : (
        <ul className="request-list">
          {requests.map((req) => {
            const s = STATUS_CONFIG[req.status];
            const cat = CATEGORY_OPTIONS.find((c) => c.value === req.category);
            return (
              <li key={req.id} className="request-item">
                <Link to={`/demandes/${req.id}`} className="request-item-link">
                  <div className="request-item-header">
                    <span className="request-title">{req.title}</span>
                    <span className={`status-badge ${s.cls}`}>{t(s.fr, s.en)}</span>
                  </div>
                  <div className="request-item-meta">
                    {cat && <span className="request-category">{t(cat.fr, cat.en)}</span>}
                    <span className="request-date">
                      {new Date(req.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
