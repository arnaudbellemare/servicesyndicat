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
    key: "building",
    labelFr: "Mon immeuble",
    labelEn: "My Building",
    descFr: "Infos et documents",
    descEn: "Info & documents",
    to: "/mon-immeuble",
    themeClass: "tile-forest",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 40V20l16-12 16 12v20"/><path d="M20 40V28h8v12"/><path d="M4 20h40"/></svg>`
  },
  {
    key: "unit",
    labelFr: "Mon unité",
    labelEn: "My Unit",
    descFr: "Détails de ma propriété",
    descEn: "My property details",
    to: "/mon-unite",
    themeClass: "tile-earth",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="20" width="28" height="22" rx="2"/><path d="M4 20h40"/><path d="M16 42V30h16v12"/><circle cx="24" cy="14" r="6"/></svg>`
  },
  {
    key: "requests",
    labelFr: "Demandes",
    labelEn: "Requests",
    descFr: "Travaux et entretien",
    descEn: "Work & maintenance",
    to: "/demandes",
    themeClass: "tile-ocean",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M30 6l8 8-22 22-10 2 2-10 22-22z"/><path d="M26 10l8 8"/></svg>`
  },
  {
    key: "fees",
    labelFr: "Charges",
    labelEn: "Fees",
    descFr: "Frais de copropriété",
    descEn: "Condo fees",
    to: "/charges",
    themeClass: "tile-sun",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="16"/><path d="M24 14v4"/><path d="M24 30v4"/><path d="M18 20h6a3 3 0 010 6h-4a3 3 0 000 6h6"/></svg>`
  },
  {
    key: "meetings",
    labelFr: "Assemblées",
    labelEn: "Meetings",
    descFr: "AGA et réunions",
    descEn: "AGM & meetings",
    to: "/assemblees",
    themeClass: "tile-deep",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="36" height="28" rx="3"/><path d="M6 18h36"/><path d="M16 6v8"/><path d="M32 6v8"/></svg>`
  },
  {
    key: "announcements",
    labelFr: "Annonces",
    labelEn: "Announcements",
    descFr: "Nouvelles de l'immeuble",
    descEn: "Building news",
    to: "/annonces",
    themeClass: "tile-twilight",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 16l16-8 16 8v4L24 28 8 20v-4z"/><path d="M8 20v12l16 8 16-8V20"/><path d="M24 28v12"/></svg>`
  },
  {
    key: "documents",
    labelFr: "Documents",
    labelEn: "Documents",
    descFr: "Règlements et rapports",
    descEn: "By-laws & reports",
    to: "/documents",
    themeClass: "tile-forest",
    iconSvg: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M28 6H12a2 2 0 00-2 2v32a2 2 0 002 2h24a2 2 0 002-2V18L28 6z"/><path d="M28 6v12h12"/><path d="M16 26h16"/><path d="M16 32h10"/></svg>`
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
