import { useEffect, useState } from "react";
import { Eye, ArrowLeft } from "lucide-react";

import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/Modal";
import { useLocale } from "../i18n/LocaleProvider";
import {
  listNegotiations,
  subscribeToNegotiations,
  unsubscribeFromNegotiations,
  listNegotiationProposals
} from "../services/negotiationsService";
import type { Negotiation, NegotiationStatus, NegotiationProposal } from "../types/supabase";

const statuses: { value: NegotiationStatus | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Tous statuts", labelEn: "All statuses" },
  { value: "preparation", labelFr: "Préparation", labelEn: "Preparation" },
  { value: "in_progress", labelFr: "En cours", labelEn: "In progress" },
  { value: "stalled", labelFr: "En impasse", labelEn: "Stalled" },
  { value: "agreement_reached", labelFr: "Entente atteinte", labelEn: "Agreement reached" },
  { value: "ratified", labelFr: "Ratifiée", labelEn: "Ratified" },
  { value: "rejected", labelFr: "Rejetée", labelEn: "Rejected" }
];

const statusClasses: Record<NegotiationStatus, string> = {
  preparation: "status-preparation",
  in_progress: "status-in-progress",
  stalled: "status-stalled",
  agreement_reached: "status-agreement",
  ratified: "status-ratified",
  rejected: "status-rejected"
};

export function NegotiationsPage(): JSX.Element {
  const { t, language } = useLocale();
  const dateLocale = language === "fr" ? "fr-CA" : "en-CA";

  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
  const [statusFilter, setStatusFilter] = useState<NegotiationStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Modal state
  const [selectedNegotiation, setSelectedNegotiation] = useState<Negotiation | null>(null);
  const [proposals, setProposals] = useState<NegotiationProposal[]>([]);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const fetchNegotiations = async () => {
    const result = await listNegotiations({
      status: statusFilter === "all" ? undefined : statusFilter,
      search: search || undefined
    });
    setNegotiations(result);
  };

  useEffect(() => {
    setIsLoading(true);
    void fetchNegotiations().finally(() => setIsLoading(false));
  }, [statusFilter, search]);

  useEffect(() => {
    const channel = subscribeToNegotiations(() => {
      void fetchNegotiations();
    });
    return () => unsubscribeFromNegotiations(channel);
  }, [statusFilter, search]);

  const getStatusLabel = (stat: typeof statuses[0]) =>
    language === "en" ? stat.labelEn : stat.labelFr;

  const formatStatus = (status: NegotiationStatus) => {
    const statusConfig = statuses.find(s => s.value === status);
    return statusConfig ? getStatusLabel(statusConfig) : status;
  };

  return (
    <section className="stack">
      <div className="row spread align-center">
        <div>
          <h2>{t("Négociations", "Negotiations")}</h2>
          <p>{t("Suivi des négociations collectives", "Track collective bargaining")}</p>
        </div>
        <Button variant="ghost" onClick={() => window.location.href = "/"} icon={<ArrowLeft size={16} />}>
          {t("Retour", "Back")}
        </Button>
      </div>

      <Card className="filters">
        <Input
          placeholder={t("Rechercher par titre ou employeur...", "Search by title or employer...")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="input"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as NegotiationStatus | "all")}
        >
          {statuses.map((stat) => (
            <option key={stat.value} value={stat.value}>
              {getStatusLabel(stat)}
            </option>
          ))}
        </select>
      </Card>

      {isLoading ? <p>{t("Chargement...", "Loading...")}</p> : null}

      <div className="negotiations-list">
        {negotiations.map((negotiation) => (
          <Card key={negotiation.id} className="negotiation-row">
            <div>
              <h3>{negotiation.title}</h3>
              <p>{negotiation.employer_name}</p>
              {negotiation.sector && <p className="muted">{negotiation.sector}</p>}
            </div>
            <span className={`negotiation-status ${statusClasses[negotiation.status]}`}>
              {formatStatus(negotiation.status)}
            </span>
            {negotiation.next_meeting_date && (
              <span className="meeting-date">
                {new Date(negotiation.next_meeting_date).toLocaleDateString(dateLocale)}
              </span>
            )}
            <Button 
              variant="secondary" 
              onClick={() => {
                setSelectedNegotiation(negotiation);
                setIsModalLoading(true);
                void listNegotiationProposals(negotiation.id).then((result) => {
                  setProposals(result);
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

      {!isLoading && negotiations.length === 0 && (
        <Card className="empty-state">
          <p>{t("Aucune négociation trouvée.", "No negotiations found.")}</p>
        </Card>
      )}

      {/* Negotiation Details Modal */}
      <Modal
        isOpen={!!selectedNegotiation}
        onClose={() => {
          setSelectedNegotiation(null);
          setProposals([]);
        }}
        title={selectedNegotiation?.title ?? ""}
        size="lg"
      >
        {selectedNegotiation && (
          <div className="stack">
            <div className="negotiation-detail-header">
              <span className={`negotiation-status status-${selectedNegotiation.status}`}>
                {formatStatus(selectedNegotiation.status)}
              </span>
              {selectedNegotiation.next_meeting_date && (
                <span className="meeting-date">
                  {t("Prochaine réunion:", "Next meeting:")} {new Date(selectedNegotiation.next_meeting_date).toLocaleDateString(dateLocale)}
                </span>
              )}
            </div>

            <div className="field">
              <label>{t("Employeur", "Employer")}</label>
              <p>{selectedNegotiation.employer_name}</p>
            </div>

            {selectedNegotiation.sector && (
              <div className="field">
                <label>{t("Secteur", "Sector")}</label>
                <p>{selectedNegotiation.sector}</p>
              </div>
            )}

            {selectedNegotiation.description && (
              <div className="field">
                <label>{t("Description", "Description")}</label>
                <p>{selectedNegotiation.description}</p>
              </div>
            )}

            {selectedNegotiation.chief_negotiator && (
              <div className="field">
                <label>{t("Négociateur en chef", "Chief Negotiator")}</label>
                <p>{selectedNegotiation.chief_negotiator}</p>
              </div>
            )}

            {selectedNegotiation.negotiation_team && selectedNegotiation.negotiation_team.length > 0 && (
              <div className="field">
                <label>{t("Équipe de négociation", "Negotiation Team")}</label>
                <p>{selectedNegotiation.negotiation_team.join(", ")}</p>
              </div>
            )}

            <div className="field">
              <h4>{t("Propositions", "Proposals")} {proposals.length > 0 && `(${proposals.length})`}</h4>
              {isModalLoading ? (
                <p className="muted">{t("Chargement des propositions...", "Loading proposals...")}</p>
              ) : proposals.length === 0 ? (
                <p className="muted">{t("Aucune proposition pour cette négociation.", "No proposals for this negotiation.")}</p>
              ) : (
                <div className="proposals-list">
                  {proposals.map((proposal) => (
                    <Card key={proposal.id} className="proposal-card">
                      <div className="proposal-header">
                        <span className={`proposal-status status-${proposal.status}`}>
                          {proposal.status}
                        </span>
                        <span className="proposal-category">{proposal.category}</span>
                      </div>
                      <p className="proposal-description">{proposal.description}</p>
                      {proposal.union_position && (
                        <div className="proposal-position">
                          <strong>{t("Position syndicale:", "Union position:")}</strong> {proposal.union_position}
                        </div>
                      )}
                      {proposal.employer_response && (
                        <div className="proposal-position">
                          <strong>{t("Réponse employeur:", "Employer response:")}</strong> {proposal.employer_response}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <Button variant="secondary" onClick={() => setSelectedNegotiation(null)}>
                {t("Fermer", "Close")}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
