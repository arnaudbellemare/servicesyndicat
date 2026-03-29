import { COL_TENANT_DOCUMENTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { TenantDocument, Inserts, Updates } from "../types/supabase";

export type TenantDocumentType = "lease" | "insurance_proof" | "rules_ack";
export type TenantDocumentValidationStatus = "pending" | "approved" | "rejected";

const demoTenantDocuments: TenantDocument[] = [
  {
    id: "td-001",
    tenant_id: "tenant-001",
    document_type: "lease",
    file_url: "/documents/tenant-001-lease.pdf",
    file_name: "contrat-bail-2025.pdf",
    file_size: 245000,
    validation_status: "approved",
    required_at: "2025-06-01",
    required_by: "manager-001",
    created_at: "2025-05-20T10:00:00-04:00",
    updated_at: "2025-06-05T14:00:00-04:00"
  },
  {
    id: "td-002",
    tenant_id: "tenant-001",
    document_type: "insurance_proof",
    file_url: "",
    file_name: null,
    file_size: null,
    validation_status: "pending",
    required_at: "2025-06-01",
    required_by: "manager-001",
    created_at: "2025-06-01T09:00:00-04:00",
    updated_at: "2025-06-01T09:00:00-04:00"
  }
];

export async function listTenantDocuments(tenantId: string): Promise<TenantDocument[]> {
  if (!isSupabaseConfigured) {
    return demoTenantDocuments.filter((d) => d.tenant_id === tenantId);
  }

  const { data, error } = await supabase
    .from("tenant_documents")
    .select(COL_TENANT_DOCUMENTS)
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as TenantDocument[];
}

export async function getTenantDocument(id: string): Promise<TenantDocument | null> {
  if (!isSupabaseConfigured) {
    return demoTenantDocuments.find((d) => d.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("tenant_documents")
    .select(COL_TENANT_DOCUMENTS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as TenantDocument | null;
}

export async function createTenantDocument(
  payload: Inserts<"tenant_documents">
): Promise<TenantDocument> {
  if (!isSupabaseConfigured) {
    const doc: TenantDocument = {
      id: `td-demo-${crypto.randomUUID().slice(0, 8)}`,
      tenant_id: payload.tenant_id,
      document_type: payload.document_type,
      file_url: payload.file_url,
      file_name: payload.file_name ?? null,
      file_size: payload.file_size ?? null,
      validation_status: payload.validation_status ?? "pending",
      required_at: payload.required_at ?? null,
      required_by: payload.required_by ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoTenantDocuments.unshift(doc);
    return doc;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenant_documents")
    .insert(payload)
    .select(COL_TENANT_DOCUMENTS)
    .single();

  if (error) throw error;
  return data as TenantDocument;
}

export async function updateTenantDocument(
  id: string,
  patch: Updates<"tenant_documents">
): Promise<TenantDocument> {
  if (!isSupabaseConfigured) {
    const idx = demoTenantDocuments.findIndex((d) => d.id === id);
    if (idx < 0) throw new Error("Tenant document not found");
    const updated: TenantDocument = {
      ...demoTenantDocuments[idx],
      ...patch,
      updated_at: new Date().toISOString()
    };
    demoTenantDocuments[idx] = updated;
    return updated;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenant_documents")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(COL_TENANT_DOCUMENTS)
    .single();

  if (error) throw error;
  return data as TenantDocument;
}

const documentTypeLabels: Record<string, { fr: string; en: string }> = {
  lease: { fr: "Contrat de bail", en: "Lease" },
  insurance_proof: { fr: "Preuve d'assurance", en: "Insurance proof" },
  rules_ack: { fr: "Accusé de réception du règlement", en: "Rules acknowledgment" }
};

export function getTenantDocumentTypeLabel(
  type: string,
  lang: "fr" | "en" = "fr"
): string {
  return documentTypeLabels[type]?.[lang] ?? type;
}

const validationStatusLabels: Record<string, { fr: string; en: string }> = {
  pending: { fr: "En attente", en: "Pending" },
  approved: { fr: "Approuvé", en: "Approved" },
  rejected: { fr: "Refusé", en: "Rejected" }
};

export function getValidationStatusLabel(
  status: string,
  lang: "fr" | "en" = "fr"
): string {
  return validationStatusLabels[status]?.[lang] ?? status;
}
