/**
 * Board Technical Todos Page
 * Board members view upcoming technical tasks entered by the manager.
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { listBoardTechnicalTodos } from "../../services/boardTechnicalTodosService";
import { useLocale } from "../../i18n/LocaleProvider";
import { Button } from "../../components/ui/Button";

const MONTHS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

const categoryLabels: Record<string, { fr: string; en: string }> = {
  maintenance: { fr: "Maintenance", en: "Maintenance" },
  inspection: { fr: "Inspection", en: "Inspection" },
  repair: { fr: "Réparation", en: "Repair" },
  compliance: { fr: "Conformité", en: "Compliance" },
  study: { fr: "Étude", en: "Study" },
  other: { fr: "Autre", en: "Other" }
};

export function BoardTechnicalTodosPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [todos, setTodos] = useState<Awaited<ReturnType<typeof listBoardTechnicalTodos>>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const currentYear = new Date().getFullYear();
  const [yearFilter, setYearFilter] = useState(currentYear);

  // Board members have access to their buildings - use managed or default
  const buildingIds = permissions?.managedBuildings?.length
    ? permissions.managedBuildings
    : ["1"]; // Demo default

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const data = await listBoardTechnicalTodos(buildingIds, { year: yearFilter });
        if (!cancelled) setTodos(data);
      } catch {
        if (!cancelled) setTodos([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [buildingIds.join(","), yearFilter]);

  const todosByMonth = todos.reduce<Record<number, typeof todos>>((acc, todo) => {
    const m = todo.target_month;
    if (!acc[m]) acc[m] = [];
    acc[m].push(todo);
    return acc;
  }, {});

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
          <h1>{t("Tâches techniques à venir", "Upcoming Technical Tasks")}</h1>
          <p className="muted">
            {t(
              "Tâches et calendrier technique saisis par le gestionnaire.",
              "Technical tasks and calendar entered by the manager."
            )}
          </p>
        </div>
        <select
          className="form-select w-auto"
          value={yearFilter}
          onChange={(e) => setYearFilter(Number(e.target.value))}
        >
          {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p>{t("Chargement...", "Loading...")}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => {
            const monthTodos = (todosByMonth[month] || []).sort((a, b) =>
              (a.due_date || "").localeCompare(b.due_date || "")
            );
            return (
              <div key={month} className="card p-4">
                <h3 className="font-semibold mb-3">{MONTHS[month - 1]} {yearFilter}</h3>
                {monthTodos.length === 0 ? (
                  <p className="text-sm text-muted">{t("Aucune tâche", "No tasks")}</p>
                ) : (
                  <ul className="space-y-2">
                    {monthTodos.map((todo) => {
                      const catLabel = categoryLabels[todo.category] || {
                        fr: todo.category,
                        en: todo.category
                      };
                      return (
                        <li
                          key={todo.id}
                          className={`p-2 rounded border ${
                            todo.status === "completed"
                              ? "bg-muted/30 line-through opacity-75"
                              : "border-border"
                          }`}
                        >
                          <span className="font-medium">{todo.title}</span>
                          <div className="text-xs text-muted mt-0.5">
                            {language === "fr" ? catLabel.fr : catLabel.en}
                            {todo.due_date && ` • ${todo.due_date}`}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
