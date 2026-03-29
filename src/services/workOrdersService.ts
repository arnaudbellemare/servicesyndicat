import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_WORK_ORDERS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { WorkOrder } from "../types/supabase";

const demoWorkOrders: WorkOrder[] = [
  {
    id: "wo-001",
    building_id: "building-001",
    unit_id: "unit-001",
    related_request_id: "REQ-2026-001",
    type: "repair",
    category: "plumbing",
    priority: "high",
    status: "in_progress",
    title: "Réparation fuite - Unité 302",
    description: "Réparation de la fuite sous le lavabo.",
    estimated_cost: 350,
    actual_cost: null,
    vendor_id: null,
    scheduled_date: "2026-03-05",
    completed_date: null,
    warranty_expiry: null,
    created_by: "manager-001",
    created_at: "2026-02-26T10:00:00-05:00",
    updated_at: "2026-02-26T10:00:00-05:00"
  }
];

export async function getWorkOrder(id: string): Promise<WorkOrder | null> {
  if (!isSupabaseConfigured) {
    return demoWorkOrders.find((w) => w.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("work_orders")
    .select(COL_WORK_ORDERS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as WorkOrder | null;
}

export async function listWorkOrdersByUnit(unitId: string): Promise<WorkOrder[]> {
  if (!isSupabaseConfigured) {
    return demoWorkOrders.filter((w) => w.unit_id === unitId);
  }

  const { data, error } = await supabase
    .from("work_orders")
    .select(COL_WORK_ORDERS)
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
    return demoWorkOrders.filter((w) => w.unit_id && unitIds.includes(w.unit_id));
  }

  const { data, error } = await supabase
    .from("work_orders")
    .select(COL_WORK_ORDERS)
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
