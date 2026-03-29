import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  COL_ASSEMBLIES,
  COL_ASSEMBLY_ATTENDANCE
} from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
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

const demoAssemblies: Assembly[] = [
  {
    id: "ASM-2026-001",
    title: "Assemblée générale annuelle 2026",
    description: "Assemblée générale annuelle avec présentation des états financiers et élections.",
    type: "general",
    scheduled_date: "2026-03-15T19:00:00-05:00",
    location: "Centre communautaire Saint-Michel, 123 rue Principale, Montréal",
    virtual_link: "https://meet.syndicat.ca/agm-2026",
    quorum_required: 50,
    quorum_achieved: false,
    status: "scheduled",
    minutes_url: null,
    created_by: null,
    created_at: "2026-01-15T10:00:00-05:00",
    updated_at: "2026-01-15T10:00:00-05:00"
  },
  {
    id: "ASM-2026-002",
    title: "Vote de ratification - Convention Manufacture ABC",
    description: "Assemblée spéciale pour la ratification de la nouvelle convention collective.",
    type: "ratification",
    scheduled_date: "2026-02-28T18:00:00-05:00",
    location: "Salle des fêtes de l'usine ABC",
    virtual_link: null,
    quorum_required: 30,
    quorum_achieved: true,
    status: "completed",
    minutes_url: null,
    created_by: null,
    created_at: "2026-02-01T14:00:00-05:00",
    updated_at: "2026-03-01T09:00:00-05:00"
  }
];

const demoAttendance: AssemblyAttendance[] = [
  {
    id: "ATT-001",
    assembly_id: "ASM-2026-002",
    member_id: "MEM-001",
    attended: true,
    proxy_for: null,
    voted: true,
    created_at: "2026-02-28T18:15:00-05:00"
  }
];

export async function listAssemblies(filters: AssemblyFilters = {}): Promise<Assembly[]> {
  if (!isSupabaseConfigured) {
    let filteredAssemblies = [...demoAssemblies];
    if (filters.type) {
      filteredAssemblies = filteredAssemblies.filter((assembly) => assembly.type === filters.type);
    }
    if (filters.status) {
      filteredAssemblies = filteredAssemblies.filter((assembly) => assembly.status === filters.status);
    }
    if (filters.upcoming) {
      const now = new Date().toISOString();
      filteredAssemblies = filteredAssemblies.filter((assembly) => assembly.scheduled_date >= now);
    }
    return filteredAssemblies;
  }

  let query = supabase.from("assemblies").select(COL_ASSEMBLIES).order("scheduled_date", {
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
    return demoAssemblies.find((a) => a.id === assemblyId) ?? null;
  }

  const { data, error } = await supabase
    .from("assemblies")
    .select(COL_ASSEMBLIES)
    .eq("id", assemblyId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Assembly | null;
}

export async function createAssembly(payload: CreateAssemblyPayload): Promise<Assembly> {
  if (!isSupabaseConfigured) {
    const demoAssembly: Assembly = {
      id: `ASM-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      title: payload.title,
      description: payload.description ?? null,
      type: payload.type,
      scheduled_date: payload.scheduled_date,
      location: payload.location ?? null,
      virtual_link: payload.virtual_link ?? null,
      quorum_required: payload.quorum_required ?? 25,
      quorum_achieved: false,
      status: "scheduled",
      minutes_url: null,
      created_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoAssemblies.unshift(demoAssembly);
    return demoAssembly;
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
    .select(COL_ASSEMBLIES)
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
    const index = demoAssemblies.findIndex((a) => a.id === assemblyId);
    if (index < 0) {
      throw new Error("Assembly not found");
    }
    const updated: Assembly = {
      ...demoAssemblies[index],
      ...patch,
      updated_at: new Date().toISOString()
    };
    demoAssemblies[index] = updated;
    return updated;
  }

  const { data, error } = await supabase
    .from("assemblies")
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", assemblyId)
    .select(COL_ASSEMBLIES)
    .single();
  if (error) {
    throw error;
  }
  return data as Assembly;
}

export async function listAssemblyAttendance(assemblyId: string): Promise<AssemblyAttendance[]> {
  if (!isSupabaseConfigured) {
    return demoAttendance.filter((a) => a.assembly_id === assemblyId);
  }

  const { data, error } = await supabase
    .from("assembly_attendance")
    .select(COL_ASSEMBLY_ATTENDANCE)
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
    const record: AssemblyAttendance = {
      id: `ATT-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      assembly_id: assemblyId,
      member_id: memberId,
      attended,
      proxy_for: proxyFor ?? null,
      voted,
      created_at: new Date().toISOString()
    };
    demoAttendance.push(record);
    return record;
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
    .select(COL_ASSEMBLY_ATTENDANCE)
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
