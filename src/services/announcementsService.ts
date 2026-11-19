import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { Announcement } from "../types/supabase";

export async function listAnnouncements(
  buildingId?: string
): Promise<Announcement[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing announcements");
  }

  let query = supabase
    .from("announcements")
    .select("*")
    .eq("is_published", true)
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false });

  if (buildingId) {
    query = query.eq("building_id", buildingId);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as Announcement[];
}

export async function getAnnouncement(id: string): Promise<Announcement | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching an announcement");
  }

  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as Announcement | null;
}

/* ------------------------------------------------------------------ */
/*  Bilingual label helpers                                           */
/* ------------------------------------------------------------------ */

const announcementCategoryLabels: Record<string, { fr: string; en: string }> = {
  general: { fr: "Général", en: "General" },
  maintenance: { fr: "Entretien", en: "Maintenance" },
  financial: { fr: "Financier", en: "Financial" },
  emergency: { fr: "Urgence", en: "Emergency" },
  event: { fr: "Événement", en: "Event" }
};

export function getAnnouncementCategoryLabel(
  category: string,
  lang: "fr" | "en" = "fr"
): string {
  return announcementCategoryLabels[category]?.[lang] ?? category;
}

/* ------------------------------------------------------------------ */
/*  Real-time subscriptions                                           */
/* ------------------------------------------------------------------ */

export function subscribeToAnnouncements(
  onChange: (announcement: Announcement) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }

  return supabase
    .channel("announcements-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "announcements" },
      (payload) => {
        const next = payload.new as Announcement;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromAnnouncements(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
