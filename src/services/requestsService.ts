import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import { sanitizeForPostgrest } from "../lib/sanitize";
import type {
  Request,
  RequestCategory,
  RequestPriority,
  RequestStatus,
  Inserts,
  Updates
} from "../types/supabase";

export interface CreateRequestPayload
  extends Pick<
    Inserts<"requests">,
    | "building_id"
    | "unit_id"
    | "category"
    | "priority"
    | "subject"
    | "description"
  > {
  submitted_by_co_owner_id?: string | null;
  submitted_by_tenant_id?: string | null;
}

export interface RequestFilters {
  status?: RequestStatus;
  category?: RequestCategory;
  priority?: RequestPriority;
  search?: string;
  buildingId?: string;
  unitId?: string;
}

export async function listRequests(filters: RequestFilters = {}): Promise<Request[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Request listing");
  }

  let query = supabase.from("requests").select("*").order("created_at", {
    ascending: false
  });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.category) {
    query = query.eq("category", filters.category);
  }
  if (filters.priority) {
    query = query.eq("priority", filters.priority);
  }
  if (filters.buildingId) {
    query = query.eq("building_id", filters.buildingId);
  }
  if (filters.unitId) {
    query = query.eq("unit_id", filters.unitId);
  }
  if (filters.search) {
    const safe = sanitizeForPostgrest(filters.search);
    query = query.or(
      `subject.ilike.%${safe}%,description.ilike.%${safe}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Request[];
}

export async function getRequest(id: string): Promise<Request | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Request lookup");
  }

  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Request | null;
}

export async function createRequest(payload: CreateRequestPayload): Promise<Request> {
  if (!isSupabaseConfigured) {
    requireLiveData("Request creation");
  }

  const insertPayload: Inserts<"requests"> = {
    building_id: payload.building_id,
    unit_id: payload.unit_id ?? null,
    submitted_by_co_owner_id: payload.submitted_by_co_owner_id ?? null,
    submitted_by_tenant_id: payload.submitted_by_tenant_id ?? null,
    category: payload.category,
    priority: payload.priority ?? "medium",
    status: "new",
    subject: payload.subject,
    description: payload.description
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("requests")
    .insert(insertPayload)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Request;
}

export async function updateRequest(
  id: string,
  patch: Updates<"requests">
): Promise<Request> {
  if (!isSupabaseConfigured) {
    requireLiveData("Request update");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("requests")
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Request;
}

export function subscribeToRequests(
  onChange: (request: Request) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("requests-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "requests" },
      (payload) => {
        const next = payload.new as Request;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromRequests(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}

/* ------------------------------------------------------------------ */
/*  Bilingual label helpers                                           */
/* ------------------------------------------------------------------ */

const requestStatusLabels: Record<string, { fr: string; en: string }> = {
  new: { fr: "Nouvelle", en: "New" },
  in_review: { fr: "En examen", en: "In Review" },
  assigned: { fr: "Assignée", en: "Assigned" },
  in_progress: { fr: "En cours", en: "In Progress" },
  waiting_info: { fr: "En attente d'info", en: "Waiting for Info" },
  resolved: { fr: "Résolue", en: "Resolved" },
  closed: { fr: "Fermée", en: "Closed" },
  cancelled: { fr: "Annulée", en: "Cancelled" }
};

export function getRequestStatusLabel(status: string, lang: "fr" | "en" = "fr"): string {
  return requestStatusLabels[status]?.[lang] ?? status;
}

const requestCategoryLabels: Record<string, { fr: string; en: string }> = {
  maintenance: { fr: "Entretien", en: "Maintenance" },
  complaint: { fr: "Plainte", en: "Complaint" },
  question: { fr: "Question", en: "Question" },
  administrative: { fr: "Administratif", en: "Administrative" },
  rule_violation: { fr: "Infraction au règlement", en: "Rule Violation" },
  emergency: { fr: "Urgence", en: "Emergency" },
  other: { fr: "Autre", en: "Other" }
};

export function getRequestCategoryLabel(category: string, lang: "fr" | "en" = "fr"): string {
  return requestCategoryLabels[category]?.[lang] ?? category;
}

const requestPriorityLabels: Record<string, { fr: string; en: string }> = {
  low: { fr: "Basse", en: "Low" },
  medium: { fr: "Moyenne", en: "Medium" },
  high: { fr: "Haute", en: "High" },
  urgent: { fr: "Urgente", en: "Urgent" }
};

export function getRequestPriorityLabel(priority: string, lang: "fr" | "en" = "fr"): string {
  return requestPriorityLabels[priority]?.[lang] ?? priority;
}
