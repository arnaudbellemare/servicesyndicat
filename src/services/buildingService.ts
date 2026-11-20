import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Building, Unit } from "../types/supabase";

// ─── Demo data ───────────────────────────────────────────────────────────────

const demoBuilding: Building = {
  id: "bld-demo-01",
  name: "Le Château Laurier",
  address: "1234 rue Saint-Denis",
  city: "Montréal",
  postal_code: "H2X 1K5",
  total_units: 48,
  year_built: 1998,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

const demoUnit: Unit = {
  id: "unit-demo-01",
  building_id: "bld-demo-01",
  unit_number: "405",
  floor: 4,
  type: "2br",
  area_sqft: 920,
  parking_spots: 1,
  share_percentage: 2.08,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

// ─── Service functions ────────────────────────────────────────────────────────

export async function getMyBuilding(profileId: string): Promise<Building | null> {
  if (!isSupabaseConfigured) {
    return demoBuilding;
  }

  // Building is determined through the co_owner → unit → building chain
  const { data, error } = await supabase
    .from("co_owners")
    .select("units(building_id, buildings(*))")
    .eq("profile_id", profileId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nested = (data as any)?.units?.buildings;
  return (nested as Building) ?? null;
}

export async function getBuildingById(buildingId: string): Promise<Building | null> {
  if (!isSupabaseConfigured) {
    return buildingId === demoBuilding.id ? demoBuilding : null;
  }

  const { data, error } = await supabase
    .from("buildings")
    .select("*")
    .eq("id", buildingId)
    .maybeSingle();

  if (error) throw error;
  return data as Building | null;
}

export async function getMyUnit(profileId: string): Promise<Unit | null> {
  if (!isSupabaseConfigured) {
    return demoUnit;
  }

  const { data, error } = await supabase
    .from("co_owners")
    .select("units(*)")
    .eq("profile_id", profileId)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const unit = (data as any)?.units;
  return (unit as Unit) ?? null;
}

export async function listBuildingUnits(buildingId: string): Promise<Unit[]> {
  if (!isSupabaseConfigured) {
    return buildingId === demoBuilding.id ? [demoUnit] : [];
  }

  const { data, error } = await supabase
    .from("units")
    .select("*")
    .eq("building_id", buildingId)
    .order("unit_number");

  if (error) throw error;
  return (data ?? []) as Unit[];
}
