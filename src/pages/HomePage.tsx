import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";

interface WorkflowTile {
  key: string;
  labelFr: string;
  labelEn: string;
  descFr: string;
  descEn: string;
  to: string;
  iconSvg: string;
  themeClass: string;
}

const workflowTiles: WorkflowTile[] = [
  {
    key: "consultation",
    labelFr: "Consultation",
    labelEn: "Consultation",
    descFr: "Demander de l'aide",
    descEn: "Request help",
    to: "/consultation",
    themeClass: "tile-forest",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 40c-8.8 0-16-7.2-16-16S11.2 8 20 8s16 7.2 16 16-7.2 16-16 16z"/><path d="M20 16v8l6 6"/><path d="M36 36l8 8"/></svg>`
  },
  {
    key: "grievance",
    labelFr: "Plainte",
    labelEn: "Grievance",
    descFr: "Déposer une plainte",
    descEn: "File a grievance",
    to: "/plaintes",
    themeClass: "tile-earth",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 4v40"/><path d="M4 24h40"/><path d="M12 12l24 24"/><path d="M36 12L12 36"/></svg>`
  },
  {
    key: "negotiation",
    labelFr: "Négociation",
    labelEn: "Negotiation",
    descFr: "Suivre les négociations",
    descEn: "Track negotiations",
    to: "/negociations",
    themeClass: "tile-ocean",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 40V20l16-12 16 12v20"/><path d="M20 40V28h8v12"/><path d="M4 20h40"/></svg>`
  },
  {
    key: "assembly",
    labelFr: "Assemblée",
    labelEn: "Assembly",
    descFr: "Réunions et votes",
    descEn: "Meetings and votes",
    to: "/assemblees",
    themeClass: "tile-sun",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="20" r="8"/><path d="M8 44c0-8.8 7.2-16 16-16s16 7.2 16 16"/></svg>`
  },
  {
    key: "dues",
    labelFr: "Cotisations",
    labelEn: "Dues",
    descFr: "Gérer les paiements",
    descEn: "Manage payments",
    to: "/cotisations",
    themeClass: "tile-deep",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="16"/><path d="M24 16v16"/><path d="M20 20h4"/><path d="M20 28h4"/></svg>`
  },
  {
    key: "tracking",
    labelFr: "Suivi",
    labelEn: "Tracking",
    descFr: "Suivre vos demandes",
    descEn: "Track your requests",
    to: "/suivi",
    themeClass: "tile-twilight",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 4v8"/><path d="M24 36v8"/><path d="M4 24h8"/><path d="M36 24h8"/><circle cx="24" cy="24" r="12"/></svg>`
  },
  {
    key: "advanced",
    labelFr: "Avancé",
    labelEn: "Advanced",
    descFr: "Campagnes et votes",
    descEn: "Campaigns and voting",
    to: "/avance",
    themeClass: "tile-forest",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/><path d="M22 22v20"/><path d="M12 27v15"/><path d="M32 27l-10 5-10-5"/></svg>`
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
  const greeting = getTimeGreeting(language as "fr" | "en");

  return (
    <section className="dashboard">
      <div className="dashboard-greeting">
        <h2 className="dashboard-title">
          {greeting}
          <span className="dashboard-title-bold">.</span>
        </h2>
        <p className="dashboard-subtitle">
          {t("Que souhaitez-vous faire aujourd'hui ?", "What would you like to do today?")}
        </p>
      </div>

      <div className="workflow-grid">
        {workflowTiles.map((tile, index) => (
          <Link
            key={tile.key}
            className={`workflow-tile ${tile.themeClass}`}
            to={tile.to}
            style={{ "--tile-delay": `${index * 80}ms` } as React.CSSProperties}
          >
            <div className="tile-blob" aria-hidden="true" />
            <div className="tile-blob-2" aria-hidden="true" />
            <span className="tile-arrow" aria-hidden="true">&rsaquo;</span>
            <span
              className="workflow-icon"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: tile.iconSvg }}
            />
            <span className="workflow-label">{t(tile.labelFr, tile.labelEn)}</span>
            <span className="workflow-desc">{t(tile.descFr, tile.descEn)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
