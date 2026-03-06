import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";

interface WorkflowTile {
  key: string;
  labelFr: string;
  labelEn: string;
  descFr: string;
  descEn: string;
  to: string;
  icon: ReactNode;
  themeClass: string;
}

// Co-owner tiles - Manage Your Property with Ease
const coOwnerTiles: WorkflowTile[] = [
  {
    key: "requests",
    labelFr: "Demandes et services",
    labelEn: "Requests & services",
    descFr: "Documents notariés, attestations, travaux, parties communes",
    descEn: "Notary docs, attestations, unit work, common areas",
    to: "/requests",
    themeClass: "tile-forest",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 6h28v8H8z" />
        <path d="M8 18h28v8H8z" />
        <path d="M8 30h20v8H8z" />
      </svg>
    )
  },
  {
    key: "work-orders",
    labelFr: "Bons de travail",
    labelEn: "Work orders",
    descFr: "Suivre les travaux planifiés",
    descEn: "Track planned work for your units",
    to: "/work-orders",
    themeClass: "tile-twilight",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4h20l6 6v32H8V4h6" />
        <path d="M14 4v6h20" />
        <path d="M16 20h16" />
        <path d="M16 28h12" />
        <path d="M16 36h8" />
      </svg>
    )
  },
  {
    key: "faq",
    labelFr: "FAQ",
    labelEn: "FAQ",
    descFr: "Questions fréquentes et protocoles",
    descEn: "Frequently asked questions",
    to: "/faq",
    themeClass: "tile-ocean",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="16" />
        <path d="M24 20v4" />
        <path d="M24 28h.01" />
      </svg>
    )
  },
  {
    key: "protocols",
    labelFr: "Guides et protocoles",
    labelEn: "Guides & protocols",
    descFr: "Étapes à suivre",
    descEn: "Step-by-step to-dos",
    to: "/protocols",
    themeClass: "tile-sun",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 6h20l8 8v28H8z" />
        <path d="M28 6v8h8" />
        <path d="M16 18h12" />
        <path d="M16 26h12" />
      </svg>
    )
  },
  {
    key: "find-pro",
    labelFr: "Trouver un pro",
    labelEn: "Find a pro",
    descFr: "Professionnels recommandés",
    descEn: "Recommended professionals",
    to: "/find-pro",
    themeClass: "tile-earth",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="14" r="6" />
        <path d="M8 38c0-8 6-12 12-12s12 4 12 12" />
        <path d="M32 24l8 8 8-8" />
      </svg>
    )
  },
  {
    key: "documents",
    labelFr: "Documents",
    labelEn: "Documents",
    descFr: "Règlement, gestion",
    descEn: "By-laws, management",
    to: "/documents",
    themeClass: "tile-twilight",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 6h24v36H8z" />
        <path d="M16 14h12" />
        <path d="M16 22h12" />
      </svg>
    )
  },
  {
    key: "mon-locataire",
    labelFr: "Mon locataire",
    labelEn: "My tenant",
    descFr: "Gérer le locataire et les documents",
    descEn: "Manage tenant and documents",
    to: "/locataire",
    themeClass: "tile-earth",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4z" />
        <path d="M24 16c-6 0-10 3-10 6v4h20v-4c0-3-4-6-10-6z" />
        <path d="M8 38v-6c0-2 2-4 4-4h24c2 0 4 2 4 4v6" />
      </svg>
    )
  },
  {
    key: "condo-fees",
    labelFr: "Frais de condo",
    labelEn: "Condo fees",
    descFr: "Cotisations et pénalités",
    descEn: "Fees, penalties and payments",
    to: "/fees",
    themeClass: "tile-deep",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="16" />
        <path d="M24 16v16" />
        <path d="M20 20h4" />
        <path d="M20 28h4" />
      </svg>
    )
  },
  {
    key: "budget",
    labelFr: "Budget et finances",
    labelEn: "Budget & finances",
    descFr: "Résumé et mises à jour CA",
    descEn: "Summary and board updates",
    to: "/budget",
    themeClass: "tile-deep",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v40" />
        <path d="M36 4v40" />
        <path d="M12 16h24" />
        <path d="M12 28h24" />
      </svg>
    )
  },
  {
    key: "perks",
    labelFr: "Avantages exclusifs",
    labelEn: "Exclusive perks",
    descFr: "Offres du réseau",
    descEn: "Network deals",
    to: "/perks",
    themeClass: "tile-sun",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 6l4 12h12l-10 8 4 12-10-8-10 8 4-12-10-8h12z" />
      </svg>
    )
  },
  {
    key: "forum",
    labelFr: "Forum communautaire",
    labelEn: "Community forum",
    descFr: "Discussions et annonces",
    descEn: "Discussions and announcements",
    to: "/forum",
    themeClass: "tile-forest",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 12h32v24H8z" />
        <path d="M8 20h32" />
        <path d="M16 28h16" />
      </svg>
    )
  }
];

