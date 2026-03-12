import { useEffect, useState } from "react";
import { Eye, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Modal } from "../components/Modal";
import { useLocale } from "../i18n/LocaleProvider";
import { listAssemblies, subscribeToAssemblies, unsubscribeFromAssemblies, listAssemblyAttendance } from "../services/assembliesService";
import type { Assembly, AssemblyStatus, AssemblyType, AssemblyAttendance } from "../types/supabase";

const types: { value: AssemblyType | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Tous types", labelEn: "All types" },
  { value: "general", labelFr: "Assemblée générale", labelEn: "General assembly" },
  { value: "special", labelFr: "Assemblée spéciale", labelEn: "Special assembly" },
  { value: "ratification", labelFr: "Ratification", labelEn: "Ratification" },
  { value: "strike_vote", labelFr: "Vote de grève", labelEn: "Strike vote" }
];

const statuses: { value: AssemblyStatus | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Tous statuts", labelEn: "All statuses" },
  { value: "scheduled", labelFr: "Planifiée", labelEn: "Scheduled" },
  { value: "in_progress", labelFr: "En cours", labelEn: "In progress" },
  { value: "completed", labelFr: "Terminée", labelEn: "Completed" },
  { value: "postponed", labelFr: "Reportée", labelEn: "Postponed" },
  { value: "cancelled", labelFr: "Annulée", labelEn: "Cancelled" }
];

