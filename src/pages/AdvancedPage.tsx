import { useState } from "react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";

interface JotformVote {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  formUrl: string;
  deadline: string;
  hasVoted: boolean;
  type: "vote" | "survey" | "opinion";
}

interface CAMeeting {
  id: string;
  date: string;
  titleFr: string;
  titleEn: string;
  summaryFr: string;
  summaryEn: string;
  resolutions: Resolution[];
  documents: Document[];
}

interface Resolution {
  id: string;
  number: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  adopted: boolean;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
}

interface Document {
  id: string;
  nameFr: string;
  nameEn: string;
  url: string;
  type: "pdf" | "doc" | "link";
}

// Mock data - would come from Supabase
const mockJotformVotes: JotformVote[] = [
  {
    id: "vote-1",
    titleFr: "Vote de ratification - Convention collective 2026-2029",
    titleEn: "Ratification vote - Collective agreement 2026-2029",
    descriptionFr: "Votez pour accepter ou rejeter la nouvelle convention collective négociée avec l'employeur.",
    descriptionEn: "Vote to accept or reject the new collective agreement negotiated with the employer.",
    formUrl: "https://form.jotform.com/vote-convention-2026",
    deadline: "2026-03-15",
    hasVoted: false,
    type: "vote"
  },
  {
    id: "vote-2",
    titleFr: "Sondage - Priorités de négociation",
    titleEn: "Survey - Negotiation priorities",
    descriptionFr: "Partagez vos priorités pour les prochaines négociations (salaires, avantages, conditions de travail).",
    descriptionEn: "Share your priorities for upcoming negotiations (wages, benefits, working conditions).",
    formUrl: "https://form.jotform.com/survey-priorities",
    deadline: "2026-02-28",
    hasVoted: true,
    type: "survey"
  },
  {
    id: "vote-3",
    titleFr: "Consultation - Avis sur les heures supplémentaires",
    titleEn: "Consultation - Opinion on overtime",
    descriptionFr: "Donnez votre avis sur la politique des heures supplémentaires proposée.",
    descriptionEn: "Give your opinion on the proposed overtime policy.",
    formUrl: "https://form.jotform.com/consultation-overtime",
    deadline: "2026-03-01",
    hasVoted: false,
    type: "opinion"
  }
];

const mockCAMeetings: CAMeeting[] = [
  {
    id: "ca-1",
    date: "2026-02-10",
    titleFr: "Réunion du CA - Février 2026",
    titleEn: "Board Meeting - February 2026",
    summaryFr: "Réunion mensuelle du Conseil d'Administration. Discussion sur les négociations en cours et les activités syndicales.",
    summaryEn: "Monthly Board of Directors meeting. Discussion on ongoing negotiations and union activities.",
    resolutions: [
      {
        id: "res-1",
        number: "2026-01",
        titleFr: "Approbation du budget 2026",
        titleEn: "Approval of 2026 budget",
        descriptionFr: "Adoption du budget annuel pour l'année 2026.",
        descriptionEn: "Adoption of the annual budget for 2026.",
        adopted: true,
        votesFor: 12,
        votesAgainst: 0,
        votesAbstain: 1
      },
      {
        id: "res-2",
        number: "2026-02",
        titleFr: "Nomination du comité de négociation",
        titleEn: "Appointment of negotiation committee",
        descriptionFr: "Nomination des membres du comité de négociation pour la convention collective.",
        descriptionEn: "Appointment of members to the collective agreement negotiation committee.",
        adopted: true,
        votesFor: 11,
        votesAgainst: 1,
        votesAbstain: 1
      }
    ],
    documents: [
      {
        id: "doc-1",
        nameFr: "Procès-verbal de la réunion",
        nameEn: "Meeting minutes",
        url: "/documents/ca-meeting-feb-2026-minutes.pdf",
        type: "pdf"
      },
      {
        id: "doc-2",
        nameFr: "Budget 2026 (détaillé)",
        nameEn: "2026 Budget (detailed)",
        url: "/documents/budget-2026-detailed.pdf",
        type: "pdf"
      }
    ]
  },
  {
    id: "ca-2",
    date: "2026-01-13",
    titleFr: "Réunion du CA - Janvier 2026",
    titleEn: "Board Meeting - January 2026",
    summaryFr: "Première réunion de l'année 2026. Présentation des objectifs annuels et plan d'action.",
    summaryEn: "First meeting of 2026. Presentation of annual objectives and action plan.",
    resolutions: [
      {
        id: "res-3",
        number: "2026-03",
        titleFr: "Plan d'action 2026",
        titleEn: "2026 Action plan",
        descriptionFr: "Adoption du plan d'action annuel pour 2026.",
        descriptionEn: "Adoption of the annual action plan for 2026.",
        adopted: true,
        votesFor: 13,
        votesAgainst: 0,
        votesAbstain: 0
      }
    ],
    documents: [
      {
        id: "doc-3",
        nameFr: "Procès-verbal de la réunion",
        nameEn: "Meeting minutes",
        url: "/documents/ca-meeting-jan-2026-minutes.pdf",
        type: "pdf"
      },
      {
        id: "doc-4",
        nameFr: "Plan d'action 2026",
        nameEn: "2026 Action plan",
        url: "/documents/action-plan-2026.pdf",
        type: "pdf"
      }
    ]
  }
];

