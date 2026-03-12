import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";
import { useAuth } from "../lib/auth";
import { BentoGrid } from "../components/dashboard/BentoGrid";
import { DashboardHero } from "../components/dashboard/DashboardHero";
import { QuickActions } from "../components/dashboard/QuickActions";
import { FinanceCard } from "../components/dashboard/FinanceCard";
import { RequestsCard } from "../components/dashboard/RequestsCard";
import { NotificationsCard } from "../components/dashboard/NotificationsCard";
import { TenantCard } from "../components/dashboard/TenantCard";
import { MeetingsCard } from "../components/dashboard/MeetingsCard";
import { DocumentsCard } from "../components/dashboard/DocumentsCard";
import { CommunicationsCard } from "../components/dashboard/CommunicationsCard";
import { listCondoFees, getCondoFeeSummary } from "../services/condoFeesService";
import { listRequests } from "../services/requestsService";
import type { Request } from "../types/supabase";
import type { CondoFeeSummary } from "../services/condoFeesService";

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
  const { permissions, hasAnyRole } = useAuth();
  const greeting = getTimeGreeting(language as "fr" | "en");

  const isCoOwner = hasAnyRole(["co_owner", "tenant"]);
  const isBoard = hasAnyRole(["admin", "board_member"]);

  // Data for the hero stats
  const [summary, setSummary] = useState<CondoFeeSummary | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isCoOwner) {
      setLoading(false);
      return;
    }

    const unitId = permissions?.ownedUnits?.[0] ?? permissions?.rentedUnits?.[0];

    Promise.all([
      listCondoFees(unitId).then((fees) => setSummary(getCondoFeeSummary(fees))),
      listRequests().then((r) => setRequests(r)),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isCoOwner, permissions?.ownedUnits, permissions?.rentedUnits]);

  // Co-owner / tenant → bento dashboard
  if (isCoOwner) {
    const openRequests = requests.filter(
      (r) => !["resolved", "closed", "cancelled"].includes(r.status)
    );

    return (
      <section className="dashboard">
        {/* Hero and quick actions - centered */}
        <div className="dashboard-hero-wrapper">
          <DashboardHero
            balance={summary?.totalBalance ?? null}
            openRequests={openRequests.length}
            nextMeeting={null}
            loading={loading}
          />
          <QuickActions />
        </div>

        {/* Full-width dashboard with sidebar */}
        <div className="dashboard-container">
          {/* Left sidebar - Notifications + Demandes */}
          <aside className="dashboard-sidebar-left">
            <div className="sidebar-card-left">
              <NotificationsCard />
            </div>
            <div className="sidebar-card-left">
              <RequestsCard />
            </div>
          </aside>

          {/* Main content - centered */}
          <div className="dashboard-content">
            <BentoGrid>
              <FinanceCard />
              <TenantCard />
              <MeetingsCard />
              <DocumentsCard />
              <CommunicationsCard />
            </BentoGrid>
          </div>
        </div>

        {/* Board tiles for co-owners who are also board members */}
        {isBoard && (
          <>
            <p
              className="section-label-yucca"
              style={{ marginTop: "2rem", marginBottom: "0.75rem" }}
            >
              {t("Conseil d'administration", "Board of Directors")}
            </p>
            <div className="workflow-grid">
              {boardTiles.map((tile, index) => (
                <Link
                  key={tile.key}
                  className="workflow-tile"
                  to={tile.to}
                  style={
                    { "--tile-delay": `${index * 50}ms` } as React.CSSProperties
                  }
                >
                  <span className="tile-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                  <span className="workflow-icon" aria-hidden="true">
                    {tile.icon}
                  </span>
                  <span className="workflow-label">
                    {t(tile.labelFr, tile.labelEn)}
                  </span>
                  <span className="workflow-desc">
                    {t(tile.descFr, tile.descEn)}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    );
  }

  // Union members → legacy tile grid
  const allTiles = isBoard ? [...unionTiles, ...boardTiles] : unionTiles;

  return (
    <section className="dashboard">
      <div className="dashboard-greeting">
        <p className="section-label-yucca">
          {t("Accueil", "Home")}
        </p>
        <h2 className="dashboard-title">{`${greeting}.`}</h2>
        <p className="dashboard-subtitle">
          {t(
            "Que souhaitez-vous faire aujourd'hui ?",
            "What would you like to do today?"
          )}
        </p>
      </div>

      <p
        className="section-label-yucca"
        style={{ marginTop: 0, marginBottom: "0.75rem" }}
      >
        {t("Accès rapide", "Quick access")}
      </p>
      <div className="workflow-grid">
        {allTiles.map((tile, index) => (
          <Link
            key={tile.key}
            className="workflow-tile"
            to={tile.to}
            style={
              { "--tile-delay": `${index * 50}ms` } as React.CSSProperties
            }
          >
            <span className="tile-arrow" aria-hidden="true">
              &rarr;
            </span>
            <span className="workflow-icon" aria-hidden="true">
              {tile.icon}
            </span>
            <span className="workflow-label">
              {t(tile.labelFr, tile.labelEn)}
            </span>
            <span className="workflow-desc">
              {t(tile.descFr, tile.descEn)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
