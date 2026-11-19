/**
 * Board Contingency Study Service
 * Fetches contingency fund studies for board members.
 */

import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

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

export async function listBoardContingencyStudies(
  buildingIds: string[]
): Promise<ContingencyStudy[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing board contingency studies");
  }

  if (buildingIds.length === 0) return [];

  const { data, error } = await supabase
    .from("contingency_studies")
    .select("*")
    .in("building_id", buildingIds)
    .order("study_date", { ascending: false });

  if (error) throw error;
  return (data as ContingencyStudy[]) || [];
}
