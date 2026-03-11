import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FolderOpen } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";
import { listDocumentsByCategory } from "../../services/documentsService";
import type { Document } from "../../types/supabase";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardValue, BentoCardBody, BentoCardFooter } from "./BentoGrid";
import { SkeletonCard } from "../ui/Skeleton";

export function DocumentsCard(): JSX.Element {
  const { t } = useLocale();
  const { permissions } = useAuth();
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const buildingId = permissions?.managedBuildings?.[0] ?? "building-001";

  useEffect(() => {
    Promise.all([
      listDocumentsByCategory(buildingId, "regulations"),
      listDocumentsByCategory(buildingId, "minutes"),
      listDocumentsByCategory(buildingId, "financial"),
    ])
      .then((results) => setDocs(results.flat()))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [buildingId]);

  if (loading) return <SkeletonCard className="bento-accent-docs" />;

  const latest = docs[0];

  return (
    <BentoCard accent="docs" delay={300}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Documents", "Documents")}</BentoCardTitle>
      </BentoCardHeader>

      <BentoCardBody>
        <BentoCardValue>{docs.length}</BentoCardValue>
        <span className="bento-card-label">
          {t("documents disponibles", "documents available")}
        </span>

        {latest && (
          <div className="bento-latest-item" style={{ marginTop: "0.5rem" }}>
            <FolderOpen size={13} className="bento-latest-icon" aria-hidden />
            <span className="bento-latest-title">{latest.title}</span>
          </div>
        )}
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/documents" className="bento-link">
          {t("Tous les documents", "All documents")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
