import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { DocumentRequirement, Inserts } from "../types/supabase";

export async function listDocumentRequirementsByUnits(
  unitIds: string[]
): Promise<DocumentRequirement[]> {
  if (!unitIds.length) return [];

  if (!isSupabaseConfigured) {
    requireLiveData("Listing document requirements");
  }

  const { data, error } = await supabase
    .from("document_requirements")
    .select("*")
    .in("unit_id", unitIds)
    .order("required_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as DocumentRequirement[];
}

export async function createDocumentRequirement(
  payload: Inserts<"document_requirements">
): Promise<DocumentRequirement> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating a document requirement");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("document_requirements")
    .insert(payload)
    .select("*")
    .single();

  if (error) throw error;
  return data as DocumentRequirement;
}
