/**
 * Budget & financial details from CA board meeting minutes
 * Monthly updates for co-owners
 */

import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

export interface BudgetSummary {
  id: string;
  building_id: string;
  fiscal_year: number;
  total_budgeted: number;
  total_actual: number;
  last_updated: string;
  source_meeting_id: string | null;
}

export interface BudgetUpdate {
  id: string;
  building_id: string;
  month: number;
  year: number;
  summary_fr: string;
  summary_en: string;
  highlights_fr: string[];
  highlights_en: string[];
  meeting_date: string;
  created_at: string;
}

export async function getBudgetSummary(buildingId: string): Promise<BudgetSummary | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a budget summary");
  }

  const { data, error } = await supabase
    .from("budget_summaries")
    .select("*")
    .eq("building_id", buildingId)
    .order("fiscal_year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as BudgetSummary | null;
}

export async function listBudgetUpdates(buildingId: string): Promise<BudgetUpdate[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing budget updates");
  }

  const { data, error } = await supabase
    .from("budget_updates")
    .select("*")
    .eq("building_id", buildingId)
    .order("year", { ascending: false })
    .order("month", { ascending: false })
    .limit(12);

  if (error) throw error;
  return (data ?? []) as BudgetUpdate[];
}

/* ------------------------------------------------------------------ */
/*  Real-time subscriptions                                           */
/* ------------------------------------------------------------------ */

export function subscribeToBudget(
  onChange: () => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }

  return supabase
    .channel("budget-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "budget_updates" },
      () => onChange()
    )
    .subscribe();
}

export function unsubscribeFromBudget(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
