import type { RealtimeChannel } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";
import type { DuesStatus, MemberDues, MemberDuesPaymentMethod } from "../types/supabase";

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
  payment_method?: MemberDuesPaymentMethod;
}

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
    requireLiveData("Listing dues");
  }

  let query = supabase
    .from("member_dues")
    .select("*")
    .order("period_year", { ascending: false })
    .order("period_month", { ascending: false });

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
    requireLiveData("Fetching dues");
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
    requireLiveData("Listing member dues");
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
    requireLiveData("Creating a dues record");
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
    } as never)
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
  paymentMethod: MemberDuesPaymentMethod
): Promise<MemberDues> {
  if (!isSupabaseConfigured) {
    requireLiveData("Recording a dues payment");
  }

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
    } as never)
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

export function subscribeToDues(onChange: (dues: MemberDues) => void): RealtimeChannel {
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
