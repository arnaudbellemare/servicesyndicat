import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Eye, ExternalLink, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Modal } from "../components/Modal";
import { useLocale } from "../i18n/LocaleProvider";
import { listGrievances } from "../services/grievancesService";
import { listNegotiations, listNegotiationProposals } from "../services/negotiationsService";
import { listDues } from "../services/duesService";
import type { Grievance, MemberDues, Negotiation, NegotiationProposal } from "../types/supabase";

const trackingMeta = {
  plaintes: {
    titleFr: "Suivi des Plaintes",
    titleEn: "Grievance Tracking",
    subtitleFr: "Consultez l'état de vos plaintes syndicales.",
    subtitleEn: "Check the status of your union grievances."
  },
  negociations: {
    titleFr: "Suivi des Négociations",
    titleEn: "Negotiation Tracking",
    subtitleFr: "État des négociations collectives en cours.",
    subtitleEn: "Status of ongoing collective bargaining."
  },
  cotisations: {
    titleFr: "Suivi des Cotisations",
    titleEn: "Dues Tracking",
    subtitleFr: "Historique et statut de vos paiements.",
    subtitleEn: "Payment history and status."
  },
  assemblees: {
    titleFr: "Suivi des Assemblées",
    titleEn: "Assembly Tracking",
    subtitleFr: "Prochaines réunions et votes.",
    subtitleEn: "Upcoming meetings and votes."
  },
  ressources: {
    titleFr: "Ressources",
    titleEn: "Resources",
    subtitleFr: "Documents et outils syndicaux.",
    subtitleEn: "Union documents and tools."
  }
} as const;

type TrackingCategoryId = keyof typeof trackingMeta;
type TrackingParams = {
  categoryId: string;
};

function isTrackingCategory(value: string): value is TrackingCategoryId {
  return value in trackingMeta;
}

