import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { Text } from "../components/ui/Text";
import { ArrowLeft, Download, FileText } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { getDocument } from "../services/documentsService";
import type { Document } from "../types/supabase";

export function DocumentDetailPage(): JSX.Element {
  const { t } = useLocale();
  const { documentId } = useParams<{ documentId: string }>();
  const location = useLocation();
  const [doc, setDoc] = useState<Document | null>(null);

  const fromParam = new URLSearchParams(location.search).get("from");
  const fromLocataire = fromParam === "locataire";
  const fromHub = fromParam === "hub";

  const backTo = fromLocataire ? "/locataire" : fromHub ? "/documents" : "/";
  const backLabelFr = fromLocataire ? "Retour au règlement" : fromHub ? "Retour aux documents" : "Retour à l'accueil";
  const backLabelEn = fromLocataire ? "Back to regulations" : fromHub ? "Back to documents" : "Back to home";

  useEffect(() => {
    if (documentId) getDocument(documentId).then(setDoc);
  }, [documentId]);

  if (!documentId) {
    return (
      <section className="document-detail-page">
        <Link to="/" className="document-detail-back"><ArrowLeft size={18} aria-hidden />{t("Retour à l'accueil", "Back to home")}</Link>
        <Text size="2" color="gray">{t("Identifiant manquant", "Missing identifier")}</Text>
      </section>
    );
  }

  if (!doc) {
    return (
      <section className="document-detail-page">
        <Link to={backTo} className="document-detail-back"><ArrowLeft size={18} aria-hidden />{t(backLabelFr, backLabelEn)}</Link>
        <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
      </section>
    );
  }

  return (
    <section className="document-detail-page">
      <Link to={backTo} className="document-detail-back">
        <ArrowLeft size={18} aria-hidden />
        {t(backLabelFr, backLabelEn)}
      </Link>

      <header className="document-detail-header">
        <div className="document-detail-icon" aria-hidden>
          <FileText size={28} />
        </div>
        <h1 className="document-detail-title">{doc.title}</h1>
      </header>

      <div className="document-detail-body">
        {doc.description && (
          <div className="document-detail-block">
            <p className="document-detail-description">{doc.description}</p>
          </div>
        )}
        <a
          href={doc.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="document-detail-download"
        >
          <Download size={18} strokeWidth={2} aria-hidden />
          {t("Télécharger le document", "Download document")}
        </a>
      </div>
    </section>
  );
}
