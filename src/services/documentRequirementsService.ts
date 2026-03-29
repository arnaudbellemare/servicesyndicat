import { COL_DOCUMENT_REQUIREMENTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { DocumentRequirement, Inserts } from "../types/supabase";

const demoDocumentRequirements: DocumentRequirement[] = [
  {
    id: "dr-001",
    unit_id: "unit-001",
    document_type: "insurance_proof",
    required_at: "2025-06-01",
    required_by: "manager-001",
    created_at: "2025-05-01T10:00:00-04:00"
  },
  {
    id: "dr-002",
    unit_id: "unit-001",
    document_type: "rules_ack",
    required_at: "2025-06-15",
    required_by: "manager-001",
    created_at: "2025-05-15T09:00:00-04:00"
  }
];

export async function listDocumentRequirementsByUnits(
  unitIds: string[]
): Promise<DocumentRequirement[]> {
  if (!unitIds.length) return [];

  if (!isSupabaseConfigured) {
    return demoDocumentRequirements.filter((r) => unitIds.includes(r.unit_id));
  }

  const { data, error } = await supabase
    .from("document_requirements")
    .select(COL_DOCUMENT_REQUIREMENTS)
    .in("unit_id", unitIds)
    .order("required_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as DocumentRequirement[];
}

export async function createDocumentRequirement(
  payload: Inserts<"document_requirements">
): Promise<DocumentRequirement> {
  if (!isSupabaseConfigured) {
    const req: DocumentRequirement = {
      id: `dr-demo-${crypto.randomUUID().slice(0, 8)}`,
      unit_id: payload.unit_id,
      document_type: payload.document_type,
      required_at: payload.required_at,
      required_by: payload.required_by ?? null,
      created_at: new Date().toISOString()
    };
    demoDocumentRequirements.push(req);
    return req;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("document_requirements")
    .insert(payload)
    .select(COL_DOCUMENT_REQUIREMENTS)
    .single();

  if (error) throw error;
  return data as DocumentRequirement;
}
