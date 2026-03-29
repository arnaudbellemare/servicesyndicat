import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_REQUESTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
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

const demoRequests: Request[] = [
  {
    id: "REQ-2026-001",
    building_id: "building-001",
    unit_id: "unit-002",
    submitted_by_co_owner_id: null,
    submitted_by_tenant_id: "tenant-001",
    category: "maintenance",
    priority: "high",
    status: "in_progress",
    subject: "Fuite de plomberie dans la salle de bain",
    description: [
      "Unité 302 - Fuite d'eau sous le lavabo de la salle de bain.",
      "L'eau s'écoule lentement mais constamment.",
      "Le plancher commence à montrer des signes de dommages.",
      "Le locataire demande une intervention rapide."
    ].join("\n"),
    internal_notes: "Plombier contacté - visite prévue le 3 mars 2026.",
    assigned_to: "Plomberie Lafleur inc.",
    target_resolution_date: "2026-03-05",
    actual_resolution_date: null,
    resolution_summary: null,
    created_at: "2026-02-25T08:30:00-05:00",
    updated_at: "2026-02-26T10:15:00-05:00"
  },
  {
    id: "REQ-2026-002",
    building_id: "building-001",
    unit_id: "unit-003",
    submitted_by_co_owner_id: "co-owner-003",
    submitted_by_tenant_id: null,
    category: "complaint",
    priority: "medium",
    status: "in_review",
    subject: "Bruit excessif provenant de l'unité 502",
    description: [
      "Le copropriétaire de l'unité 501 signale des bruits excessifs",
      "provenant de l'unité voisine (502) en soirée et la nuit.",
      "Musique forte et fêtes récurrentes les vendredis et samedis.",
      "Le problème persiste depuis plus d'un mois malgré des discussions",
      "informelles avec le voisin."
    ].join("\n"),
    internal_notes: null,
    assigned_to: null,
    target_resolution_date: null,
    actual_resolution_date: null,
    resolution_summary: null,
    created_at: "2026-02-20T19:45:00-05:00",
    updated_at: "2026-02-21T09:00:00-05:00"
  },
  {
    id: "req-001",
    building_id: "building-001",
    unit_id: "unit-001",
    submitted_by_co_owner_id: null,
    submitted_by_tenant_id: null,
    category: "rule_violation",
    priority: "high",
    status: "in_review",
    subject: "Incident – non-respect du règlement (bruit)",
    description: "Un incident a été signalé en lien avec votre unité : non-respect des règles concernant le bruit.",
    internal_notes: null,
    assigned_to: null,
    target_resolution_date: null,
    actual_resolution_date: null,
    resolution_summary: null,
    created_at: "2026-02-28T14:00:00-05:00",
    updated_at: "2026-02-28T14:00:00-05:00"
  },
  {
    id: "REQ-2026-003",
    building_id: "building-001",
    unit_id: null,
    submitted_by_co_owner_id: "co-owner-001",
    submitted_by_tenant_id: null,
    category: "administrative",
    priority: "low",
    status: "new",
    subject: "Demande de place de stationnement supplémentaire",
    description: [
      "Le copropriétaire de l'unité 101 demande la possibilité de louer",
      "une place de stationnement supplémentaire au sous-sol.",
      "Il a acquis un deuxième véhicule et souhaite connaître la",
      "disponibilité et les tarifs."
    ].join("\n"),
    internal_notes: null,
    assigned_to: null,
    target_resolution_date: null,
    actual_resolution_date: null,
    resolution_summary: null,
    created_at: "2026-02-18T11:00:00-05:00",
    updated_at: "2026-02-18T11:00:00-05:00"
  }
];

export async function listRequests(filters: RequestFilters = {}): Promise<Request[]> {
  if (!isSupabaseConfigured) {
    let filteredRequests = [...demoRequests];
    if (filters.status) {
      filteredRequests = filteredRequests.filter((r) => r.status === filters.status);
    }
    if (filters.category) {
      filteredRequests = filteredRequests.filter((r) => r.category === filters.category);
    }
    if (filters.priority) {
      filteredRequests = filteredRequests.filter((r) => r.priority === filters.priority);
    }
    if (filters.buildingId) {
      filteredRequests = filteredRequests.filter((r) => r.building_id === filters.buildingId);
    }
    if (filters.unitId) {
      filteredRequests = filteredRequests.filter((r) => r.unit_id === filters.unitId);
    }
    if (filters.search) {
      const needle = filters.search.toLowerCase();
      filteredRequests = filteredRequests.filter(
        (r) =>
          r.subject.toLowerCase().includes(needle) ||
          r.description.toLowerCase().includes(needle)
      );
    }
    return filteredRequests;
  }

  let query = supabase.from("requests").select(COL_REQUESTS).order("created_at", {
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
    return demoRequests.find((r) => r.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("requests")
    .select(COL_REQUESTS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Request | null;
}

export async function createRequest(payload: CreateRequestPayload): Promise<Request> {
  if (!isSupabaseConfigured) {
    const demoRequest: Request = {
      id: `REQ-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      building_id: payload.building_id,
      unit_id: payload.unit_id ?? null,
      submitted_by_co_owner_id: payload.submitted_by_co_owner_id ?? null,
      submitted_by_tenant_id: payload.submitted_by_tenant_id ?? null,
      category: payload.category,
      priority: payload.priority ?? "medium",
      status: "new",
      subject: payload.subject,
      description: payload.description,
      internal_notes: null,
      assigned_to: null,
      target_resolution_date: null,
      actual_resolution_date: null,
      resolution_summary: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoRequests.unshift(demoRequest);
    return demoRequest;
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
    .select(COL_REQUESTS)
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
    const index = demoRequests.findIndex((r) => r.id === id);
    if (index < 0) {
      throw new Error("Request not found");
    }
    const updated: Request = {
      ...demoRequests[index],
      ...patch,
      updated_at: new Date().toISOString()
    };
    demoRequests[index] = updated;
    return updated;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("requests")
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    })
    .eq("id", id)
    .select(COL_REQUESTS)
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
