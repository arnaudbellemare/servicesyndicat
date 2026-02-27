import { Link } from "react-router-dom";
import { useLocale } from "../i18n/LocaleProvider";

interface TrackingTile {
  id: "plaintes" | "negociations" | "cotisations" | "assemblees" | "ressources";
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
  icon: string;
  image: string;
  fallbackImage: string;
}

const trackingTiles: TrackingTile[] = [
  {
    id: "plaintes",
    labelFr: "Suivi des Plaintes",
    labelEn: "Grievance Tracking",
    descriptionFr: "Suivi de vos plaintes syndicales",
    descriptionEn: "Track your union grievances",
    icon: "⚖️",
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=1200&q=80",
    fallbackImage: "/images/fallbacks/tracking-grievances.svg"
  },
  {
    id: "negociations",
    labelFr: "Suivi des Négociations",
    labelEn: "Negotiation Tracking",
    descriptionFr: "État des négociations collectives",
    descriptionEn: "Status of collective bargaining",
    icon: "🤝",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80",
    fallbackImage: "/images/fallbacks/tracking-negotiations.svg"
  },
  {
    id: "cotisations",
    labelFr: "Suivi des Cotisations",
    labelEn: "Dues Tracking",
    descriptionFr: "Historique et statut des paiements",
    descriptionEn: "Payment history and status",
    icon: "💰",
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    fallbackImage: "/images/fallbacks/tracking-dues.svg"
  },
  {
    id: "assemblees",
    labelFr: "Suivi des Assemblées",
    labelEn: "Assembly Tracking",
    descriptionFr: "Réunions et votes à venir",
    descriptionEn: "Upcoming meetings and votes",
    icon: "🏛️",
    image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80",
    fallbackImage: "/images/fallbacks/tracking-assemblies.svg"
  },
  {
    id: "ressources",
    labelFr: "Ressources",
    labelEn: "Resources",
    descriptionFr: "Documents et outils syndicaux",
    descriptionEn: "Union documents and tools",
    icon: "📚",
    image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=80",
    fallbackImage: "/images/fallbacks/tracking-resources.svg"
  }
];

export function TrackingHubPage(): JSX.Element {
  const { t } = useLocale();

  return (
    <section className="tracking-page stack">
      <header className="tracking-hero">
        <Link to="/" className="tracking-menu-link">
          ← {t("Menu", "Menu")}
        </Link>
        <div className="tracking-hero-content">
          <h2>{t("Suivi de vos activités", "Track your activities")}</h2>
        </div>
      </header>

      <div className="tracking-grid">
        {trackingTiles.map((tile) => (
          <Link
            key={tile.id}
            to={`/suivi/${tile.id}`}
            className="tracking-tile"
            style={{
              backgroundImage: `linear-gradient(180deg, rgba(10, 22, 31, 0.20), rgba(10, 22, 31, 0.78)), url(${tile.image})`
                + `, url(${tile.fallbackImage})`
            }}
          >
            <span className="tracking-tile-icon">{tile.icon}</span>
            <div className="tracking-tile-text">
              <strong>{t(tile.labelFr, tile.labelEn)}</strong>
              <p>{t(tile.descriptionFr, tile.descriptionEn)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
