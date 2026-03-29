import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  COL_MEETINGS,
  COL_MEETING_ATTENDEES
} from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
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

const demoMeetings: Meeting[] = [
  {
    id: "meeting-001",
    building_id: "building-001",
    title: "Assemblée générale annuelle 2026",
    meeting_type: "annual_general",
    description: [
      "Assemblée générale annuelle des copropriétaires de la Résidence du Parc.",
      "Ordre du jour: Bilan financier 2025, budget 2026, travaux majeurs,",
      "élection des administrateurs."
    ].join("\n"),
    scheduled_date: "2026-04-15",
    start_time: "19:00",
    end_time: "21:30",
    location: "Salle communautaire, rez-de-chaussée",
    is_virtual: true,
    meeting_link: "https://zoom.us/j/123456789",
    status: "scheduled",
    agenda: [
      "1. Ouverture de l'assemblée et constatation du quorum",
      "2. Adoption de l'ordre du jour",
      "3. Lecture et adoption du procès-verbal de l'AGA 2025",
      "4. Rapport du conseil d'administration",
      "5. Rapport financier de l'exercice 2025",
      "6. Adoption du budget 2026",
      "7. Cotisation spéciale - Remplacement de la toiture",
      "8. Élection des administrateurs",
      "9. Questions diverses",
      "10. Levée de l'assemblée"
    ].join("\n"),
    minutes: null,
    minutes_approved: false,
    created_by: null,
    created_at: "2026-02-01T10:00:00-05:00",
    updated_at: "2026-02-20T14:00:00-05:00"
  },
  {
    id: "meeting-002",
    building_id: "building-001",
    title: "Réunion du conseil d'administration - Février 2026",
    meeting_type: "board",
    description: "Réunion mensuelle du conseil d'administration.",
    scheduled_date: "2026-02-18",
    start_time: "18:30",
    end_time: "20:00",
    location: "Bureau du gestionnaire, local B-01",
    is_virtual: false,
    meeting_link: null,
    status: "completed",
    agenda: [
      "1. Adoption de l'ordre du jour",
      "2. Suivi des travaux de plomberie",
      "3. État des comptes à recevoir",
      "4. Préparation de l'AGA 2026",
      "5. Prochaine réunion"
    ].join("\n"),
    minutes: [
      "Procès-verbal de la réunion du CA du 18 février 2026.",
      "Présents: M. Dupont (président), Mme Tremblay (secrétaire), M. Roy (trésorier).",
      "",
      "1. L'ordre du jour est adopté à l'unanimité.",
      "2. Les travaux de plomberie au 3e étage sont terminés.",
      "3. Deux unités ont des frais en retard, des avis seront envoyés.",
      "4. L'AGA est prévue pour le 15 avril 2026.",
      "5. La prochaine réunion est fixée au 18 mars 2026."
    ].join("\n"),
    minutes_approved: true,
    created_by: null,
    created_at: "2026-02-05T09:00:00-05:00",
    updated_at: "2026-02-22T16:00:00-05:00"
  }
];

const demoAttendees: MeetingAttendee[] = [
  {
    id: "att-001",
    meeting_id: "meeting-002",
    user_id: null,
    attendee_name: "Marc Dupont",
    attendee_email: "marc.dupont@email.com",
    attendee_type: "board_member",
    attendance_status: "confirmed",
    is_present: true,
    proxy_for: null,
    created_at: "2026-02-10T10:00:00-05:00"
  },
  {
    id: "att-002",
    meeting_id: "meeting-002",
    user_id: null,
    attendee_name: "Sophie Tremblay",
    attendee_email: "sophie.tremblay@email.com",
    attendee_type: "board_member",
    attendance_status: "confirmed",
    is_present: true,
    proxy_for: null,
    created_at: "2026-02-10T10:30:00-05:00"
  },
  {
    id: "att-003",
    meeting_id: "meeting-002",
    user_id: null,
    attendee_name: "Pierre Roy",
    attendee_email: "pierre.roy@email.com",
    attendee_type: "board_member",
    attendance_status: "confirmed",
    is_present: true,
    proxy_for: null,
    created_at: "2026-02-11T08:00:00-05:00"
  }
];

export async function listMeetings(
  buildingId?: string,
  filters: MeetingFilters = {}
): Promise<Meeting[]> {
  if (!isSupabaseConfigured) {
    let filteredMeetings = [...demoMeetings];
    if (buildingId) {
      filteredMeetings = filteredMeetings.filter((meeting) => meeting.building_id === buildingId);
    }
    if (filters.status) {
      filteredMeetings = filteredMeetings.filter((meeting) => meeting.status === filters.status);
    }
    if (filters.meetingType) {
      filteredMeetings = filteredMeetings.filter((meeting) => meeting.meeting_type === filters.meetingType);
    }
    if (filters.upcoming) {
      const today = new Date().toISOString().slice(0, 10);
      filteredMeetings = filteredMeetings.filter((meeting) => meeting.scheduled_date >= today);
    }
    return filteredMeetings;
  }

  let query = supabase.from("meetings").select(COL_MEETINGS).order("scheduled_date", {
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
    return demoMeetings.find((m) => m.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("meetings")
    .select(COL_MEETINGS)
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
    return demoAttendees.filter((a) => a.meeting_id === meetingId);
  }

  const { data, error } = await supabase
    .from("meeting_attendees")
    .select(COL_MEETING_ATTENDEES)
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
    const attendee: MeetingAttendee = {
      id: `att-demo-${crypto.randomUUID().slice(0, 8)}`,
      meeting_id: meetingId,
      user_id: null,
      attendee_name: payload.attendee_name,
      attendee_email: payload.attendee_email ?? null,
      attendee_type: payload.attendee_type ?? "co_owner",
      attendance_status: payload.attendance_status ?? "confirmed",
      is_present: false,
      proxy_for: payload.proxy_for ?? null,
      created_at: new Date().toISOString()
    };
    demoAttendees.push(attendee);
    return attendee;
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
    .select(COL_MEETING_ATTENDEES)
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