// Union member tiles
const unionTiles: WorkflowTile[] = [
  {
    key: "consultation",
    labelFr: "Consultation",
    labelEn: "Consultation",
    descFr: "Demander de l'aide",
    descEn: "Request help",
    to: "/consultation",
    themeClass: "tile-forest",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 40c-8.8 0-16-7.2-16-16S11.2 8 20 8s16 7.2 16 16-7.2 16-16 16z" />
        <path d="M20 16v8l6 6" />
        <path d="M36 36l8 8" />
      </svg>
    )
  },
  {
    key: "grievance",
    labelFr: "Plainte",
    labelEn: "Grievance",
    descFr: "Déposer une plainte",
    descEn: "File a grievance",
    to: "/plaintes",
    themeClass: "tile-earth",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 4v40" />
        <path d="M4 24h40" />
        <path d="M12 12l24 24" />
        <path d="M36 12L12 36" />
      </svg>
    )
  },
  {
    key: "negotiation",
    labelFr: "Négociation",
    labelEn: "Negotiation",
    descFr: "Suivre les négociations",
    descEn: "Track negotiations",
    to: "/negociations",
    themeClass: "tile-ocean",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 40V20l16-12 16 12v20" />
        <path d="M20 40V28h8v12" />
        <path d="M4 20h40" />
      </svg>
    )
  },
  {
    key: "assembly",
    labelFr: "Assemblée",
    labelEn: "Assembly",
    descFr: "Réunions et votes",
    descEn: "Meetings and votes",
    to: "/assemblees",
    themeClass: "tile-sun",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="20" r="8" />
        <path d="M8 44c0-8.8 7.2-16 16-16s16 7.2 16 16" />
      </svg>
    )
  },
  {
    key: "dues",
    labelFr: "Cotisations syndicales",
    labelEn: "Union dues",
    descFr: "Gérer les paiements",
    descEn: "Manage payments",
    to: "/cotisations",
    themeClass: "tile-deep",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="16" />
        <path d="M24 16v16" />
        <path d="M20 20h4" />
        <path d="M20 28h4" />
      </svg>
    )
  },
  {
    key: "tracking",
    labelFr: "Suivi",
    labelEn: "Tracking",
    descFr: "Suivre vos demandes",
    descEn: "Track your requests",
    to: "/suivi",
    themeClass: "tile-twilight",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 4v8" />
        <path d="M24 36v8" />
        <path d="M4 24h8" />
        <path d="M36 24h8" />
        <circle cx="24" cy="24" r="12" />
      </svg>
    )
  },
  {
    key: "advanced",
    labelFr: "Avancé",
    labelEn: "Advanced",
    descFr: "Campagnes et votes",
    descEn: "Campaigns and voting",
    to: "/avance",
    themeClass: "tile-forest",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
        <path d="M22 22v20" />
        <path d="M12 27v15" />
        <path d="M32 27l-10 5-10-5" />
      </svg>
    )
  }
];