export function AssembliesPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const dateLocale = language === "fr" ? "fr-CA" : "en-CA";
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [typeFilter, setTypeFilter] = useState<AssemblyType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<AssemblyStatus | "all">("all");
  const [isLoading, setIsLoading] = useState(true);

  // Modal state
  const [selectedAssembly, setSelectedAssembly] = useState<Assembly | null>(null);
  const [attendance, setAttendance] = useState<AssemblyAttendance[]>([]);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const fetchAssemblies = async () => {
    const result = await listAssemblies({
      type: typeFilter === "all" ? undefined : typeFilter,
      status: statusFilter === "all" ? undefined : statusFilter
    });
    setAssemblies(result);
  };

  useEffect(() => {
    setIsLoading(true);
    void fetchAssemblies().finally(() => setIsLoading(false));
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    const channel = subscribeToAssemblies(() => void fetchAssemblies());
    return () => unsubscribeFromAssemblies(channel);
  }, [typeFilter, statusFilter]);

  const getTypeLabel = (type: typeof types[0]) =>
    language === "en" ? type.labelEn : type.labelFr;

  const getStatusLabel = (status: typeof statuses[0]) =>
    language === "en" ? status.labelEn : status.labelFr;

  return (
    <section className="stack">
      <div className="row spread align-center">
        <div>
          <h2>{t("Assemblées", "Assemblies")}</h2>
          <p>{t("Réunions et votes syndicaux", "Union meetings and votes")}</p>
        </div>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>

      <Card className="filters">
        <select
          className="input"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as AssemblyType | "all")}
        >
          {types.map((t) => (
            <option key={t.value} value={t.value}>
              {getTypeLabel(t)}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as AssemblyStatus | "all")}
        >
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {getStatusLabel(s)}
            </option>
          ))}
        </select>
      </Card>

      {isLoading ? <p>{t("Chargement...", "Loading...")}</p> : null}

      <div className="assemblies-list">
        {assemblies.map((assembly) => (
          <Card key={assembly.id} className="assembly-row">
            <div>
              <h3>{assembly.title}</h3>
              <p>
                {new Date(assembly.scheduled_date).toLocaleString(dateLocale, {
                  dateStyle: "full",
                  timeStyle: "short"
                })}
              </p>
              {assembly.location && <p className="muted">📍 {assembly.location}</p>}
            </div>
            <span className={`assembly-status status-${assembly.status}`}>
              {getStatusLabel(statuses.find(s => s.value === assembly.status) || statuses[0])}
            </span>
            <Button 
              variant="secondary"
              onClick={() => {
                setSelectedAssembly(assembly);
                setRegistrationSuccess(false);
                setIsModalLoading(true);
                void listAssemblyAttendance(assembly.id).then((result) => {
                  setAttendance(result);
                  setIsModalLoading(false);
                });
              }}
              className="btn-with-icon"
            >
              <Eye size={16} style={{ marginRight: "6px" }} />
              {t("Détails", "Details")}
            </Button>
          </Card>
        ))}
      </div>

      {!isLoading && assemblies.length === 0 && (
        <Card className="empty-state">
          <p>{t("Aucune assemblée trouvée.", "No assemblies found.")}</p>
        </Card>
      )}

      {/* Assembly Details Modal */}
      <Modal
        isOpen={!!selectedAssembly}
        onClose={() => {
          setSelectedAssembly(null);
          setAttendance([]);
          setRegistrationSuccess(false);
        }}
        title={selectedAssembly?.title ?? ""}
        size="lg"
      >
        {selectedAssembly && (
          <div className="stack">
            {isModalLoading && <p>{t("Chargement...", "Loading...")}</p>}
            
            {!isModalLoading && attendance.length > 0 && (
              <div className="field">
                <label>{t("Participants inscrits", "Registered participants")}</label>
                <p>{attendance.length} {t("personnes", "people")}</p>
              </div>
            )}
            
            <div className="assembly-detail-header">
              <span className={`assembly-status status-${selectedAssembly.status}`}>
                {getStatusLabel(statuses.find(s => s.value === selectedAssembly.status) || statuses[0])}
              </span>
              <span className="assembly-type">
                {getTypeLabel(types.find(t => t.value === selectedAssembly.type) || types[0])}
              </span>
            </div>

            <div className="field">
              <label>{t("Date et heure", "Date and time")}</label>
              <p>
                {new Date(selectedAssembly.scheduled_date).toLocaleString(dateLocale, {
                  dateStyle: "full",
                  timeStyle: "short"
                })}
              </p>
            </div>

            {selectedAssembly.location && (
              <div className="field">
                <label>{t("Lieu", "Location")}</label>
                <p>📍 {selectedAssembly.location}</p>
              </div>
            )}

            {selectedAssembly.virtual_link && (
              <div className="field">
                <label>{t("Lien virtuel", "Virtual link")}</label>
                <a 
                  href={selectedAssembly.virtual_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="virtual-link"
                >
                  {t("Rejoindre la réunion en ligne", "Join online meeting")} →
                </a>
              </div>
            )}

            {selectedAssembly.description && (
              <div className="field">
                <label>{t("Description", "Description")}</label>
                <p>{selectedAssembly.description}</p>
              </div>
            )}

            <div className="field">
              <label>{t("Quorum", "Quorum")}</label>
              <p>
                {selectedAssembly.quorum_achieved 
                  ? t("Quorum atteint ✓", "Quorum achieved ✓")
                  : t("Quorum requis: {count} personnes", "Quorum required: {count} people").replace("{count}", String(selectedAssembly.quorum_required))
                }
              </p>
            </div>

            {registrationSuccess && (
              <p className="feedback-ok">
                {t("Inscription confirmée! Vous recevrez une confirmation par courriel.", 
                   "Registration confirmed! You will receive a confirmation by email.")}
              </p>
            )}

            <div className="modal-footer">
              <Button variant="secondary" onClick={() => setSelectedAssembly(null)}>
                {t("Fermer", "Close")}
              </Button>
              {selectedAssembly.status === "scheduled" && (
                <Button 
                  onClick={() => {
                    setIsRegistering(true);
                    // Simulate registration
                    setTimeout(() => {
                      setIsRegistering(false);
                      setRegistrationSuccess(true);
                    }, 1000);
                  }}
                  disabled={isRegistering || registrationSuccess}
                >
                  {isRegistering 
                    ? t("Inscription...", "Registering...")
                    : registrationSuccess
                      ? t("Inscrit ✓", "Registered ✓")
                      : t("S'inscrire", "Register")
                  }
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
