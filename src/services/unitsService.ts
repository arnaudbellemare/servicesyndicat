import { COL_UNITS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Unit } from "../types/supabase";

const demoUnits: Unit[] = [
  {
    id: "unit-001",
    building_id: "building-001",
    unit_number: "101",
    floor: 1,
    unit_type: "studio",
    square_feet: 450,
    share_percentage: 3.2,
    parking_spots: 0,
    locker_count: 1,
    current_status: "occupied_owner",
    monthly_condo_fee: 285.0,
    created_at: "2024-06-15T10:00:00-04:00",
    updated_at: "2026-01-05T09:00:00-05:00"
  },
  {
    id: "unit-002",
    building_id: "building-001",
    unit_number: "302",
    floor: 3,
    unit_type: "2_bedroom",
    square_feet: 950,
    share_percentage: 6.8,
    parking_spots: 1,
    locker_count: 1,
    current_status: "occupied_tenant",
    monthly_condo_fee: 475.0,
    created_at: "2024-06-15T10:00:00-04:00",
    updated_at: "2026-02-01T14:00:00-05:00"
  },
  {
    id: "unit-003",
    building_id: "building-001",
    unit_number: "501",
    floor: 5,
    unit_type: "penthouse",
    square_feet: 1800,
    share_percentage: 12.5,
    parking_spots: 2,
    locker_count: 2,
    current_status: "occupied_owner",
    monthly_condo_fee: 890.0,
    created_at: "2024-06-15T10:00:00-04:00",
    updated_at: "2026-01-15T11:00:00-05:00"
  }
];

export async function getUnit(id: string): Promise<Unit | null> {
  if (!isSupabaseConfigured) {
    return demoUnits.find((u) => u.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("units")
    .select(COL_UNITS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Unit | null;
}

export async function listUnitsByBuilding(buildingId: string): Promise<Unit[]> {
  if (!isSupabaseConfigured) {
    return demoUnits.filter((u) => u.building_id === buildingId);
  }

  const { data, error } = await supabase
    .from("units")
    .select(COL_UNITS)
    .eq("building_id", buildingId)
    .order("unit_number", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as Unit[];
}

const unitTypeLabels: Record<string, { fr: string; en: string }> = {
  studio: { fr: "Studio", en: "Studio" },
  "1_bedroom": { fr: "3\u00BD (1 chambre)", en: "1 Bedroom" },
  "2_bedroom": { fr: "4\u00BD (2 chambres)", en: "2 Bedrooms" },
  "3_bedroom": { fr: "5\u00BD (3 chambres)", en: "3 Bedrooms" },
  penthouse: { fr: "Penthouse", en: "Penthouse" },
  commercial: { fr: "Commercial", en: "Commercial" },
  other: { fr: "Autre", en: "Other" }
};

export function getUnitTypeLabel(type: string, lang: "fr" | "en" = "fr"): string {
  return unitTypeLabels[type]?.[lang] ?? type;
}

const unitStatusLabels: Record<string, { fr: string; en: string }> = {
  occupied_owner: { fr: "Occupé (propriétaire)", en: "Occupied (Owner)" },
  occupied_tenant: { fr: "Occupé (locataire)", en: "Occupied (Tenant)" },
  vacant: { fr: "Vacant", en: "Vacant" },
  under_renovation: { fr: "En rénovation", en: "Under Renovation" }
};

export function getUnitStatusLabel(status: string, lang: "fr" | "en" = "fr"): string {
  return unitStatusLabels[status]?.[lang] ?? status;
}
