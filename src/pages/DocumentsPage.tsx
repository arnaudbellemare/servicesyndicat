import { useEffect, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import { listDocuments, formatFileSize } from "../services/documentsService";
import type { Document, DocumentCategory } from "../types/supabase";

// ─── Labels ───────────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<DocumentCategory, { fr: string; en: string; icon: string }> = {
  declaration: { fr: "Déclaration", en: "Declaration", icon: "📋" },
  by_laws: { fr: "Règlements", en: "By-laws", icon: "📖" },
  insurance: { fr: "Assurance", en: "Insurance", icon: "🛡️" },
  inspection: { fr: "Inspection", en: "Inspection", icon: "🔍" },
  financial: { fr: "Finances", en: "Financial", icon: "💰" },
  minutes: { fr: "Procès-verbaux", en: "Minutes", icon: "📝" },
  other: { fr: "Autre", en: "Other", icon: "📄" },
};

// ─── Main page ────────────────────────────────────────────────────────────────

export function DocumentsPage(): JSX.Element {
  const { t, language } = useLocale();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory | "">("");

  const load = (cat: DocumentCategory | "", q: string) => {
    setLoading(true);
    void listDocuments({ category: cat || undefined, search: q || undefined })
      .then(setDocuments)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load("", ""); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load(categoryFilter, search);
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString(language === "fr" ? "fr-CA" : "en-CA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  // Group by category
  const grouped = (Object.keys(CATEGORY_CONFIG) as DocumentCategory[]).reduce<
    Record<DocumentCategory, Document[]>
  >((acc, cat) => {
    acc[cat] = documents.filter((d) => d.category === cat);
    return acc;
  }, {} as Record<DocumentCategory, Document[]>);

  return (
    <section className="page-section">
      <h2 className="page-title">{t("Documents de l'immeuble", "Building Documents")}</h2>

      {/* Search bar */}
      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Rechercher…", "Search…")}
        />
        <button type="submit" className="btn-secondary">{t("Rechercher", "Search")}</button>
      </form>

      {/* Category filter */}
      <div className="filter-bar">
        <button
          className={`filter-chip ${categoryFilter === "" ? "active" : ""}`}
          onClick={() => { setCategoryFilter(""); load("", search); }}
        >
          {t("Tous", "All")}
        </button>
        {(Object.keys(CATEGORY_CONFIG) as DocumentCategory[]).map((cat) => {
          const cfg = CATEGORY_CONFIG[cat];
          const count = grouped[cat]?.length ?? 0;
          if (count === 0 && categoryFilter !== cat) return null;
          return (
            <button
              key={cat}
              className={`filter-chip ${categoryFilter === cat ? "active" : ""}`}
              onClick={() => { setCategoryFilter(cat); load(cat, search); }}
            >
              {cfg.icon} {t(cfg.fr, cfg.en)} ({count})
            </button>
          );
        })}
      </div>

      {error && <div className="page-error">{error}</div>}

      {loading ? (
        <p className="page-loading">{t("Chargement…", "Loading…")}</p>
      ) : documents.length === 0 ? (
        <div className="empty-state">
          <p>{t("Aucun document trouvé.", "No documents found.")}</p>
        </div>
      ) : categoryFilter ? (
        // Flat list when filtered
        <ul className="document-list">
          {documents.map((doc) => (
            <DocumentRow key={doc.id} doc={doc} t={t} formatDate={formatDate} />
          ))}
        </ul>
      ) : (
        // Grouped view
        <div className="document-groups">
          {(Object.keys(CATEGORY_CONFIG) as DocumentCategory[]).map((cat) => {
            const items = grouped[cat];
            if (!items || items.length === 0) return null;
            const cfg = CATEGORY_CONFIG[cat];
            return (
              <div key={cat} className="document-group">
                <h3 className="document-group-title">
                  {cfg.icon} {t(cfg.fr, cfg.en)}
                </h3>
                <ul className="document-list">
                  {items.map((doc) => (
                    <DocumentRow key={doc.id} doc={doc} t={t} formatDate={formatDate} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ─── Document row ─────────────────────────────────────────────────────────────

function DocumentRow({
  doc,
  t,
  formatDate,
}: {
  doc: Document;
  t: (fr: string, en: string) => string;
  formatDate: (d: string) => string;
}): JSX.Element {
  return (
    <li className="document-item">
      <div className="document-info">
        <p className="document-title">{doc.title}</p>
        {doc.description && (
          <p className="document-description">{doc.description}</p>
        )}
        <div className="document-meta">
          <span className="document-date">{formatDate(doc.created_at)}</span>
          {doc.file_size && (
            <span className="document-size">{formatFileSize(doc.file_size)}</span>
          )}
          <span className="document-filename">{doc.file_name}</span>
        </div>
      </div>
      <a
        href={doc.file_url}
        target="_blank"
        rel="noopener noreferrer"
        className="download-btn"
        aria-label={`${t("Télécharger", "Download")} ${doc.file_name}`}
      >
        ↓ {t("Télécharger", "Download")}
      </a>
    </li>
  );
}
