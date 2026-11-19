import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { Document } from "../types/supabase";

type DocumentCategory = Document["category"];

export async function getDocument(id: string): Promise<Document | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a document");
  }

  const { data, error } = await supabase
    .from("documents")
    .select("*")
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
    requireLiveData("Listing documents by category");
  }

  const { data, error } = await supabase
    .from("documents")
    .select("*")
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
