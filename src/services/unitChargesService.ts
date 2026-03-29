/**
 * Unit Charges Service
 * Supplier invoices charged back to co-owners (e.g. plumber, repairs).
 * Manager creates in ManagerSyndicat; co-owner sees and pays in ServiceSyndicat.
 */

import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_UNIT_CHARGES } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { UnitCharge } from "../types/supabase";

export async function listUnitChargesByUnit(unitId: string): Promise<UnitCharge[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  const { data, error } = await supabase
    .from("unit_charges")
    .select(COL_UNIT_CHARGES)
    .eq("unit_id", unitId)
    .in("status", ["pending", "paid"])
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as UnitCharge[];
}

export async function listUnitChargesByUnits(unitIds: string[]): Promise<UnitCharge[]> {
  if (!unitIds.length || !isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("unit_charges")
    .select(COL_UNIT_CHARGES)
    .in("unit_id", unitIds)
    .in("status", ["pending", "paid"])
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as UnitCharge[];
}

export async function getUnitCharge(id: string): Promise<UnitCharge | null> {
  if (!isSupabaseConfigured) return null;

  const { data, error } = await supabase
    .from("unit_charges")
    .select(COL_UNIT_CHARGES)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as UnitCharge | null;
}

/* ------------------------------------------------------------------ */
/*  Real-time subscriptions                                           */
/* ------------------------------------------------------------------ */

export function subscribeToUnitCharges(
  onChange: (charge: UnitCharge) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }

  return supabase
    .channel("unit-charges-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "unit_charges" },
      (payload) => {
        const next = payload.new as UnitCharge;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromUnitCharges(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