export function TrackingCategoryPage(): JSX.Element {
  const { t, language } = useLocale();
  const dateLocale = language === "fr" ? "fr-CA" : "en-CA";
  const { categoryId: rawCategoryId } = useParams<TrackingParams>();
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [negotiations, setNegotiations] = useState<Negotiation[]>([]);
  const [dues, setDues] = useState<MemberDues[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal state for negotiations
  const [selectedNegotiation, setSelectedNegotiation] = useState<Negotiation | null>(null);
  const [proposals, setProposals] = useState<NegotiationProposal[]>([]);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const categoryId = rawCategoryId ?? "";
  const isValid = isTrackingCategory(categoryId);

  useEffect(() => {
    if (!isValid) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);

    if (categoryId === "plaintes") {
      void listGrievances().then((result) => {
        setGrievances(result);
        setIsLoading(false);
      });
    } else if (categoryId === "negociations") {
      void listNegotiations().then((result) => {
        setNegotiations(result);
        setIsLoading(false);
      });
    } else if (categoryId === "cotisations") {
      void listDues().then((result) => {
        setDues(result);
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, [categoryId, isValid]);

  if (!isValid) {
    return (
      <Card className="stack">
        <h2>{t("Catégorie inconnue", "Unknown category")}</h2>
        <Link to="/suivi">{t("Retour au suivi", "Back to tracking")}</Link>
      </Card>
    );
  }

  const meta = trackingMeta[categoryId];

  return (
    <section className="tracking-category stack">
      <div className="tracking-category-header">
        <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
          <Link className="tracking-menu-link" to="/suivi">
            ← {t("Menu", "Menu")}
          </Link>
          <Button variant="ghost" onClick={() => window.location.href = "/"} icon={<ArrowLeft size={16} />}>
            {t("Retour", "Back")}
          </Button>
        </div>
        <h2>{t(meta.titleFr, meta.titleEn)}</h2>
        <p>{t(meta.subtitleFr, meta.subtitleEn)}</p>
      </div>

      {categoryId === "plaintes" && (
        <Card className="stack">
          {isLoading ? (
            <p>{t("Chargement...", "Loading...")}</p>
          ) : grievances.length === 0 ? (
            <p className="muted">{t("Aucune plainte.", "No grievances.")}</p>
          ) : (
            grievances.map((g) => (
              <article className="tracking-row" key={g.id}>
                <div>
                  <strong>{g.title}</strong>
                  <p className="muted">{g.member_name}</p>
                </div>
                <div className="tracking-status">
                  <span className={`grievance-status grievance-status-${g.status}`}>
                    {g.status}
                  </span>
                  <Link
                    to={`/plaintes/${g.id}`}
                    className="btn btn-secondary btn-with-icon"
                  >
                    <ExternalLink size={16} style={{ marginRight: "6px" }} />
                    {t("Ouvrir", "Open")}
                  </Link>
                </div>
              </article>
            ))
          )}
        </Card>
      )}

      {categoryId === "negociations" && (
        <Card className="stack">
          {isLoading ? (
            <p>{t("Chargement...", "Loading...")}</p>
          ) : negotiations.length === 0 ? (
            <p className="muted">{t("Aucune négociation.", "No negotiations.")}</p>
          ) : (
            negotiations.map((n) => (
              <article className="tracking-row" key={n.id}>
                <div>
                  <strong>{n.title}</strong>
                  <p className="muted">{n.employer_name}</p>
                </div>
                <div className="tracking-status">
                  <span className={`negotiation-status status-${n.status}`}>
                    {n.status}
                  </span>
                  <Button 
                    variant="secondary" 
                    onClick={() => {
                      setSelectedNegotiation(n);
                      setIsModalLoading(true);
                      void listNegotiationProposals(n.id).then((result) => {
                        setProposals(result);
                        setIsModalLoading(false);
                      });
                    }}
                    className="btn-with-icon"
                  >
                    <Eye size={16} style={{ marginRight: "6px" }} />
                    {t("Voir", "View")}
                  </Button>
                </div>
              </article>
            ))
          )}
        </Card>
      )}

      {categoryId === "cotisations" && (
        <Card className="stack">
          {isLoading ? (
            <p>{t("Chargement...", "Loading...")}</p>
          ) : dues.length === 0 ? (
            <p className="muted">{t("Aucune cotisation.", "No dues.")}</p>
          ) : (
            dues.map((d) => (
              <article className="tracking-row" key={d.id}>
                <div>
                  <strong>{d.period_month}/{d.period_year}</strong>
                  <p className="muted">{d.amount_due} $</p>
                </div>
                <div className="tracking-status">
                  <span className={`dues-status status-${d.status}`}>
                    {d.status}
                  </span>
                </div>
              </article>
            ))
          )}
        </Card>
      )}

      {(categoryId === "assemblees" || categoryId === "ressources") && (
        <Card className="stack">
          <p className="muted">
            {t("Cette section sera disponible prochainement.", "This section will be available soon.")}
          </p>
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

            {selectedNegotiation.next_meeting_date && (
              <div className="field">
                <label>{t("Prochaine réunion", "Next meeting")}</label>
                <p>{new Date(selectedNegotiation.next_meeting_date).toLocaleDateString(dateLocale)}</p>
              </div>
            )}

            <div className="field">
              <h4>{t("Propositions", "Proposals")} {proposals.length > 0 && `(${proposals.length})`}</h4>
              {isModalLoading ? (
                <p className="muted">{t("Chargement...", "Loading...")}</p>
              ) : proposals.length === 0 ? (
                <p className="muted">{t("Aucune proposition.", "No proposals.")}</p>
              ) : (
                <div className="proposals-list">
                  {proposals.map((proposal) => (
                    <Card key={proposal.id} className="proposal-card">
                      <span className={`proposal-status status-${proposal.status}`}>
                        {proposal.status}
                      </span>
                      <p>{proposal.description}</p>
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
