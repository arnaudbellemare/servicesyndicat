import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import { createSignedUrl } from "./storageService";
import type { TenantDocument, Inserts, Updates } from "../types/supabase";

export type TenantDocumentType = "lease" | "insurance_proof" | "rules_ack";
export type TenantDocumentValidationStatus = "pending" | "approved" | "rejected";

const TENANT_DOCUMENT_COLUMNS = [
  "id",
  "tenant_id",
  "document_type",
  "file_url",
  "file_name",
  "file_size",
  "validation_status",
  "required_at",
  "required_by",
  "created_at",
  "updated_at"
].join(", ");

async function hydrateTenantDocument(
  document: TenantDocument
): Promise<TenantDocument> {
  if (!isSupabaseConfigured || !document.file_url || /^https?:\/\//.test(document.file_url)) {
    return document;
  }

  return {
    ...document,
    file_url: await createSignedUrl("tenant-documents", document.file_url)
  };
}

export async function listTenantDocuments(tenantId: string): Promise<TenantDocument[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing tenant documents");
  }

  const { data, error } = await supabase
    .from("tenant_documents")
    .select(TENANT_DOCUMENT_COLUMNS)
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return Promise.all(((data ?? []) as TenantDocument[]).map(hydrateTenantDocument));
}

export async function getTenantDocument(id: string): Promise<TenantDocument | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a tenant document");
  }

  const { data, error } = await supabase
    .from("tenant_documents")
    .select(TENANT_DOCUMENT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? hydrateTenantDocument(data as TenantDocument) : null;
}

export async function createTenantDocument(
  payload: Inserts<"tenant_documents">
): Promise<TenantDocument> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating a tenant document");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenant_documents")
    .insert(payload)
    .select(TENANT_DOCUMENT_COLUMNS)
    .single();

  if (error) throw error;
  return hydrateTenantDocument(data as TenantDocument);
}

export async function updateTenantDocument(
  id: string,
  patch: Updates<"tenant_documents">
): Promise<TenantDocument> {
  if (!isSupabaseConfigured) {
    requireLiveData("Updating a tenant document");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("tenant_documents")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(TENANT_DOCUMENT_COLUMNS)
    .single();

  if (error) throw error;
  return hydrateTenantDocument(data as TenantDocument);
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
