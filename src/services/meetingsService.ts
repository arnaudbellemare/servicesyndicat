import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Meeting, MeetingStatus, MeetingType } from "../types/supabase";

// ─── Demo data ────────────────────────────────────────────────────────────────

const demoMeetings: Meeting[] = [
  {
    id: "mtg-2026-agm",
    building_id: "bld-demo-01",
    title: "Assemblée générale annuelle 2026",
    description:
      "Présentation du budget annuel, élection du conseil d'administration et questions diverses.",
    type: "annual_general",
    scheduled_date: "2026-03-15T14:00:00-05:00",
    location: "Salle communautaire, 1234 rue Saint-Denis",
    virtual_link: "https://meet.example.com/agm2026",
    status: "scheduled",
    minutes_url: null,
    created_by: null,
    created_at: "2026-01-20T00:00:00Z",
    updated_at: "2026-01-20T00:00:00Z",
  },
  {
    id: "mtg-2026-spec",
    building_id: "bld-demo-01",
    title: "Assemblée spéciale – Approbation travaux toiture",
    description: "Vote pour l'approbation du contrat de réfection de la toiture estimé à 180 000 $.",
    type: "special",
    scheduled_date: "2026-02-10T19:00:00-05:00",
    location: "Salle communautaire, 1234 rue Saint-Denis",
    virtual_link: null,
    status: "completed",
    minutes_url: "https://storage.example.com/minutes/2026-02-10.pdf",
    created_by: null,
    created_at: "2026-01-25T00:00:00Z",
    updated_at: "2026-02-10T21:00:00Z",
  },
  {
    id: "mtg-2025-agm",
    building_id: "bld-demo-01",
    title: "Assemblée générale annuelle 2025",
    description: "Revue de l'exercice 2024, approbation des états financiers.",
    type: "annual_general",
    scheduled_date: "2025-03-20T14:00:00-05:00",
    location: "Salle communautaire, 1234 rue Saint-Denis",
    virtual_link: null,
    status: "completed",
    minutes_url: "https://storage.example.com/minutes/2025-03-20.pdf",
    created_by: null,
    created_at: "2025-01-15T00:00:00Z",
    updated_at: "2025-03-20T16:00:00Z",
  },
];

// ─── Service functions ────────────────────────────────────────────────────────

export interface MeetingFilters {
  status?: MeetingStatus;
  type?: MeetingType;
  buildingId?: string;
  upcoming?: boolean;
}

export async function listMeetings(filters: MeetingFilters = {}): Promise<Meeting[]> {
  if (!isSupabaseConfigured) {
    let result = [...demoMeetings];
    if (filters.status) result = result.filter((m) => m.status === filters.status);
    if (filters.type) result = result.filter((m) => m.type === filters.type);
    if (filters.buildingId) result = result.filter((m) => m.building_id === filters.buildingId);
    if (filters.upcoming) {
      const now = new Date().toISOString();
      result = result.filter((m) => m.scheduled_date > now && m.status === "scheduled");
    }
    return result.sort(
      (a, b) => new Date(b.scheduled_date).getTime() - new Date(a.scheduled_date).getTime()
    );
  }

  let query = supabase
    .from("meetings")
    .select("*")
    .order("scheduled_date", { ascending: false });

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.type) query = query.eq("type", filters.type);
  if (filters.buildingId) query = query.eq("building_id", filters.buildingId);
  if (filters.upcoming) {
    query = query.gte("scheduled_date", new Date().toISOString()).eq("status", "scheduled");
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Meeting[];
}

export async function getMeetingById(meetingId: string): Promise<Meeting | null> {
  if (!isSupabaseConfigured) {
    return demoMeetings.find((m) => m.id === meetingId) ?? null;
  }

  const { data, error } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", meetingId)
    .maybeSingle();

  if (error) throw error;
  return data as Meeting | null;
}