export function AdvancedPage(): JSX.Element {
  const { t, language } = useLocale();
  const [activeTab, setActiveTab] = useState<"votes" | "meetings">("votes");
  const [expandedMeeting, setExpandedMeeting] = useState<string | null>(null);

  const isEn = language === "en";

  const getVoteTypeLabel = (type: JotformVote["type"]) => {
    const labels: Record<typeof type, { fr: string; en: string }> = {
      vote: { fr: "Vote officiel", en: "Official vote" },
      survey: { fr: "Sondage", en: "Survey" },
      opinion: { fr: "Consultation", en: "Consultation" }
    };
    return isEn ? labels[type].en : labels[type].fr;
  };

  const getTypeBadgeClass = (type: JotformVote["type"]) => {
    switch (type) {
      case "vote":
        return "type-vote";
      case "survey":
        return "type-survey";
      case "opinion":
        return "type-opinion";
      default:
        return "";
    }
  };

  const getDocumentIcon = (type: Document["type"]) => {
    switch (type) {
      case "pdf":
        return "📄";
      case "doc":
        return "📝";
      case "link":
        return "🔗";
      default:
        return "📎";
    }
  };

  const handleOpenJotform = (formUrl: string) => {
    window.open(formUrl, "_blank", "noopener,noreferrer");
  };

  const toggleMeeting = (meetingId: string) => {
    setExpandedMeeting(expandedMeeting === meetingId ? null : meetingId);
  };

  return (
    <section className="stack advanced-page">
      <div className="page-header">
        <h2>{t("Espace membre avancé", "Advanced member space")}</h2>
        <p>{t("Votes, consultations et résultats du CA", "Votes, consultations and board results")}</p>
      </div>

      {/* Tab Navigation */}
      <div className="tab-nav">
        <button
          type="button"
          className={`tab-btn ${activeTab === "votes" ? "active" : ""}`}
          onClick={() => setActiveTab("votes")}
        >
          {t("Votes & Sondages", "Votes & Surveys")}
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "meetings" ? "active" : ""}`}
          onClick={() => setActiveTab("meetings")}
        >
          {t("Réunions du CA", "Board Meetings")}
        </button>
      </div>

      {/* Votes & Surveys Tab */}
      {activeTab === "votes" && (
        <div className="tab-content">
          <div className="section-header">
            <h3>{t("Vos votes et consultations", "Your votes and consultations")}</h3>
            <p className="section-description">
              {t(
                "Participez aux décisions syndicales via nos formulaires sécurisés.",
                "Participate in union decisions through our secure forms."
              )}
            </p>
          </div>
          <div className="cards-grid">
            {mockJotformVotes.map((vote) => (
              <Card key={vote.id} className="vote-card">
                <div className="vote-header">
                  <span className={`vote-type-badge ${getTypeBadgeClass(vote.type)}`}>
                    {getVoteTypeLabel(vote.type)}
                  </span>
                  {vote.hasVoted && (
                    <span className="voted-badge">✓ {t("Participé", "Participated")}</span>
                  )}
                </div>
                <h4>{isEn ? vote.titleEn : vote.titleFr}</h4>
                <p className="vote-description">
                  {isEn ? vote.descriptionEn : vote.descriptionFr}
                </p>
                <div className="vote-meta">
                  <span className="deadline">
                    {t("Date limite", "Deadline")}: {new Date(vote.deadline).toLocaleDateString(isEn ? "en-CA" : "fr-CA")}
                  </span>
                </div>
                <Button
                  onClick={() => handleOpenJotform(vote.formUrl)}
                  disabled={vote.hasVoted}
                  variant={vote.hasVoted ? "secondary" : "primary"}
                >
                  {vote.hasVoted
                    ? t("Déjà participé", "Already participated")
                    : t("Participer", "Participate")}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* CA Meetings Tab */}
      {activeTab === "meetings" && (
        <div className="tab-content">
          <div className="section-header">
            <h3>{t("Réunions du Conseil d'Administration", "Board of Directors Meetings")}</h3>
            <p className="section-description">
              {t(
                "Consultez les résolutions adoptées et les documents des réunions du CA.",
                "View adopted resolutions and documents from board meetings."
              )}
            </p>
          </div>
          <div className="meetings-list">
            {mockCAMeetings.map((meeting) => (
              <Card key={meeting.id} className="meeting-card">
                <div
                  className="meeting-header"
                  onClick={() => toggleMeeting(meeting.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      toggleMeeting(meeting.id);
                    }
                  }}
                >
                  <div className="meeting-title-section">
                    <span className="meeting-date">
                      {new Date(meeting.date).toLocaleDateString(isEn ? "en-CA" : "fr-CA", {
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                      })}
                    </span>
                    <h4>{isEn ? meeting.titleEn : meeting.titleFr}</h4>
                  </div>
                  <span className={`expand-icon ${expandedMeeting === meeting.id ? "expanded" : ""}`}>
                    ▼
                  </span>
                </div>

                {expandedMeeting === meeting.id && (
                  <div className="meeting-details">
                    <p className="meeting-summary">
                      {isEn ? meeting.summaryEn : meeting.summaryFr}
                    </p>

                    {/* Resolutions */}
                    <div className="resolutions-section">
                      <h5>{t("Résolutions adoptées", "Adopted resolutions")}</h5>
                      <div className="resolutions-list">
                        {meeting.resolutions.map((resolution) => (
                          <div key={resolution.id} className="resolution-item">
                            <div className="resolution-header">
                              <span className="resolution-number">{resolution.number}</span>
                              <span className={`resolution-status ${resolution.adopted ? "adopted" : "rejected"}`}>
                                {resolution.adopted ? "✓ " + t("Adoptée", "Adopted") : "✗ " + t("Rejetée", "Rejected")}
                              </span>
                            </div>
                            <h6>{isEn ? resolution.titleEn : resolution.titleFr}</h6>
                            <p>{isEn ? resolution.descriptionEn : resolution.descriptionFr}</p>
                            <div className="vote-counts">
                              <span>{t("Pour", "For")}: {resolution.votesFor}</span>
                              <span>{t("Contre", "Against")}: {resolution.votesAgainst}</span>
                              <span>{t("Abstention", "Abstain")}: {resolution.votesAbstain}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Documents */}
                    <div className="documents-section">
                      <h5>{t("Documents", "Documents")}</h5>
                      <div className="documents-list">
                        {meeting.documents.map((doc) => (
                          <a
                            key={doc.id}
                            href={doc.url}
                            className="document-link"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span className="document-icon">{getDocumentIcon(doc.type)}</span>
                            <span className="document-name">{isEn ? doc.nameEn : doc.nameFr}</span>
                            <span className="download-icon">↓</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
