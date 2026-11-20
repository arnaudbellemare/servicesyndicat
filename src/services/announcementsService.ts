import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Announcement, AnnouncementCategory } from "../types/supabase";

// ─── Demo data ────────────────────────────────────────────────────────────────

const demoAnnouncements: Announcement[] = [
  {
    id: "ann-2026-001",
    building_id: "bld-demo-01",
    title: "Travaux de toiture – 3 au 7 mars",
    content:
      "Des travaux de réfection de la toiture auront lieu du 3 au 7 mars 2026. " +
      "Veuillez prévoir du bruit en journée (8h à 17h). L'accès aux terrasses sera temporairement fermé.",
    category: "maintenance",
    published_at: "2026-02-20T08:00:00-05:00",
    expires_at: "2026-03-10T00:00:00-05:00",
    created_by: null,
    created_at: "2026-02-20T08:00:00Z",
    updated_at: "2026-02-20T08:00:00Z",
  },
  {
    id: "ann-2026-002",
    building_id: "bld-demo-01",
    title: "Assemblée générale annuelle – 15 mars",
    content:
      "Rappel : l'AGA aura lieu le 15 mars à 14h en salle communautaire. " +
      "Les états financiers 2025 seront présentés. Votre participation est importante.",
    category: "event",
    published_at: "2026-02-15T09:00:00-05:00",
    expires_at: "2026-03-16T00:00:00-05:00",
    created_by: null,
    created_at: "2026-02-15T09:00:00Z",
    updated_at: "2026-02-15T09:00:00Z",
  },
  {
    id: "ann-2025-012",
    building_id: "bld-demo-01",
    title: "Augmentation des charges de copropriété 2026",
    content:
      "Suite à l'approbation du budget 2026, les charges mensuelles passent de 470 $ à 485 $ " +
      "à compter du 1er janvier 2026. Cette hausse couvre les coûts accrus d'entretien et la constitution " +
      "du fonds de prévoyance.",
    category: "financial",
    published_at: "2025-12-10T10:00:00-05:00",
    expires_at: null,
    created_by: null,
    created_at: "2025-12-10T10:00:00Z",
    updated_at: "2025-12-10T10:00:00Z",
  },
];

// ─── Service functions ────────────────────────────────────────────────────────

export interface AnnouncementFilters {
  category?: AnnouncementCategory;
  buildingId?: string;
  activeOnly?: boolean;
}

export async function listAnnouncements(
  filters: AnnouncementFilters = {}
): Promise<Announcement[]> {
  if (!isSupabaseConfigured) {
    let result = [...demoAnnouncements];
    if (filters.category) result = result.filter((a) => a.category === filters.category);
    if (filters.buildingId) result = result.filter((a) => a.building_id === filters.buildingId);
    if (filters.activeOnly) {
      const now = new Date().toISOString();
      result = result.filter(
        (a) =>
          a.published_at !== null &&
          a.published_at <= now &&
          (a.expires_at === null || a.expires_at > now)
      );
    }
    return result.sort(
      (a, b) =>
        new Date(b.published_at ?? b.created_at).getTime() -
        new Date(a.published_at ?? a.created_at).getTime()
    );
  }

  let query = supabase
    .from("announcements")
    .select("*")
    .order("published_at", { ascending: false });

  if (filters.category) query = query.eq("category", filters.category);
  if (filters.buildingId) query = query.eq("building_id", filters.buildingId);
  if (filters.activeOnly) {
    const now = new Date().toISOString();
    query = query.lte("published_at", now).or(`expires_at.is.null,expires_at.gt.${now}`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Announcement[];
}

export async function getAnnouncementById(announcementId: string): Promise<Announcement | null> {
  if (!isSupabaseConfigured) {
    return demoAnnouncements.find((a) => a.id === announcementId) ?? null;
  }

  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("id", announcementId)
    .maybeSingle();

  if (error) throw error;
  return data as Announcement | null;
}
