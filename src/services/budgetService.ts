/**
 * Budget & financial details from CA board meeting minutes
 * Monthly updates for co-owners
 */

import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  COL_BUDGET_SUMMARIES,
  COL_BUDGET_UPDATES
} from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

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

const demoBudgetSummary: BudgetSummary = {
  id: "budget-001",
  building_id: "building-001",
  fiscal_year: 2026,
  total_budgeted: 245000,
  total_actual: 48250,
  last_updated: "2026-02-28",
  source_meeting_id: "meeting-feb-2026"
};

const demoUpdates: BudgetUpdate[] = [
  {
    id: "update-001",
    building_id: "building-001",
    month: 2,
    year: 2026,
    summary_fr:
      "Résumé financier du CA – Février 2026. Encaissements conformes, travaux de toiture en cours.",
    summary_en:
      "Board financial summary – February 2026. Collections on track, roofing work in progress.",
    highlights_fr: [
      "Cotisations : 98 % encaissées",
      "Fonds de prévoyance : versement mensuel effectué",
      "Projet toiture : 40 % complété"
    ],
    highlights_en: [
      "Fees: 98% collected",
      "Reserve fund: monthly contribution made",
      "Roofing project: 40% complete"
    ],
    meeting_date: "2026-02-15",
    created_at: "2026-02-16T10:00:00-05:00"
  }
];

export async function getBudgetSummary(buildingId: string): Promise<BudgetSummary | null> {
  if (!isSupabaseConfigured) {
    return demoBudgetSummary.building_id === buildingId ? demoBudgetSummary : null;
  }

  const { data, error } = await supabase
    .from("budget_summaries")
    .select(COL_BUDGET_SUMMARIES)
    .eq("building_id", buildingId)
    .order("fiscal_year", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as BudgetSummary | null;
}

export async function listBudgetUpdates(buildingId: string): Promise<BudgetUpdate[]> {
  if (!isSupabaseConfigured) {
    return demoUpdates.filter((u) => u.building_id === buildingId);
  }

  const { data, error } = await supabase
    .from("budget_updates")
    .select(COL_BUDGET_UPDATES)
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
