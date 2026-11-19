import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type {
  Meeting,
  MeetingAttendee,
  Inserts
} from "../types/supabase";

export interface MeetingFilters {
  status?: string;
  meetingType?: string;
  upcoming?: boolean;
}

export interface RegisterAttendancePayload
  extends Pick<
    Inserts<"meeting_attendees">,
    "attendee_name" | "attendee_email" | "attendee_type" | "attendance_status"
  > {
  proxy_for?: string | null;
}

export async function listMeetings(
  buildingId?: string,
  filters: MeetingFilters = {}
): Promise<Meeting[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing meetings");
  }

  let query = supabase.from("meetings").select("*").order("scheduled_date", {
    ascending: false
  });

  if (buildingId) {
    query = query.eq("building_id", buildingId);
  }
  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.meetingType) {
    query = query.eq("meeting_type", filters.meetingType);
  }
  if (filters.upcoming) {
    const today = new Date().toISOString().slice(0, 10);
    query = query.gte("scheduled_date", today);
    query = query.order("scheduled_date", { ascending: true });
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Meeting[];
}

export async function getMeeting(id: string): Promise<Meeting | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a meeting");
  }

  const { data, error } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Meeting | null;
}

export async function listMeetingAttendees(
  meetingId: string
): Promise<MeetingAttendee[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing meeting attendees");
  }

  const { data, error } = await supabase
    .from("meeting_attendees")
    .select("*")
    .eq("meeting_id", meetingId)
    .order("attendee_name", { ascending: true });
  if (error) {
    throw error;
  }
  return (data ?? []) as MeetingAttendee[];
}

export async function registerAttendance(
  meetingId: string,
  payload: RegisterAttendancePayload
): Promise<MeetingAttendee> {
  if (!isSupabaseConfigured) {
    requireLiveData("Registering meeting attendance");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("meeting_attendees")
    .insert({
      meeting_id: meetingId,
      attendee_name: payload.attendee_name,
      attendee_email: payload.attendee_email ?? null,
      attendee_type: payload.attendee_type ?? "co_owner",
      attendance_status: payload.attendance_status ?? "confirmed",
      is_present: false,
      proxy_for: payload.proxy_for ?? null
    })
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as MeetingAttendee;
}

export function subscribeToMeetings(
  onChange: (meeting: Meeting) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("meetings-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "meetings" },
      (payload) => {
        const next = payload.new as Meeting;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromMeetings(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}

/* ------------------------------------------------------------------ */
/*  Bilingual label helpers                                           */
/* ------------------------------------------------------------------ */

const meetingTypeLabels: Record<string, { fr: string; en: string }> = {
  annual_general: { fr: "Assemblée générale annuelle", en: "Annual General Meeting" },
  board: { fr: "Réunion du conseil", en: "Board Meeting" },
  special: { fr: "Assemblée spéciale", en: "Special Meeting" },
  committee: { fr: "Réunion de comité", en: "Committee Meeting" }
};

export function getMeetingTypeLabel(type: string, lang: "fr" | "en" = "fr"): string {
  return meetingTypeLabels[type]?.[lang] ?? type;
}

const meetingStatusLabels: Record<string, { fr: string; en: string }> = {
  scheduled: { fr: "Planifiée", en: "Scheduled" },
  in_progress: { fr: "En cours", en: "In Progress" },
  completed: { fr: "Terminée", en: "Completed" },
  cancelled: { fr: "Annulée", en: "Cancelled" }
};

export function getMeetingStatusLabel(status: string, lang: "fr" | "en" = "fr"): string {
  return meetingStatusLabels[status]?.[lang] ?? status;
}
