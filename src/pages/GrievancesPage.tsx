import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, ArrowLeft } from "lucide-react";
import { CreateGrievanceDialog } from "../components/CreateGrievanceDialog";
import { GrievanceStatusBadge } from "../components/GrievanceStatusBadge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { useLocale } from "../i18n/LocaleProvider";
import {
  createGrievance,
  listGrievances,
  subscribeToGrievances,
  unsubscribeFromGrievances,
  type CreateGrievancePayload
} from "../services/grievancesService";
import type { Grievance, GrievanceCategory, GrievanceStatus } from "../types/supabase";

const categories: { value: GrievanceCategory | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Toutes catégories", labelEn: "All categories" },
  { value: "working_conditions", labelFr: "Conditions de travail", labelEn: "Working conditions" },
  { value: "discrimination", labelFr: "Discrimination", labelEn: "Discrimination" },
  { value: "harassment", labelFr: "Harcèlement", labelEn: "Harassment" },
  { value: "wages", labelFr: "Salaires", labelEn: "Wages" },
  { value: "benefits", labelFr: "Avantages", labelEn: "Benefits" },
  { value: "termination", labelFr: "Congédiement", labelEn: "Termination" },
  { value: "other", labelFr: "Autre", labelEn: "Other" }
];

const statuses: { value: GrievanceStatus | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Tous statuts", labelEn: "All statuses" },
  { value: "submitted", labelFr: "Soumise", labelEn: "Submitted" },
  { value: "under_review", labelFr: "En révision", labelEn: "Under review" },
  { value: "in_negotiation", labelFr: "En négociation", labelEn: "In negotiation" },
  { value: "resolved", labelFr: "Résolue", labelEn: "Resolved" },
  { value: "withdrawn", labelFr: "Retirée", labelEn: "Withdrawn" },
  { value: "escalated", labelFr: "Escaladée", labelEn: "Escalated" }
];

export function GrievancesPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [statusFilter, setStatusFilter] = useState<GrievanceStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<GrievanceCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchGrievances = async () => {
    const result = await listGrievances({
      status: statusFilter === "all" ? undefined : statusFilter,
      category: categoryFilter === "all" ? undefined : categoryFilter,
      search: search || undefined
    });
    setGrievances(result);
  };

  useEffect(() => {
    setIsLoading(true);
    void fetchGrievances().finally(() => setIsLoading(false));
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    const channel = subscribeToGrievances(() => {
      void fetchGrievances();
    });
    return () => {
      unsubscribeFromGrievances(channel);
    };
  }, [statusFilter, categoryFilter, search]);

  const sortedGrievances = useMemo(
    () =>
      [...grievances].sort(
        (left, right) =>
          new Date(right.updated_at).getTime() - new Date(left.updated_at).getTime()
      ),
    [grievances]
  );

  const handleCreate = async (payload: CreateGrievancePayload) => {
    const grievance = await createGrievance(payload);
    await fetchGrievances();
    navigate(`/plaintes/${grievance.id}`);
  };

  const getCategoryLabel = (cat: typeof categories[0]) =>
    language === "en" ? cat.labelEn : cat.labelFr;

  const getStatusLabel = (stat: typeof statuses[0]) =>
    language === "en" ? stat.labelEn : stat.labelFr;

  return (
    <section className="stack">
      <div className="row spread align-center">
        <div>
          <h2>{t("Plaintes", "Grievances")}</h2>
          <p>{t("Gestion des plaintes syndicales", "Manage union grievances")}</p>
        </div>
        <div className="row align-center gap-2">
          <Button variant="ghost" onClick={() => navigate("/")}>
            <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
            {t("Retour", "Back")}
          </Button>
          <CreateGrievanceDialog onCreate={handleCreate} />
        </div>
      </div>

      <Card className="filters">
        <Input
          placeholder={t("Rechercher par titre, membre ou employeur...", "Search by title, member or employer...")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="input"
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value as GrievanceCategory | "all")
          }
        >
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {getCategoryLabel(cat)}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as GrievanceStatus | "all")
          }
        >
          {statuses.map((stat) => (
            <option key={stat.value} value={stat.value}>
              {getStatusLabel(stat)}
            </option>
          ))}
        </select>
      </Card>

      {isLoading ? <p>{t("Chargement des plaintes...", "Loading grievances...")}</p> : null}

      <div className="grievances-list">
        {sortedGrievances.map((grievance) => (
          <Card key={grievance.id} className="grievance-row">
            <div>
              <h3>{grievance.title}</h3>
              <p>{grievance.member_name}</p>
              {grievance.employer_name && (
                <p className="muted">{grievance.employer_name}</p>
              )}
            </div>
            <GrievanceStatusBadge status={grievance.status} />
            <span className={`grievance-priority priority-${grievance.priority}`}>
              {grievance.priority}
            </span>
            <Button
              variant="secondary"
              onClick={() => navigate(`/plaintes/${grievance.id}`)}
              className="btn-with-icon"
            >
              <ExternalLink size={16} style={{ marginRight: "6px" }} />
              {t("Ouvrir", "Open")}
            </Button>
          </Card>
        ))}
      </div>

      {!isLoading && sortedGrievances.length === 0 && (
        <Card className="empty-state">
          <p>{t("Aucune plainte trouvée.", "No grievances found.")}</p>
        </Card>
      )}
    </section>
  );
}
