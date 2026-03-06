import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { Card, Heading, Inset, Text } from "frosted-ui";
import { Download } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { getDocument } from "../services/documentsService";
import { BackToHome } from "../components/BackToHome";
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
    if (documentId) {
      getDocument(documentId).then(setDoc);
    }
  }, [documentId]);

  if (!documentId) {
    return (
      <section className="stack">
        <BackToHome to="/" labelFr="Retour à l'accueil" labelEn="Back to home" style={{ marginTop: 0 }} />
        <Text size="2" color="gray">{t("Identifiant manquant", "Missing identifier")}</Text>
      </section>
    );
  }

  if (!doc) {
    return (
      <section className="stack">
        <BackToHome to={backTo} labelFr={backLabelFr} labelEn={backLabelEn} variant="back" style={{ marginTop: 0 }} />
        <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
      </section>
    );
  }

  return (
    <section className="stack">
      <BackToHome to={backTo} labelFr={backLabelFr} labelEn={backLabelEn} variant="back" style={{ marginTop: 0 }} />
      <Heading size="6">{doc.title}</Heading>
      <Card variant="surface">
        <Inset side="all" p="current">
          <div className="stack-sm">
            {doc.description && (
              <Text size="2" color="gray" style={{ lineHeight: 1.6 }}>
                {doc.description}
              </Text>
            )}
            <a
              href={doc.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-download-document"
              style={{ marginTop: doc.description ? "1rem" : 0 }}
            >
              <Download size={18} strokeWidth={2} style={{ flexShrink: 0 }} />
              {t("Télécharger le document", "Download document")}
            </a>
          </div>
        </Inset>
      </Card>
    </section>
  );
}
