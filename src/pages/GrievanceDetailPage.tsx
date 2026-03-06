import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import {
  addGrievanceComment,
  getGrievanceById,
  listGrievanceComments,
  subscribeToGrievances,
  unsubscribeFromGrievances
} from "../services/grievancesService";
import {
  listGrievanceTasks,
  createGrievanceTask,
  updateGrievanceTask,
  type GrievanceTask
} from "../services/grievanceTasksService";
import {
  sendGrievanceNotificationAndUpdate,
  type NotificationResult
} from "../services/notificationService";
import { isOwnerRole, useUserRole } from "../auth/useUserRole";
import { useLocale } from "../i18n/LocaleProvider";
import type { Grievance, GrievanceComment } from "../types/supabase";

type GrievanceRouteParams = {
  grievanceId: string;
};

type GrievanceTab = "details" | "messages" | "tasks" | "history";


const useTabLabelMap = (t: (fr: string, en: string) => string): Record<GrievanceTab, string> => ({
  details: t("Détails", "Details"),
  messages: t("Messages", "Messages"),
  tasks: t("Tâches", "Tasks"),
  history: t("Historique", "History")
});

const useStatusLabelMap = (t: (fr: string, en: string) => string): Record<Grievance["status"], string> => ({
  submitted: t("Soumise", "Submitted"),
  under_review: t("En révision", "Under review"),
  in_negotiation: t("En négociation", "In negotiation"),
  resolved: t("Résolue", "Resolved"),
  withdrawn: t("Retirée", "Withdrawn"),
  escalated: t("Escaladée", "Escalated")
});

const categoryLabelsFr: Record<Grievance["category"], string> = {
  working_conditions: "Conditions de travail",
  discrimination: "Discrimination",
  harassment: "Harcèlement",
  wages: "Salaires",
  benefits: "Avantages sociaux",
  termination: "Congédiement",
  other: "Autre"
};

const categoryLabelsEn: Record<Grievance["category"], string> = {
  working_conditions: "Working conditions",
  discrimination: "Discrimination",
  harassment: "Harassment",
  wages: "Wages",
  benefits: "Benefits",
  termination: "Termination",
  other: "Other"
};

