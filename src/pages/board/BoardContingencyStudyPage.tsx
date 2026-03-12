/**
 * Board Contingency Study Page
 * Board members view contingency fund studies and budget follow-up.
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { listBoardContingencyStudies } from "../../services/boardContingencyStudyService";
import { useLocale } from "../../i18n/LocaleProvider";
import { Button } from "../../components/ui/Button";

export function BoardContingencyStudyPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [studies, setStudies] = useState<Awaited<ReturnType<typeof listBoardContingencyStudies>>>([]);
  const [isLoading, setIsLoading] = useState(true);

  const buildingIds = permissions?.managedBuildings?.length
    ? permissions.managedBuildings
    : ["1"];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const data = await listBoardContingencyStudies(buildingIds);
        if (!cancelled) setStudies(data);
      } catch {
        if (!cancelled) setStudies([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [buildingIds.join(",")]);

  const formatCurrency = (n: number | null) =>
    n != null
      ? new Intl.NumberFormat(language === "fr" ? "fr-CA" : "en-CA", {
          style: "currency",
          currency: "CAD"
        }).format(n)
      : "—";

  return (
    <section className="page-section">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Conseil", "Board")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <div className="page-header">
        <div>
          <h1>{t("Étude des fonds de prévoyance", "Contingency Fund Study")}</h1>
          <p className="muted">
            {t(
              "Suivi des études et du budget des fonds de prévoyance.",
              "Track reserve fund studies and budget follow-up."
            )}
          </p>
        </div>
      </div>

      {isLoading ? (
        <p>{t("Chargement...", "Loading...")}</p>
      ) : studies.length === 0 ? (
        <div className="card p-12 text-center text-muted">
          <p>{t("Aucune étude disponible", "No studies available")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {studies.map((study) => (
            <div key={study.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <span className="font-semibold">
                  {t("Étude du", "Study of")}{" "}
                  {new Date(study.study_date).toLocaleDateString(
                    language === "fr" ? "fr-CA" : "en-CA"
                  )}
                </span>
                <span
                  className={`badge ${
                    study.status === "active"
                      ? "badge-success"
                      : study.status === "draft"
                      ? "badge-warning"
                      : "badge-outline"
                  }`}
                >
                  {study.status === "active"
                    ? t("Active", "Active")
                    : study.status === "draft"
                    ? t("Brouillon", "Draft")
                    : t("Archivée", "Archived")}
                </span>
              </div>
              {study.firm_name && (
                <p className="text-sm text-muted mb-2">{study.firm_name}</p>
              )}
              {study.summary && <p className="text-sm mb-3 line-clamp-2">{study.summary}</p>}
              <div className="text-sm font-medium">
                {t("Financement recommandé", "Recommended funding")}:{" "}
                {formatCurrency(study.recommended_funding)}
              </div>
              {study.study_valid_until && (
                <p className="text-xs text-muted mt-2">
                  {t("Valide jusqu'au", "Valid until")}{" "}
                  {new Date(study.study_valid_until).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
