/**
 * Protocols service - step-by-step to-dos for co-owner situations
 * Manager enters protocols; co-owners follow step-by-step guides
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

export interface ProtocolStep {
  order: number;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
}

export interface Protocol {
  id: string;
  building_id: string;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  category: string;
  steps: ProtocolStep[];
  created_at: string;
}

export async function listProtocols(buildingId: string): Promise<Protocol[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing protocols");
  }

  const { data, error } = await supabase
    .from("protocols")
    .select("*")
    .eq("building_id", buildingId)
    .order("title_fr", { ascending: true });

  if (error) throw error;
  return (data ?? []) as Protocol[];
}
