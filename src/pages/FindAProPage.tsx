import { useState, useMemo } from "react";
import { Phone } from "lucide-react";
import { Card, Heading, Inset, Text, Badge } from "frosted-ui";
import { useLocale } from "../i18n/LocaleProvider";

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
    <section className="stack">
      <Heading size="6">{t("Trouver un professionnel", "Find a pro")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Professionnels et entrepreneurs recommandés par le syndicat pour vos travaux.",
          "Professionals and contractors recommended by the syndicate for your work."
        )}
      </Text>

      <div className="pro-category-filters">
        <button
          type="button"
          className={`pro-category-btn ${categoryFilter === "all" ? "active" : ""}`}
          onClick={() => setCategoryFilter("all")}
        >
          {t("Tous", "All")}
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`pro-category-btn ${categoryFilter === c.key ? "active" : ""}`}
            onClick={() => setCategoryFilter(c.key)}
          >
            {isEn ? c.labelEn : c.labelFr}
          </button>
        ))}
      </div>

      <div className="stack-sm" style={{ marginTop: "1rem" }}>
        {filteredPros.length === 0 ? (
          <Card variant="surface">
            <Inset side="all" p="current">
              <Text size="2" color="gray">
                {t("Aucun professionnel dans cette catégorie.", "No professionals in this category.")}
              </Text>
            </Inset>
          </Card>
        ) : (
          filteredPros.map((pro) => (
            <Card key={pro.id} variant="surface">
              <Inset side="all" p="current">
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
                  <div>
                    <Heading size="4" style={{ margin: 0 }}>{isEn ? pro.nameEn : pro.nameFr}</Heading>
                    <Badge color="green" variant="soft" size="1" style={{ marginTop: "0.5rem", display: "inline-block" }}>
                      {isEn ? pro.categoryEn : pro.categoryFr}
                    </Badge>
                    <Text size="2" color="gray" style={{ display: "block", marginTop: "0.5rem" }}>
                      {isEn ? pro.noteEn : pro.noteFr}
                    </Text>
                  </div>
                  <a
                    href={`tel:${pro.phone}`}
                    className="pro-call-link"
                    aria-label={`${t("Appeler", "Call")} ${pro.phone}`}
                  >
                    <Phone size={16} />
                    <span>{pro.phone}</span>
                  </a>
                </div>
              </Inset>
            </Card>
          ))
        )}
      </div>

      <Card variant="surface">
        <Inset side="all" p="current">
          <Text size="2" color="gray">
            {t(
              "Liste maintenue par le gestionnaire. Contactez le syndicat pour ajouter ou modifier des professionnels.",
              "List maintained by the manager. Contact the syndicate to add or update professionals."
            )}
          </Text>
        </Inset>
      </Card>
    </section>
  );
}
