import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { CondoFee, FeeStatus, Updates } from "../types/supabase";

// ─── Demo data ────────────────────────────────────────────────────────────────

const demoFees: CondoFee[] = [
  {
    id: "fee-2026-02",
    unit_id: "unit-demo-01",
    period_month: 2,
    period_year: 2026,
    amount_due: 485.00,
    amount_paid: 0,
    payment_date: null,
    payment_method: null,
    status: "pending",
    created_at: "2026-02-01T00:00:00Z",
    updated_at: "2026-02-01T00:00:00Z",
  },
  {
    id: "fee-2026-01",
    unit_id: "unit-demo-01",
    period_month: 1,
    period_year: 2026,
    amount_due: 485.00,
    amount_paid: 485.00,
    payment_date: "2026-01-03T00:00:00Z",
    payment_method: "bank_transfer",
    status: "paid",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-03T00:00:00Z",
  },
  {
    id: "fee-2025-12",
    unit_id: "unit-demo-01",
    period_month: 12,
    period_year: 2025,
    amount_due: 470.00,
    amount_paid: 470.00,
    payment_date: "2025-12-02T00:00:00Z",
    payment_method: "bank_transfer",
    status: "paid",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2025-12-02T00:00:00Z",
  },
];

// ─── Service functions ────────────────────────────────────────────────────────

export interface FeeFilters {
  status?: FeeStatus;
  unitId?: string;
  year?: number;
}

export async function listCondoFees(filters: FeeFilters = {}): Promise<CondoFee[]> {
  if (!isSupabaseConfigured) {
    let result = [...demoFees];
    if (filters.status) result = result.filter((f) => f.status === filters.status);
    if (filters.unitId) result = result.filter((f) => f.unit_id === filters.unitId);
    if (filters.year) result = result.filter((f) => f.period_year === filters.year);
    return result;
  }

  let query = supabase
    .from("condo_fees")
    .select("*")
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.unitId) query = query.eq("unit_id", filters.unitId);
  if (filters.year) query = query.eq("period_year", filters.year);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as CondoFee[];
}

export async function getFeeById(feeId: string): Promise<CondoFee | null> {
  if (!isSupabaseConfigured) {
    return demoFees.find((f) => f.id === feeId) ?? null;
  }

  const { data, error } = await supabase
    .from("condo_fees")
    .select("*")
    .eq("id", feeId)
    .maybeSingle();

  if (error) throw error;
  return data as CondoFee | null;
}

export async function updateCondoFee(feeId: string, patch: Updates<"condo_fees">): Promise<CondoFee> {
  if (!isSupabaseConfigured) {
    const index = demoFees.findIndex((f) => f.id === feeId);
    if (index < 0) throw new Error("Fee not found");
    const updated: CondoFee = {
      ...demoFees[index],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    demoFees[index] = updated;
    return updated;
  }

  const { data, error } = await supabase
    .from("condo_fees")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", feeId)
    .select("*")
    .single();

  if (error) throw error;
  return data as CondoFee;
}

export function getFeeSummary(fees: CondoFee[]): {
  totalDue: number;
  totalPaid: number;
  balance: number;
  overdueCount: number;
} {
  const totalDue = fees.reduce((sum, f) => sum + f.amount_due, 0);
  const totalPaid = fees.reduce((sum, f) => sum + f.amount_paid, 0);
  const overdueCount = fees.filter((f) => f.status === "overdue").length;
  return { totalDue, totalPaid, balance: totalDue - totalPaid, overdueCount };
}
