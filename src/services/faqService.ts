/**
 * FAQ service - FAQs entered by manager, visible to co-owners
 */

import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

export interface FaqItem {
  id: string;
  building_id: string;
  question_fr: string;
  question_en: string;
  answer_fr: string;
  answer_en: string;
  category: string;
  order: number;
  created_at: string;
}

export async function listFaqs(buildingId: string): Promise<FaqItem[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing FAQs");
  }

  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("building_id", buildingId)
    .order("order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as FaqItem[];
}

export function subscribeToFaqs(onChange: () => void): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }
  return supabase
    .channel("faqs-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "faqs" },
      () => {
        onChange();
      }
    )
    .subscribe();
}

export function unsubscribeFromFaqs(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
