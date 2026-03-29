/**
 * Board Technical Todos Service
 * Fetches technical todos for board members (entered by manager in ManagerSyndicat).
 */

import { COL_TECHNICAL_TODOS } from "../lib/postgrestColumns";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export interface TechnicalTodo {
  id: string;
  building_id: string;
  title: string;
  description: string | null;
  category: string;
  target_month: number;
  target_year: number;
  due_date: string | null;
  status: string;
  priority: string;
  created_at: string;
}

const demoTodos: TechnicalTodo[] = [
  {
    id: "1",
    building_id: "1",
    title: "Inspection annuelle ascenseur",
    description: "Inspection obligatoire par RBQ",
    category: "inspection",
    target_month: 3,
    target_year: new Date().getFullYear(),
    due_date: `${new Date().getFullYear()}-03-15`,
    status: "pending",
    priority: "high",
    created_at: new Date().toISOString()
  },
  {
    id: "2",
    building_id: "1",
    title: "Entretien CVC trimestriel",
    description: "Contrat de maintenance HVAC",
    category: "maintenance",
    target_month: 3,
    target_year: new Date().getFullYear(),
    due_date: null,
    status: "completed",
    priority: "medium",
    created_at: new Date().toISOString()
  }
];

export async function listBoardTechnicalTodos(
  buildingIds: string[],
  filters?: { year?: number }
): Promise<TechnicalTodo[]> {
  if (!isSupabaseConfigured) {
    const year = filters?.year ?? new Date().getFullYear();
    return demoTodos
      .filter((t) => buildingIds.includes(t.building_id) && t.target_year === year)
      .sort((a, b) => (a.due_date || "").localeCompare(b.due_date || ""));
  }

  if (buildingIds.length === 0) return [];
  const year = filters?.year ?? new Date().getFullYear();

  const { data, error } = await supabase
    .from("technical_todos")
    .select(COL_TECHNICAL_TODOS)
    .in("building_id", buildingIds)
    .eq("target_year", year)
    .order("target_month")
    .order("due_date");

  if (error) throw error;
  return (data as TechnicalTodo[]) || [];
}
