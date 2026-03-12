import { useState, useMemo } from "react";
import { Phone, ArrowLeft } from "lucide-react";
import { Text } from "../components/ui/Text";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";
import { useNavigate } from "react-router-dom";

const demoPros = [
  {
    id: "1",
    nameFr: "Plomberie Lafleur",
    nameEn: "Plomberie Lafleur",
    categoryFr: "Plomberie",
    categoryEn: "Plumbing",
    phone: "514-555-0100",
    noteFr: "Entrepreneur recommandé par le syndicat.",
    noteEn: "Contractor recommended by the syndicate."
  },
  {
    id: "2",
    nameFr: "Électricité Pro",
    nameEn: "Électricité Pro",
    categoryFr: "Électricité",
    categoryEn: "Electrical",
    phone: "514-555-0200",
    noteFr: "Agréé pour les travaux en copropriété.",
    noteEn: "Approved for condo building work."
  }
];

const categoryKey = (catFr: string, catEn: string) => `${catFr}|${catEn}`;

export function FindAProPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const isEn = language === "en";
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: { key: string; labelFr: string; labelEn: string }[] = [];
    for (const p of demoPros) {
      const key = categoryKey(p.categoryFr, p.categoryEn);
      if (!seen.has(key)) {
        seen.add(key);
        list.push({ key, labelFr: p.categoryFr, labelEn: p.categoryEn });
      }
    }
    return list.sort((a, b) => a.labelFr.localeCompare(b.labelFr));
  }, []);

  const filteredPros = useMemo(() => {
    if (categoryFilter === "all") return demoPros;
    return demoPros.filter((p) => categoryKey(p.categoryFr, p.categoryEn) === categoryFilter);
  }, [categoryFilter]);

  return (
    <section className="findapro-page stack">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Services", "Services")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Trouver un professionnel", "Find a pro")}</h1>
        <p className="page-header-subtitle">
          {t(
            "Professionnels et entrepreneurs recommandés par le syndicat pour vos travaux.",
            "Professionals and contractors recommended by the syndicate for your work."
          )}
        </p>
      </header>

      <div className="pro-tabs">
        <button
          type="button"
          className={`pro-tab ${categoryFilter === "all" ? "active" : ""}`}
          onClick={() => setCategoryFilter("all")}
        >
          {t("Tous", "All")}
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`pro-tab ${categoryFilter === c.key ? "active" : ""}`}
            onClick={() => setCategoryFilter(c.key)}
          >
            {isEn ? c.labelEn : c.labelFr}
          </button>
        ))}
      </div>

      <div className="skyfast-layout findapro-layout">
        <div className="skyfast-main">
          <div className="skyfast-section">
            <h2 className="skyfast-section-label">
              {t("Professionnels", "Professionals")}
            </h2>
            {filteredPros.length === 0 ? (
              <div className="findapro-empty">
                <Text size="2" color="gray">
                  {t("Aucun professionnel dans cette catégorie.", "No professionals in this category.")}
                </Text>
              </div>
            ) : (
              <div className="findapro-list">
                {filteredPros.map((pro) => (
                  <a
                    key={pro.id}
                    href={`tel:${pro.phone}`}
                    className="findapro-list-item"
                    aria-label={`${t("Appeler", "Call")} ${pro.phone}`}
                  >
                    <div className="findapro-item-main">
                      <span className="findapro-item-name">{isEn ? pro.nameEn : pro.nameFr}</span>
                      <span className="findapro-item-note">{isEn ? pro.noteEn : pro.noteFr}</span>
                    </div>
                    <span className="findapro-item-phone">
                      <Phone size={16} strokeWidth={2} aria-hidden />
                      {pro.phone}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        <aside className="skyfast-sidebar">
          <div className="skyfast-section">
            <h2 className="skyfast-section-label">
              {t("À propos", "About")}
            </h2>
            <div className="findapro-about-block">
              <Text size="2" color="gray">
                {t(
                  "Liste maintenue par le gestionnaire. Contactez le syndicat pour ajouter ou modifier des professionnels.",
                  "List maintained by the manager. Contact the syndicate to add or update professionals."
                )}
              </Text>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
