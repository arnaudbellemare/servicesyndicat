import { COL_BUILDINGS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Building } from "../types/supabase";

const demoBuildings: Building[] = [
  {
    id: "building-001",
    name: "Résidence du Parc",
    address: "1250, boulevard René-Lévesque Ouest",
    city: "Montréal",
    postal_code: "H3B 4W8",
    construction_year: 1998,
    total_units: 24,
    total_square_feet: 42000,
    syndicate_name: "Syndicat de copropriété Résidence du Parc",
    fiscal_year_start: "2026-01-01",
    fiscal_year_end: "2026-12-31",
    manager_id: null,
    created_at: "2024-06-15T10:00:00-04:00",
    updated_at: "2026-01-05T09:00:00-05:00"
  },
  {
    id: "building-002",
    name: "Tour Bellevue",
    address: "4500, avenue des Pins",
    city: "Montréal",
    postal_code: "H2W 1S3",
    construction_year: 2012,
    total_units: 48,
    total_square_feet: 96000,
    syndicate_name: "Syndicat de copropriété Tour Bellevue",
    fiscal_year_start: "2026-04-01",
    fiscal_year_end: "2027-03-31",
    manager_id: null,
    created_at: "2024-03-10T14:00:00-04:00",
    updated_at: "2026-02-10T11:30:00-05:00"
  }
];

export async function getBuilding(id: string): Promise<Building | null> {
  if (!isSupabaseConfigured) {
    return demoBuildings.find((b) => b.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("buildings")
    .select(COL_BUILDINGS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Building | null;
}

export async function listBuildings(): Promise<Building[]> {
  if (!isSupabaseConfigured) {
    return [...demoBuildings];
  }

  const { data, error } = await supabase
    .from("buildings")
    .select(COL_BUILDINGS)
    .order("name", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as Building[];
}
