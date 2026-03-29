import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_ANNOUNCEMENTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Announcement } from "../types/supabase";

const demoAnnouncements: Announcement[] = [
  {
    id: "ann-001",
    building_id: "building-001",
    title: "Travaux d'entretien de la tuyauterie - 10 au 12 mars",
    content: [
      "Chers copropriétaires,",
      "",
      "Veuillez prendre note que des travaux d'entretien préventif de la",
      "tuyauterie principale auront lieu du 10 au 12 mars 2026.",
      "",
      "Durant cette période, l'eau chaude pourrait être interrompue",
      "entre 9h et 16h. Nous vous recommandons de prévoir en conséquence.",
      "",
      "L'entrepreneur Plomberie Lafleur inc. effectuera les travaux.",
      "En cas de problème, contactez le gestionnaire au 514-555-9999.",
      "",
      "Merci de votre compréhension.",
      "Le conseil d'administration"
    ].join("\n"),
    summary: "Interruption possible de l'eau chaude du 10 au 12 mars pour entretien de la tuyauterie.",
    category: "maintenance",
    priority: "high",
    is_pinned: true,
    is_published: true,
    published_at: "2026-02-25T09:00:00-05:00",
    expires_at: "2026-03-13T23:59:59-05:00",
    created_by: null,
    target_audience: "all",
    attachment_urls: null,
    created_at: "2026-02-24T14:00:00-05:00",
    updated_at: "2026-02-25T09:00:00-05:00"
  },
  {
    id: "ann-002",
    building_id: "building-001",
    title: "Augmentation des frais de condo - Exercice 2026",
    content: [
      "Chers copropriétaires,",
      "",
      "Suite à l'assemblée générale annuelle, veuillez noter que les frais",
      "de copropriété seront ajustés à compter du 1er avril 2026.",
      "",
      "L'augmentation de 3,5% reflète la hausse des coûts d'assurance,",
      "d'énergie et d'entretien général de l'immeuble.",
      "",
      "De plus, une cotisation spéciale de 150$ par mois sera prélevée",
      "de mars à août 2026 pour le remplacement de la toiture.",
      "",
      "Les nouveaux montants apparaîtront sur vos relevés mensuels.",
      "",
      "Le conseil d'administration"
    ].join("\n"),
    summary: "Augmentation de 3,5% des frais de condo et cotisation spéciale pour la toiture.",
    category: "financial",
    priority: "normal",
    is_pinned: false,
    is_published: true,
    published_at: "2026-02-15T10:00:00-05:00",
    expires_at: null,
    created_by: null,
    target_audience: "all",
    attachment_urls: null,
    created_at: "2026-02-14T16:00:00-05:00",
    updated_at: "2026-02-15T10:00:00-05:00"
  },
  {
    id: "ann-003",
    building_id: "building-001",
    title: "Horaires des fêtes - Bureau du gestionnaire",
    content: [
      "Chers copropriétaires,",
      "",
      "Le bureau du gestionnaire sera fermé durant la période des fêtes:",
      "",
      "- 24 décembre au 2 janvier inclusivement",
      "",
      "Pour les urgences durant cette période, veuillez contacter:",
      "- Urgence plomberie: 514-555-1111",
      "- Urgence électricité: 514-555-2222",
      "- Urgence générale (sécurité): 514-555-3333",
      "",
      "Le bureau reprendra ses activités normales le 3 janvier 2027.",
      "",
      "Joyeuses fêtes!",
      "Le conseil d'administration"
    ].join("\n"),
    summary: "Fermeture du bureau du gestionnaire du 24 décembre au 2 janvier.",
    category: "general",
    priority: "low",
    is_pinned: false,
    is_published: true,
    published_at: "2026-12-15T09:00:00-05:00",
    expires_at: "2027-01-03T23:59:59-05:00",
    created_by: null,
    target_audience: "all",
    attachment_urls: null,
    created_at: "2026-12-10T11:00:00-05:00",
    updated_at: "2026-12-15T09:00:00-05:00"
  }
];

export async function listAnnouncements(
  buildingId?: string
): Promise<Announcement[]> {
  if (!isSupabaseConfigured) {
    const now = new Date().toISOString();
    let filteredAnnouncements = demoAnnouncements.filter(
      (a) =>
        a.is_published &&
        (a.expires_at === null || a.expires_at > now)
    );
    if (buildingId) {
      filteredAnnouncements = filteredAnnouncements.filter((announcement) => announcement.building_id === buildingId);
    }
    return filteredAnnouncements;
  }

  let query = supabase
    .from("announcements")
    .select(COL_ANNOUNCEMENTS)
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
    return demoAnnouncements.find((a) => a.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("announcements")
    .select(COL_ANNOUNCEMENTS)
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
