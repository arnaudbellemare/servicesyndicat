import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { Building } from "../types/supabase";

export async function getBuilding(id: string): Promise<Building | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Building lookup");
  }

  const { data, error } = await supabase
    .from("buildings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Building | null;
}

export async function listBuildings(): Promise<Building[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Building listing");
  }

  const { data, error } = await supabase
    .from("buildings")
    .select("*")
    .order("name", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as Building[];
}