function formatDateTime(dateValue: string, language: string): string {
  return new Date(dateValue).toLocaleString(language === "fr" ? "fr-CA" : "en-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

type NotifyStatus = "idle" | "sending" | "sent" | "error";

export function GrievanceDetailPage(): JSX.Element {
  const { grievanceId } = useParams<GrievanceRouteParams>();
  const navigate = useNavigate();
  const { role } = useUserRole();
  const { t, language } = useLocale();
  const canManage = isOwnerRole(role);

  const [grievance, setGrievance] = useState<Grievance | null>(null);
  const [comments, setComments] = useState<GrievanceComment[]>([]);
  const [activeTab, setActiveTab] = useState<GrievanceTab>("details");
  const [taskInput, setTaskInput] = useState("");
  const [tasks, setTasks] = useState<GrievanceTask[]>([]);
  const [commentInput, setCommentInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Owner / admin notification panel
  const [ownerPanelOpen, setOwnerPanelOpen] = useState(false);
  const [stewardName, setStewardName] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [scheduledTime, setScheduledTime] = useState("09:00");
  const [memberEmail, setMemberEmail] = useState("");
  const [notifyStatus, setNotifyStatus] = useState<NotifyStatus>("idle");

  // Loading lock
  const isProcessingRef = useRef(false);
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const tabLabelMap = useTabLabelMap(t);
  const statusLabelMap = useStatusLabelMap(t);

  const loadGrievance = async (id: string) => {
    const [grievanceData, commentData, taskData] = await Promise.all([
      getGrievanceById(id),
      listGrievanceComments(id),
      listGrievanceTasks(id).catch(() => [])
    ]);
    setGrievance(grievanceData);
    setComments(commentData);
    setTasks(taskData);
  };

  useEffect(() => {
    if (!grievanceId) return;
    setIsLoading(true);
    void loadGrievance(grievanceId).finally(() => setIsLoading(false));
  }, [grievanceId]);

  useEffect(() => {
    const channel = subscribeToGrievances(() => {
      if (grievanceId) void loadGrievance(grievanceId);
    });
    return () => {
      unsubscribeFromGrievances(channel);
    };
  }, [grievanceId]);

  useEffect(() => {
    if (ownerPanelOpen && grievance?.member_email && !memberEmail) {
      setMemberEmail(grievance.member_email);
    }
  }, [ownerPanelOpen, grievance, memberEmail]);

  const handleAddComment = async () => {
    if (!grievance || !commentInput.trim()) return;
    setIsSending(true);
    try {
      const created = await addGrievanceComment(grievance.id, commentInput.trim());
      setComments((prev) => [...prev, created]);
      setCommentInput("");
    } finally {
      setIsSending(false);
    }
  };

  const handleAddTask = async () => {
    if (!grievance || !taskInput.trim()) return;
    try {
      const created = await createGrievanceTask(grievance.id, taskInput.trim());
      setTasks((prev) => [...prev, created]);
      setTaskInput("");
    } catch (err) {
      console.error("[GrievanceDetailPage] Failed to add task:", err);
    }
  };

  const handleToggleTask = async (task: GrievanceTask) => {
    try {
      const updated = await updateGrievanceTask(task.id, { done: !task.done });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      console.error("[GrievanceDetailPage] Failed to update task:", err);
    }
  };

  const handleNotifyMember = async () => {
    if (isProcessingRef.current) return;
    if (!grievance || !memberEmail.trim() || !stewardName.trim() || !scheduledAt) return;

    const isoScheduled = `${scheduledAt}T${scheduledTime}:00`;
    const selectedDate = new Date(isoScheduled);
    const now = new Date();
    if (selectedDate < now) {
      setNotifyStatus("error");
      return;
    }

    isProcessingRef.current = true;
    setNotifyStatus("sending");

    try {
      const result: NotificationResult = await sendGrievanceNotificationAndUpdate({
        grievanceId: grievance.id,
        stewardName: stewardName.trim(),
        scheduledAt: isoScheduled,
        memberEmail: memberEmail.trim(),
        memberName: grievance.member_name,
        grievanceType: grievance.title
      });

      if (result.grievance) {
        setGrievance(result.grievance);
      }

      if (result.warning) {
        setNotifyStatus("error");
      } else {
        setNotifyStatus("sent");
      }
    } catch (err) {
      console.error("[GrievanceDetailPage] Failed to send notification:", err);
      setNotifyStatus("error");
    } finally {
      isProcessingRef.current = false;
    }
  };

  const getCategoryLabel = (category: Grievance["category"]): string => {
    return t(categoryLabelsFr[category], categoryLabelsEn[category]);
  };

  const historyItems = useMemo(() => {
    if (!grievance) return [];
    const base = [
      {
        id: "created",
        title: t("Plainte créée", "Grievance created"),
        subtitle: `${t("Par:", "By:")} ${grievance.member_name}`,
        timestamp: grievance.created_at
      }
    ];
    return [
      ...base,
      ...comments.map((comment) => ({
        id: comment.id,
        title: t("Commentaire ajouté", "Comment added"),
        subtitle: comment.body,
        timestamp: comment.created_at
      }))
    ];
  }, [comments, grievance, t]);

  const hasMessages = comments.length > 0;

  const renderTabContent = () => {
    if (!grievance) return null;

    if (activeTab === "details") {
      return (
        <div className="grievance-followup-cards stack">
          <Card className="stack">
            <h3>{t("Informations du membre", "Member Information")}</h3>
            <div className="service-grid-2">
              <div className="field">
                <label>{t("Nom", "Name")}</label>
                <p>{grievance.member_name}</p>
              </div>
              <div className="field">
                <label>{t("Courriel", "Email")}</label>
                <p>{grievance.member_email || "—"}</p>
              </div>
              <div className="field">
                <label>{t("Téléphone", "Phone")}</label>
                <p>{grievance.member_phone || "—"}</p>
              </div>
              <div className="field">
                <label>{t("Catégorie", "Category")}</label>
                <p>{getCategoryLabel(grievance.category)}</p>
              </div>
            </div>
          </Card>

          <Card className="stack">
            <h3>{t("Informations de l'employeur", "Employer Information")}</h3>
            <div className="service-grid-2">
              <div className="field">
                <label>{t("Employeur", "Employer")}</label>
                <p>{grievance.employer_name || "—"}</p>
              </div>
              <div className="field">
                <label>{t("Lieu de travail", "Workplace")}</label>
                <p>{grievance.workplace_location || "—"}</p>
              </div>
            </div>
          </Card>

          <Card className="stack">
            <h3>{t("Description de la plainte", "Grievance Description")}</h3>
            <p className="grievance-description">
              {grievance.description || t("Aucune description fournie.", "No description provided.")}
            </p>
          </Card>

          <Card className="stack">
            <h3>{t("Informations de la plainte", "Grievance Information")}</h3>
            <div className="service-grid-2">
              <div className="field">
                <label>{t("Créée le", "Created on")}</label>
                <p>{formatDateTime(grievance.created_at, language)}</p>
              </div>
              <div className="field">
                <label>{t("Mise à jour le", "Updated on")}</label>
                <p>{formatDateTime(grievance.updated_at, language)}</p>
              </div>
              {grievance.resolution_date && (
                <div className="field">
                  <label>{t("Date de résolution", "Resolution date")}</label>
                  <p>{formatDateTime(grievance.resolution_date, language)}</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      );
    }

    if (activeTab === "messages") {
      return (
        <Card className="stack">
          <div className="grievance-messages-panel">
            {hasMessages ? (
              <div className="stack">
                {comments.map((comment) => (
                  <article key={comment.id} className="comment">
                    <p>{comment.body}</p>
                    <small>{formatDateTime(comment.created_at, language)}</small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grievance-empty-state">
                <p className="grievance-empty-icon">💬</p>
                <p>{t("Aucun message", "No messages")}</p>
              </div>
            )}
          </div>

          <div className="grievance-composer">
            <Input
              placeholder={t("Écrire un message...", "Write a message...")}
              value={commentInput}
              onChange={(event) => setCommentInput(event.target.value)}
            />
            <div className="grievance-composer-actions">
              <Button
                onClick={() => void handleAddComment()}
                disabled={isSending || !commentInput.trim()}
              >
                {t("Envoyer", "Send")}
              </Button>
            </div>
          </div>
        </Card>
      );
    }

    if (activeTab === "tasks") {
      return (
        <Card className="stack">
          {tasks.length === 0 ? (
            <p className="muted">{t("Aucune tâche", "No tasks")}</p>
          ) : (
            <div className="stack">
              {tasks.map((task) => (
                <label className="grievance-task-row" key={task.id}>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => void handleToggleTask(task)}
                  />
                  <span>{task.label}</span>
                </label>
              ))}
            </div>
          )}
          <div className="row">
            <Input
              placeholder={t("Ajouter une tâche", "Add a task")}
              value={taskInput}
              onChange={(event) => setTaskInput(event.target.value)}
            />
            <Button variant="secondary" onClick={() => void handleAddTask()}>
              {t("Ajouter", "Add")}
            </Button>
          </div>
        </Card>
      );
    }

    return (
      <Card className="stack">
        <div className="stack">
          {historyItems.map((item) => (
            <article key={item.id} className="grievance-history-row">
              <strong>{item.title}</strong>
              <p>{item.subtitle}</p>
              <small>{formatDateTime(item.timestamp, language)}</small>
            </article>
          ))}
        </div>
      </Card>
    );
  };

  if (!grievanceId) {
    return <p>{t("Identifiant de plainte manquant.", "Grievance ID missing.")}</p>;
  }

  if (isLoading) {
    return <p>{t("Chargement de la plainte...", "Loading grievance...")}</p>;
  }

  if (!grievance) {
    return (
      <Card className="stack">
        <h2>{t("Plainte introuvable", "Grievance not found")}</h2>
        <Button variant="secondary" onClick={() => navigate("/plaintes")}>
          {t("Retour aux plaintes", "Back to grievances")}
        </Button>
      </Card>
    );
  }

  return (
    <section className="grievance-followup-page stack">
      <div className="grievance-followup-header row spread align-center">
        <div className="row align-center">
          <h2 className="grievance-followup-id">{grievance.id}</h2>
          <span className={`grievance-status grievance-status-${grievance.status}`}>
            {statusLabelMap[grievance.status]}
          </span>
        </div>
        <Button variant="ghost" onClick={() => navigate("/plaintes")}>
          {t("Retour", "Back")}
        </Button>
      </div>

      <div className="grievance-tab-strip" role="tablist" aria-label={t("Sections de la plainte", "Grievance sections")}>
        {(Object.keys(tabLabelMap) as GrievanceTab[]).map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            className={activeTab === tabKey ? "grievance-tab is-active" : "grievance-tab"}
            onClick={() => setActiveTab(tabKey)}
            role="tab"
            aria-selected={activeTab === tabKey}
          >
            {tabLabelMap[tabKey]}
          </button>
        ))}
      </div>

      <div className="grievance-tab-panel" role="tabpanel">
        {renderTabContent()}
      </div>

      {canManage && (
        <div className="owner-panel">
          <button
            type="button"
            className="owner-panel-toggle"
            onClick={() => setOwnerPanelOpen((prev) => !prev)}
            aria-expanded={ownerPanelOpen}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
            </svg>
            {t("Actions délégué", "Delegate actions")}
            <span className="owner-panel-chevron" aria-hidden>{ownerPanelOpen ? "▲" : "▼"}</span>
          </button>

          {ownerPanelOpen && (
            <Card className="stack owner-panel-body">
              <h3>{t("Assigner un délégué & notifier le membre", "Assign delegate & notify member")}</h3>
              <p className="muted" style={{ fontSize: "0.82rem" }}>
                {t("Une fois le délégué assigné et la date confirmée, le membre recevra une notification.", "Once the delegate is assigned and the date confirmed, the member will receive a notification.")}
              </p>

              <div className="service-grid-2">
                <div className="field">
                  <label htmlFor="steward-name">{t("Nom du délégué", "Delegate name")} *</label>
                  <Input
                    id="steward-name"
                    placeholder={t("Jean Dupont", "John Smith")}
                    value={stewardName}
                    onChange={(e) => setStewardName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="member-email">{t("Courriel du membre", "Member email")} *</label>
                  <Input
                    id="member-email"
                    type="email"
                    placeholder="membre@exemple.com"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="scheduled-date">{t("Date prévue", "Scheduled date")} *</label>
                  <Input
                    id="scheduled-date"
                    type="date"
                    min={today}
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="scheduled-time">{t("Heure prévue", "Scheduled time")} *</label>
                  <Input
                    id="scheduled-time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
              </div>

              {notifyStatus === "sent" && (
                <p className="feedback-ok">{t("Notification envoyée avec succès.", "Notification sent successfully.")}</p>
              )}
              {notifyStatus === "error" && (
                <p className="feedback-error">
                  {t("Erreur lors de l'envoi. Vérifiez l'adresse et la date.", "Error sending. Check email address and date.")}
                </p>
              )}

              <div className="row">
                <Button
                  onClick={() => void handleNotifyMember()}
                  disabled={
                    notifyStatus === "sending" ||
                    isProcessingRef.current ||
                    !stewardName.trim() ||
                    !memberEmail.trim() ||
                    !scheduledAt
                  }
                >
                  {notifyStatus === "sending" ? t("Envoi en cours…", "Sending…") : t("Confirmer et notifier", "Confirm and notify")}
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </section>
  );
}
