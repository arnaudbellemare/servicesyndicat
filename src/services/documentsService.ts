import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_DOCUMENTS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { Document } from "../types/supabase";

type DocumentCategory = Document["category"];

const demoDocuments: Document[] = [
  {
    id: "doc-001",
    building_id: "building-001",
    category: "minutes",
    title: "Procès-verbal AGA 2025",
    description: "Procès-verbal de l'assemblée générale annuelle 2025.",
    file_url: "/documents/aga-2025-minutes.pdf",
    file_type: "application/pdf",
    file_size: 125000,
    uploaded_by: "manager-001",
    is_board_only: false,
    created_at: "2026-01-15T10:00:00-05:00"
  },
  {
    id: "doc-reg-001",
    building_id: "building-001",
    category: "regulations",
    title: "Règlement de l'immeuble",
    description: "Règlement intérieur et règles de vie en copropriété.",
    file_url: "/documents/reglement-immeuble.pdf",
    file_type: "application/pdf",
    file_size: 98000,
    uploaded_by: "manager-001",
    is_board_only: false,
    created_at: "2025-01-10T10:00:00-05:00"
  },
  {
    id: "doc-reg-002",
    building_id: "building-001",
    category: "regulations",
    title: "Règles de tranquillité",
    description: "Règles concernant le bruit et les heures de quiétude.",
    file_url: "/documents/regles-tranquillite.pdf",
    file_type: "application/pdf",
    file_size: 42000,
    uploaded_by: "manager-001",
    is_board_only: false,
    created_at: "2025-01-10T10:00:00-05:00"
  }
];

export async function getDocument(id: string): Promise<Document | null> {
  if (!isSupabaseConfigured) {
    return demoDocuments.find((d) => d.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("documents")
    .select(COL_DOCUMENTS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as Document | null;
}

export async function listDocumentsByCategory(
  buildingId: string,
  category: DocumentCategory
): Promise<Document[]> {
  if (!isSupabaseConfigured) {
    return demoDocuments.filter(
      (d) => d.building_id === buildingId && d.category === category
    );
  }

  const { data, error } = await supabase
    .from("documents")
    .select(COL_DOCUMENTS)
    .eq("building_id", buildingId)
    .eq("category", category)
    .eq("is_board_only", false)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Document[];
}

/* ------------------------------------------------------------------ */
/*  Real-time subscriptions                                           */
/* ------------------------------------------------------------------ */

export function subscribeToDocuments(
  onChange: (doc: Document) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }

  return supabase
    .channel("documents-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "documents" },
      (payload) => {
        const next = payload.new as Document;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromDocuments(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
