import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { Unit } from "../types/supabase";

export async function getUnit(id: string): Promise<Unit | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Unit lookup");
  }

  const { data, error } = await supabase
    .from("units")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Unit | null;
}

export async function listUnitsByBuilding(buildingId: string): Promise<Unit[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Unit listing");
  }

  const { data, error } = await supabase
    .from("units")
    .select("*")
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
