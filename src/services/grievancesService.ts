import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type {
  Grievance,
  GrievanceCategory,
  GrievanceComment,
  GrievanceStatus,
  Inserts,
  Updates
} from "../types/supabase";

export interface CreateGrievancePayload
  extends Pick<
    Inserts<"grievances">,
    | "title"
    | "member_name"
    | "member_email"
    | "member_phone"
    | "description"
    | "priority"
    | "category"
    | "employer_name"
    | "workplace_location"
  > {
  assigned_to?: string | null;
}

export interface GrievanceFilters {
  status?: GrievanceStatus;
  category?: GrievanceCategory;
  assignedTo?: string;
  search?: string;
}

export async function listGrievances(filters: GrievanceFilters = {}): Promise<Grievance[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing grievances");
  }

  let query = supabase.from("grievances").select("*").order("created_at", {
    ascending: false
  });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.category) {
    query = query.eq("category", filters.category);
  }
  if (filters.assignedTo) {
    query = query.eq("assigned_to", filters.assignedTo);
  }
  if (filters.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,member_name.ilike.%${filters.search}%,employer_name.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Grievance[];
}

export async function getGrievanceById(grievanceId: string): Promise<Grievance | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a grievance");
  }

  const { data, error } = await supabase
    .from("grievances")
    .select("*")
    .eq("id", grievanceId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Grievance | null;
}

export async function createGrievance(payload: CreateGrievancePayload): Promise<Grievance> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating a grievance");
  }

  const insertPayload = {
    title: payload.title,
    member_name: payload.member_name,
    member_email: payload.member_email ?? null,
    member_phone: payload.member_phone ?? null,
    description: payload.description ?? null,
    priority: payload.priority ?? "medium",
    category: payload.category ?? "other",
    employer_name: payload.employer_name ?? null,
    workplace_location: payload.workplace_location ?? null,
    resolution_date: null,
    status: "submitted",
    assigned_to: payload.assigned_to ?? null
  };

  const { data, error } = await supabase
    .from("grievances")
    .insert(insertPayload as never)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Grievance;
}

export async function updateGrievance(
  grievanceId: string,
  patch: Updates<"grievances">
): Promise<Grievance> {
  if (!isSupabaseConfigured) {
    requireLiveData("Updating a grievance");
  }

  const { data, error } = await supabase
    .from("grievances")
    .update({ ...patch, updated_at: new Date().toISOString() } as never)
    .eq("id", grievanceId)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Grievance;
}

export async function listGrievanceComments(grievanceId: string): Promise<GrievanceComment[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing grievance comments");
  }

  const { data, error } = await supabase
    .from("grievance_comments")
    .select("*")
    .eq("grievance_id", grievanceId)
    .order("created_at", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as GrievanceComment[];
}

export async function addGrievanceComment(
  grievanceId: string,
  body: string
): Promise<GrievanceComment> {
  if (!isSupabaseConfigured) {
    requireLiveData("Adding a grievance comment");
  }

  const { data: authData } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("grievance_comments")
    .insert({
      grievance_id: grievanceId,
      body,
      author_id: authData.user?.id ?? null
    } as never)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as GrievanceComment;
}

export function subscribeToGrievances(
  onChange: (grievance: Grievance) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("grievances-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "grievances" },
      (payload) => {
        const next = payload.new as Grievance;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromGrievances(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
