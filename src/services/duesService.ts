import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { DuesStatus, MemberDues, PaymentMethod } from "../types/supabase";

export interface DuesFilters {
  status?: DuesStatus;
  memberId?: string;
  periodYear?: number;
  overdue?: boolean;
}

export interface CreateDuesPayload {
  member_id: string;
  period_month: number;
  period_year: number;
  amount_due: number;
  amount_paid?: number;
  payment_method?: PaymentMethod;
}

const demoDues: MemberDues[] = [
  {
    id: "DUES-001",
    member_id: "MEM-001",
    period_month: 2,
    period_year: 2026,
    amount_due: 45.0,
    amount_paid: 45.0,
    payment_date: "2026-02-05",
    payment_method: "payroll_deduction",
    status: "paid",
    created_at: "2026-02-01T00:00:00-05:00",
    updated_at: "2026-02-05T10:30:00-05:00"
  },
  {
    id: "DUES-002",
    member_id: "MEM-002",
    period_month: 2,
    period_year: 2026,
    amount_due: 45.0,
    amount_paid: 0,
    payment_date: null,
    payment_method: null,
    status: "overdue",
    created_at: "2026-02-01T00:00:00-05:00",
    updated_at: "2026-02-10T00:00:00-05:00"
  },
  {
    id: "DUES-003",
    member_id: "MEM-003",
    period_month: 2,
    period_year: 2026,
    amount_due: 45.0,
    amount_paid: 22.5,
    payment_date: "2026-02-15",
    payment_method: "cheque",
    status: "partial",
    created_at: "2026-02-01T00:00:00-05:00",
    updated_at: "2026-02-15T14:00:00-05:00"
  }
];

const monthNames = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre"
];

export function formatPeriod(month: number, year: number): string {
  return `${monthNames[month - 1]} ${year}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-CA", {
    style: "currency",
    currency: "CAD"
  }).format(amount);
}

export async function listDues(filters: DuesFilters = {}): Promise<MemberDues[]> {
  if (!isSupabaseConfigured) {
    let result = [...demoDues];
    if (filters.status) {
      result = result.filter((d) => d.status === filters.status);
    }
    if (filters.memberId) {
      result = result.filter((d) => d.member_id === filters.memberId);
    }
    if (filters.periodYear) {
      result = result.filter((d) => d.period_year === filters.periodYear);
    }
    if (filters.overdue) {
      result = result.filter((d) => d.status === "overdue");
    }
    return result;
  }

  let query = supabase.from("member_dues").select("*").order("period_year", {
    ascending: false
  }).order("period_month", { ascending: false });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.memberId) {
    query = query.eq("member_id", filters.memberId);
  }
  if (filters.periodYear) {
    query = query.eq("period_year", filters.periodYear);
  }
  if (filters.overdue) {
    query = query.eq("status", "overdue");
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as MemberDues[];
}

export async function getDuesById(duesId: string): Promise<MemberDues | null> {
  if (!isSupabaseConfigured) {
    return demoDues.find((d) => d.id === duesId) ?? null;
  }

  const { data, error } = await supabase
    .from("member_dues")
    .select("*")
    .eq("id", duesId)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as MemberDues | null;
}

export async function getMemberDues(memberId: string, year?: number): Promise<MemberDues[]> {
  if (!isSupabaseConfigured) {
    let result = demoDues.filter((d) => d.member_id === memberId);
    if (year) {
      result = result.filter((d) => d.period_year === year);
    }
    return result.sort((a, b) => {
      if (a.period_year !== b.period_year) {
        return b.period_year - a.period_year;
      }
      return b.period_month - a.period_month;
    });
  }

  let query = supabase
    .from("member_dues")
    .select("*")
    .eq("member_id", memberId)
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

  if (year) {
    query = query.eq("period_year", year);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as MemberDues[];
}

export async function createDuesRecord(payload: CreateDuesPayload): Promise<MemberDues> {
  if (!isSupabaseConfigured) {
    const record: MemberDues = {
      id: `DUES-DEMO-${crypto.randomUUID().slice(0, 8)}`,
      member_id: payload.member_id,
      period_month: payload.period_month,
      period_year: payload.period_year,
      amount_due: payload.amount_due,
      amount_paid: payload.amount_paid ?? 0,
      payment_date: null,
      payment_method: payload.payment_method ?? null,
      status: payload.amount_paid && payload.amount_paid >= payload.amount_due ? "paid" : "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    demoDues.unshift(record);
    return record;
  }

  const { data, error } = await supabase
    .from("member_dues")
    .insert({
      member_id: payload.member_id,
      period_month: payload.period_month,
      period_year: payload.period_year,
      amount_due: payload.amount_due,
      amount_paid: payload.amount_paid ?? 0,
      payment_method: payload.payment_method ?? null,
      status:
        payload.amount_paid && payload.amount_paid >= payload.amount_due ? "paid" : "pending"
    })
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as MemberDues;
}

export async function recordPayment(
  duesId: string,
  amount: number,
  paymentMethod: PaymentMethod
): Promise<MemberDues> {
  if (!isSupabaseConfigured) {
    const index = demoDues.findIndex((d) => d.id === duesId);
    if (index < 0) {
      throw new Error("Dues record not found");
    }
    const record = demoDues[index];
    const newAmountPaid = record.amount_paid + amount;
    let status: DuesStatus = "partial";
    if (newAmountPaid >= record.amount_due) {
      status = "paid";
    } else if (record.status === "pending" && newAmountPaid > 0) {
      // Keep as partial since payment was made but not fully paid
    }

    const updated: MemberDues = {
      ...record,
      amount_paid: newAmountPaid,
      payment_date: new Date().toISOString().split("T")[0],
      payment_method: paymentMethod,
      status,
      updated_at: new Date().toISOString()
    };
    demoDues[index] = updated;
    return updated;
  }

  // First get current record
  const { data: current } = await supabase
    .from("member_dues")
    .select("*")
    .eq("id", duesId)
    .single();

  if (!current) {
    throw new Error("Dues record not found");
  }

  const currentRecord = current as MemberDues;
  const newAmountPaid = currentRecord.amount_paid + amount;
  let newStatus: DuesStatus = "partial";
  if (newAmountPaid >= currentRecord.amount_due) {
    newStatus = "paid";
  }

  const { data, error } = await supabase
    .from("member_dues")
    .update({
      amount_paid: newAmountPaid,
      payment_date: new Date().toISOString().split("T")[0],
      payment_method: paymentMethod,
      status: newStatus,
      updated_at: new Date().toISOString()
    })
    .eq("id", duesId)
    .select("*")
    .single();
  if (error) {
    throw error;
  }
  return data as MemberDues;
}

export function calculateDuesSummary(dues: MemberDues[]) {
  const totalDue = dues.reduce((sum, d) => sum + d.amount_due, 0);
  const totalPaid = dues.reduce((sum, d) => sum + d.amount_paid, 0);
  const totalOverdue = dues
    .filter((d) => d.status === "overdue")
    .reduce((sum, d) => sum + (d.amount_due - d.amount_paid), 0);
  const paidCount = dues.filter((d) => d.status === "paid").length;
  const overdueCount = dues.filter((d) => d.status === "overdue").length;

  return {
    totalDue,
    totalPaid,
    totalOutstanding: totalDue - totalPaid,
    totalOverdue,
    paidCount,
    overdueCount,
    totalCount: dues.length
  };
}

export function subscribeToDues(
  onChange: (dues: MemberDues) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("dues-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "member_dues" },
      (payload) => {
        const next = payload.new as MemberDues;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromDues(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}
