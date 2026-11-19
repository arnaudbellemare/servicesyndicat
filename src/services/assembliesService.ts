import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type {
  Assembly,
  AssemblyAttendance,
  AssemblyStatus,
  AssemblyType,
  Inserts
} from "../types/supabase";

export interface CreateAssemblyPayload
  extends Pick<
    Inserts<"assemblies">,
    "title" | "description" | "type" | "scheduled_date" | "location" | "virtual_link"
  > {
  quorum_required?: number;
}

export interface AssemblyFilters {
  type?: AssemblyType;
  status?: AssemblyStatus;
  upcoming?: boolean;
}

export async function listAssemblies(filters: AssemblyFilters = {}): Promise<Assembly[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing assemblies");
  }

  let query = supabase.from("assemblies").select("*").order("scheduled_date", {
    ascending: true
  });

  if (filters.type) {
    query = query.eq("type", filters.type);
  }
  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.upcoming) {
    query = query.gte("scheduled_date", new Date().toISOString());
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Assembly[];
}

export async function getAssemblyById(assemblyId: string): Promise<Assembly | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching an assembly");
  }

  const { data, error } = await supabase
    .from("assemblies")
    .select("*")
    .eq("id", assemblyId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Assembly | null;
}

export async function createAssembly(payload: CreateAssemblyPayload): Promise<Assembly> {
  if (!isSupabaseConfigured) {
    requireLiveData("Creating an assembly");
  }

  const { data, error } = await supabase
    .from("assemblies")
    .insert({
      title: payload.title,
      description: payload.description ?? null,
      type: payload.type,
      scheduled_date: payload.scheduled_date,
      location: payload.location ?? null,
      virtual_link: payload.virtual_link ?? null,
      quorum_required: payload.quorum_required ?? 25,
      quorum_achieved: false,
      status: "scheduled"
    } as never)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Assembly;
}

export async function updateAssembly(
  assemblyId: string,
  patch: Partial<Assembly>
): Promise<Assembly> {
  if (!isSupabaseConfigured) {
    requireLiveData("Updating an assembly");
  }

  const { data, error } = await supabase
    .from("assemblies")
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", assemblyId)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as Assembly;
}

export async function listAssemblyAttendance(assemblyId: string): Promise<AssemblyAttendance[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing assembly attendance");
  }

  const { data, error } = await supabase
    .from("assembly_attendance")
    .select("*")
    .eq("assembly_id", assemblyId)
    .order("created_at", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as AssemblyAttendance[];
}

export async function registerAttendance(
  assemblyId: string,
  memberId: string,
  attended: boolean,
  voted: boolean,
  proxyFor?: string | null
): Promise<AssemblyAttendance> {
  if (!isSupabaseConfigured) {
    requireLiveData("Registering assembly attendance");
  }

  const { data, error } = await supabase
    .from("assembly_attendance")
    .insert({
      assembly_id: assemblyId,
      member_id: memberId,
      attended,
      proxy_for: proxyFor ?? null,
      voted
    } as never)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as AssemblyAttendance;
}

export function subscribeToAssemblies(onChange: () => void): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("assemblies-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "assemblies" },
      () => {
        onChange();
      }
    )
    .subscribe();
}

export function unsubscribeFromAssemblies(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