// Board-only tiles (visible to admin and board_member)
const boardTiles: WorkflowTile[] = [
  {
    key: "board-technical",
    labelFr: "Tâches techniques",
    labelEn: "Technical Tasks",
    descFr: "Calendrier et to-do technique",
    descEn: "Technical calendar and to-do",
    to: "/conseil/taches-techniques",
    themeClass: "tile-ocean",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12h6" />
        <path d="M9 16h4" />
        <path d="M24 12h12" />
        <path d="M24 20h8" />
      </svg>
    )
  },
  {
    key: "board-study",
    labelFr: "Étude fonds prévoyance",
    labelEn: "Contingency Study",
    descFr: "Suivi budget fonds de prévoyance",
    descEn: "Reserve fund study & budget",
    to: "/conseil/etude-fonds",
    themeClass: "tile-sun",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v44" />
        <path d="M36 2v44" />
        <path d="M12 14h24" />
        <path d="M12 26h24" />
        <path d="M12 38h24" />
        <path d="M20 14v24" />
        <path d="M28 14v24" />
      </svg>
    )
  },
  {
    key: "board-invoices",
    labelFr: "Factures",
    labelEn: "Invoices",
    descFr: "Consultation des factures",
    descEn: "View invoices",
    to: "/conseil/factures",
    themeClass: "tile-deep",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 4h32v40H8z" />
        <path d="M8 12h32" />
        <path d="M8 20h24" />
        <path d="M8 28h20" />
      </svg>
    )
  },
  {
    key: "board-meetings",
    labelFr: "Réunions CA",
    labelEn: "Board Meetings",
    descFr: "Dates et notifications CA",
    descEn: "CA meeting dates & notifications",
    to: "/conseil/reunions",
    themeClass: "tile-ocean",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="8" width="40" height="32" rx="2" />
        <path d="M4 16h40" />
        <path d="M12 24h12" />
        <path d="M12 30h8" />
      </svg>
    )
  },
  {
    key: "board-approvals",
    labelFr: "Approbations sinistres",
    labelEn: "Damage Approvals",
    descFr: "Devis en attente",
    descEn: "Quotations pending approval",
    to: "/conseil/approbations-sinistres",
    themeClass: "tile-earth",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 36V16l12-8 12 8v20" />
        <path d="M20 36V24h8v12" />
        <path d="M4 16h40" />
        <path d="M24 36l6 6" />
        <path d="M24 42l-6-6" />
      </svg>
    )
  }
];

function getTimeGreeting(language: "fr" | "en"): string {
  const hour = new Date().getHours();
  if (language === "fr") {
    if (hour < 12) return "Bon matin";
    if (hour < 18) return "Bonne après-midi";
    return "Bonsoir";
  }
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function HomePage(): JSX.Element {
  const { language, t } = useLocale();
  const { hasAnyRole } = useAuth();
  const greeting = getTimeGreeting(language as "fr" | "en");
  const isCoOwner = hasAnyRole(["co_owner", "tenant"]);
  const isBoard = hasAnyRole(["admin", "board_member"]);
  const baseTiles = isCoOwner ? coOwnerTiles : unionTiles;
  const allTiles = isBoard ? [...baseTiles, ...boardTiles] : baseTiles;

  const welcomeTitle = isCoOwner
    ? t("Bienvenue chez vous – ServiceSyndicat", "Welcome Home – ServiceSyndicat")
    : `${greeting}.`;
  const welcomeSubtitle = isCoOwner
    ? t("Votre espace copropriété – Gérez votre propriété en toute simplicité", "Your condo community hub – Manage your property with ease")
    : t("Que souhaitez-vous faire aujourd'hui ?", "What would you like to do today?");

  return (
    <section className="dashboard">
      <div className="dashboard-greeting">
        <h2 className="dashboard-title">
          {isCoOwner ? welcomeTitle : `${greeting}${"."}`}
        </h2>
        <p className="dashboard-subtitle">{welcomeSubtitle}</p>
        {isCoOwner && (
          <p className="dashboard-section-header" style={{ marginTop: "1rem", fontWeight: 600, fontSize: "1rem" }}>
            {t("Gérez votre propriété en toute simplicité", "Manage your property with ease")}
          </p>
        )}
      </div>

      <div className="workflow-grid">
        {allTiles.map((tile, index) => (
          <Link
            key={tile.key}
            className={`workflow-tile ${tile.themeClass}`}
            to={tile.to}
            style={{ "--tile-delay": `${index * 80}ms` } as React.CSSProperties}
          >
            <div className="tile-blob" aria-hidden="true" />
            <div className="tile-blob-2" aria-hidden="true" />
            <span className="tile-arrow" aria-hidden="true">&rsaquo;</span>
            <span className="workflow-icon" aria-hidden="true">
              {tile.icon}
            </span>
            <span className="workflow-label">{t(tile.labelFr, tile.labelEn)}</span>
            <span className="workflow-desc">{t(tile.descFr, tile.descEn)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
