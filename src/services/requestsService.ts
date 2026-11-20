import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type {
  Inserts,
  Request,
  RequestCategory,
  RequestComment,
  RequestStatus,
  Updates,
} from "../types/supabase";

// ─── Payload helpers ──────────────────────────────────────────────────────────

export interface CreateRequestPayload
  extends Pick<
    Inserts<"requests">,
    | "title"
    | "description"
    | "category"
    | "priority"
    | "unit_id"
  > {
  created_by?: string | null;
}

export interface RequestFilters {
  status?: RequestStatus;
  category?: RequestCategory;
  search?: string;
  unitId?: string;
}

// ─── Demo data ────────────────────────────────────────────────────────────────

const demoRequests: Request[] = [
  {
    id: "REQ-2026-001",
    unit_id: "unit-demo-01",
    title: "Fuite sous l'évier de cuisine",
    description: "Un filet d'eau s'écoule sous l'évier depuis 2 jours. Le joint semble endommagé.",
    category: "plumbing",
    status: "submitted",
    priority: "medium",
    created_by: null,
    assigned_to: null,
    completed_at: null,
    created_at: "2026-02-20T10:00:00-05:00",
    updated_at: "2026-02-20T10:00:00-05:00",
  },
  {
    id: "REQ-2026-002",
    unit_id: "unit-demo-01",
    title: "Chauffage insuffisant – chambre principale",
    description: "La chambre principale ne chauffe pas correctement malgré le thermostat à 22°C.",
    category: "hvac",
    status: "in_progress",
    priority: "high",
    created_by: null,
    assigned_to: "Jean Côté",
    completed_at: null,
    created_at: "2026-02-15T08:30:00-05:00",
    updated_at: "2026-02-22T14:00:00-05:00",
  },
  {
    id: "REQ-2026-003",
    unit_id: "unit-demo-01",
    title: "Ampoule grillée couloir commun",
    description: "L'ampoule du couloir au 4e étage (côté ascenseur) est défectueuse.",
    category: "common_area",
    status: "completed",
    priority: "low",
    created_by: null,
    assigned_to: "Préposé entretien",
    completed_at: "2026-02-10T11:00:00-05:00",
    created_at: "2026-02-08T09:00:00-05:00",
    updated_at: "2026-02-10T11:00:00-05:00",
  },
];

const demoComments: RequestComment[] = [
  {
    id: "cmt-req-1",
    request_id: "REQ-2026-002",
    author_id: null,
    body: "Technicien planifié pour le 25 février entre 9h et 12h. Merci d'être disponible.",
    created_at: "2026-02-22T14:00:00-05:00",
  },
];

// ─── Service functions ────────────────────────────────────────────────────────

export async function listRequests(filters: RequestFilters = {}): Promise<Request[]> {
  if (!isSupabaseConfigured) {
    let result = [...demoRequests];
    if (filters.status) result = result.filter((r) => r.status === filters.status);
    if (filters.category) result = result.filter((r) => r.category === filters.category);
    if (filters.unitId) result = result.filter((r) => r.unit_id === filters.unitId);
    if (filters.search) {
      const needle = filters.search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(needle) ||
          r.description?.toLowerCase().includes(needle)
      );
    }
    return result;
  }

  let query = supabase.from("requests").select("*").order("created_at", { ascending: false });

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.category) query = query.eq("category", filters.category);
  if (filters.unitId) query = query.eq("unit_id", filters.unitId);
  if (filters.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Request[];
}

export async function getRequestById(requestId: string): Promise<Request | null> {
  if (!isSupabaseConfigured) {
    return demoRequests.find((r) => r.id === requestId) ?? null;
  }

  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("id", requestId)
    .maybeSingle();

  if (error) throw error;
  return data as Request | null;
}

export async function createRequest(payload: CreateRequestPayload): Promise<Request> {
  if (!isSupabaseConfigured) {
    const demo: Request = {
      id: `REQ-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      unit_id: payload.unit_id ?? null,
      title: payload.title,
      description: payload.description ?? null,
      category: payload.category ?? "other",
      priority: payload.priority ?? "medium",
      status: "submitted",
      created_by: payload.created_by ?? null,
      assigned_to: null,
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    demoRequests.unshift(demo);
    return demo;
  }

  const insertPayload: Inserts<"requests"> = {
    unit_id: payload.unit_id ?? null,
    title: payload.title,
    description: payload.description ?? null,
    category: payload.category ?? "other",
    priority: payload.priority ?? "medium",
    status: "submitted",
    created_by: payload.created_by ?? null,
  };

  const { data, error } = await supabase
    .from("requests")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error) throw error;
  return data as Request;
}

export async function updateRequest(
  requestId: string,
  patch: Updates<"requests">
): Promise<Request> {
  if (!isSupabaseConfigured) {
    const index = demoRequests.findIndex((r) => r.id === requestId);
    if (index < 0) throw new Error("Request not found");
    const updated: Request = {
      ...demoRequests[index],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    demoRequests[index] = updated;
    return updated;
  }

  const { data, error } = await supabase
    .from("requests")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", requestId)
    .select("*")
    .single();

  if (error) throw error;
  return data as Request;
}

export async function listRequestComments(requestId: string): Promise<RequestComment[]> {
  if (!isSupabaseConfigured) {
    return demoComments.filter((c) => c.request_id === requestId);
  }

  const { data, error } = await supabase
    .from("request_comments")
    .select("*")
    .eq("request_id", requestId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as RequestComment[];
}

export async function addRequestComment(
  requestId: string,
  body: string
): Promise<RequestComment> {
  if (!isSupabaseConfigured) {
    const comment: RequestComment = {
      id: `demo-cmt-${crypto.randomUUID()}`,
      request_id: requestId,
      author_id: null,
      body,
      created_at: new Date().toISOString(),
    };
    demoComments.push(comment);
    return comment;
  }

  const { data: authData } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("request_comments")
    .insert({ request_id: requestId, body, author_id: authData.user?.id ?? null })
    .select("*")
    .single();

  if (error) throw error;
  return data as RequestComment;
}

export function subscribeToRequests(onChange: (request: Request) => void): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }

  return supabase
    .channel("requests-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "requests" },
      (payload) => onChange(payload.new as Request)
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
