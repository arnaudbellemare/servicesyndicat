/**
 * Board Contingency Study Service
 * Fetches contingency fund studies for board members.
 */

import { COL_CONTINGENCY_STUDIES } from "../lib/postgrestColumns";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export interface ContingencyStudy {
  id: string;
  building_id: string;
  study_date: string;
  firm_name: string | null;
  summary: string | null;
  recommended_funding: number | null;
  study_valid_until: string | null;
  status: string;
  created_at: string;
}

const demoStudies: ContingencyStudy[] = [
  {
    id: "1",
    building_id: "1",
    study_date: "2024-06-15",
    firm_name: "Groupe Conseil Bâtiment",
    summary: "Travaux majeurs prévus sur 15 ans. Toiture à refaire en 2027.",
    recommended_funding: 25000,
    study_valid_until: "2029-06-15",
    status: "active",
    created_at: new Date().toISOString()
  }
];

export async function listBoardContingencyStudies(
  buildingIds: string[]
): Promise<ContingencyStudy[]> {
  if (!isSupabaseConfigured) {
    return demoStudies
      .filter((s) => buildingIds.includes(s.building_id))
      .sort((a, b) => b.study_date.localeCompare(a.study_date));
  }

  if (buildingIds.length === 0) return [];

  const { data, error } = await supabase
    .from("contingency_studies")
    .select(COL_CONTINGENCY_STUDIES)
    .in("building_id", buildingIds)
    .order("study_date", { ascending: false });

  if (error) throw error;
  return (data as ContingencyStudy[]) || [];
}
