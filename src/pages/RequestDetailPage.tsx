import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getRequestById,
  listRequestComments,
  addRequestComment,
} from "../services/requestsService";
import type { Request, RequestComment } from "../types/supabase";

// ─── Status & category labels ─────────────────────────────────────────────────

const STATUS_CONFIG: Record<Request["status"], { fr: string; en: string; cls: string }> = {
  submitted: { fr: "Soumis", en: "Submitted", cls: "status-submitted" },
  assigned: { fr: "Assigné", en: "Assigned", cls: "status-assigned" },
  in_progress: { fr: "En cours", en: "In Progress", cls: "status-progress" },
  completed: { fr: "Complété", en: "Completed", cls: "status-completed" },
  rejected: { fr: "Refusé", en: "Rejected", cls: "status-rejected" },
  on_hold: { fr: "En attente", en: "On Hold", cls: "status-hold" },
};

const CATEGORY_LABELS: Record<Request["category"], { fr: string; en: string }> = {
  plumbing: { fr: "Plomberie", en: "Plumbing" },
  electrical: { fr: "Électricité", en: "Electrical" },
  hvac: { fr: "Chauffage/Climatisation", en: "HVAC" },
  structural: { fr: "Structure", en: "Structural" },
  common_area: { fr: "Parties communes", en: "Common Area" },
  appliance: { fr: "Électroménager", en: "Appliance" },
  pest: { fr: "Insectes/Rongeurs", en: "Pest Control" },
  other: { fr: "Autre", en: "Other" },
};

const PRIORITY_LABELS: Record<Request["priority"], { fr: string; en: string; cls: string }> = {
  low: { fr: "Faible", en: "Low", cls: "priority-low" },
  medium: { fr: "Moyenne", en: "Medium", cls: "priority-medium" },
  high: { fr: "Haute", en: "High", cls: "priority-high" },
  urgent: { fr: "Urgente", en: "Urgent", cls: "priority-urgent" },
};

// ─── Main page ────────────────────────────────────────────────────────────────

export function RequestDetailPage(): JSX.Element {
  const { requestId } = useParams<{ requestId: string }>();
  const { t } = useLocale();

  const [request, setRequest] = useState<Request | null>(null);
  const [comments, setComments] = useState<RequestComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentBody, setCommentBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!requestId) return;
    setLoading(true);
    void Promise.all([
      getRequestById(requestId),
      listRequestComments(requestId),
    ])
      .then(([req, cmts]) => {
        setRequest(req);
        setComments(cmts);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  }, [requestId]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId || !commentBody.trim()) return;
    setSubmitting(true);
    try {
      const comment = await addRequestComment(requestId, commentBody.trim());
      setComments((prev) => [...prev, comment]);
      setCommentBody("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-loading"><p>{t("Chargement…", "Loading…")}</p></div>;
  if (error) return <div className="page-error"><p>{error}</p></div>;
  if (!request) {
    return (
      <div className="page-empty">
        <p>{t("Demande introuvable.", "Request not found.")}</p>
        <Link to="/demandes">{t("← Retour", "← Back")}</Link>
      </div>
    );
  }

  const status = STATUS_CONFIG[request.status];
  const category = CATEGORY_LABELS[request.category];
  const priority = PRIORITY_LABELS[request.priority];

  return (
    <section className="page-section">
      <Link to="/demandes" className="back-link">
        ← {t("Mes demandes", "My Requests")}
      </Link>

      <div className="detail-card">
        <div className="detail-card-header">
          <h2 className="page-title">{request.title}</h2>
          <span className={`status-badge ${status.cls}`}>{t(status.fr, status.en)}</span>
        </div>

        <dl className="detail-list">
          <div className="detail-row">
            <dt>{t("Catégorie", "Category")}</dt>
            <dd>{t(category.fr, category.en)}</dd>
          </div>
          <div className="detail-row">
            <dt>{t("Priorité", "Priority")}</dt>
            <dd>
              <span className={`priority-badge ${priority.cls}`}>{t(priority.fr, priority.en)}</span>
            </dd>
          </div>
          <div className="detail-row">
            <dt>{t("Soumis le", "Submitted")}</dt>
            <dd>{new Date(request.created_at).toLocaleString()}</dd>
          </div>
          {request.assigned_to && (
            <div className="detail-row">
              <dt>{t("Assigné à", "Assigned to")}</dt>
              <dd>{request.assigned_to}</dd>
            </div>
          )}
          {request.completed_at && (
            <div className="detail-row">
              <dt>{t("Complété le", "Completed")}</dt>
              <dd>{new Date(request.completed_at).toLocaleString()}</dd>
            </div>
          )}
        </dl>

        {request.description && (
          <div className="detail-description">
            <h4>{t("Description", "Description")}</h4>
            <pre className="description-body">{request.description}</pre>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="subsection">
        <h3 className="subsection-title">{t("Commentaires", "Comments")}</h3>

        {comments.length === 0 ? (
          <p className="empty-note">{t("Aucun commentaire.", "No comments yet.")}</p>
        ) : (
          <ul className="comment-list">
            {comments.map((c) => (
              <li key={c.id} className="comment-item">
                <p className="comment-body">{c.body}</p>
                <span className="comment-date">{new Date(c.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}

        <form className="comment-form" onSubmit={(e) => void handleAddComment(e)}>
          <textarea
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            rows={3}
            placeholder={t("Ajouter un commentaire…", "Add a comment…")}
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || !commentBody.trim()}
          >
            {submitting ? t("Envoi…", "Sending…") : t("Envoyer", "Send")}
          </button>
        </form>
      </div>
    </section>
  );
}
