/**
 * Board Technical Todos Service
 * Fetches technical todos for board members (entered by manager in ManagerSyndicat).
 */

import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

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

export async function listBoardTechnicalTodos(
  buildingIds: string[],
  filters?: { year?: number }
): Promise<TechnicalTodo[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing board technical todos");
  }

  if (buildingIds.length === 0) return [];
  const year = filters?.year ?? new Date().getFullYear();

  const { data, error } = await supabase
    .from("technical_todos")
    .select("*")
    .in("building_id", buildingIds)
    .eq("target_year", year)
    .order("target_month")
    .order("due_date");

  if (error) throw error;
  return (data as TechnicalTodo[]) || [];
}
