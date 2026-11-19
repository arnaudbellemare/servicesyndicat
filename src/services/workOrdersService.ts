import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { WorkOrder } from "../types/supabase";

export async function getWorkOrder(id: string): Promise<WorkOrder | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a work order");
  }

  const { data, error } = await supabase
    .from("work_orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as WorkOrder | null;
}

export async function listWorkOrdersByUnit(unitId: string): Promise<WorkOrder[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing work orders by unit");
  }

  const { data, error } = await supabase
    .from("work_orders")
    .select("*")
    .eq("unit_id", unitId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as WorkOrder[];
}

/**
 * List work orders for multiple unit IDs (for co-owners with multiple units).
 */
export async function listWorkOrdersByUnits(unitIds: string[]): Promise<WorkOrder[]> {
  if (!unitIds.length) return [];
  if (!isSupabaseConfigured) {
    requireLiveData("Listing work orders by units");
  }

  const { data, error } = await supabase
    .from("work_orders")
    .select("*")
    .in("unit_id", unitIds)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as WorkOrder[];
}

/* ------------------------------------------------------------------ */
/*  Real-time subscriptions                                           */
/* ------------------------------------------------------------------ */

export function subscribeToWorkOrders(
  onChange: (workOrder: WorkOrder) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    return { unsubscribe: () => Promise.resolve("ok") } as unknown as RealtimeChannel;
  }

  return supabase
    .channel("work-orders-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "work_orders" },
      (payload) => {
        const next = payload.new as WorkOrder;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromWorkOrders(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
