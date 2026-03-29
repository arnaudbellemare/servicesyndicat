import type { RealtimeChannel } from "@supabase/supabase-js";
import { COL_CONDO_FEES } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { CondoFee, FeeStatus } from "../types/supabase";

export interface CondoFeeFilters {
  status?: FeeStatus;
  periodYear?: number;
}

export interface CondoFeeSummary {
  totalBilled: number;
  totalPaid: number;
  totalBalance: number;
  totalPenalties: number;
  totalCredits: number;
  countByStatus: Record<string, number>;
}

const demoCondoFees: CondoFee[] = [
  {
    id: "fee-001",
    unit_id: "unit-001",
    period_month: 1,
    period_year: 2026,
    base_amount: 285.0,
    special_assessment_amount: 0,
    penalty_amount: 0,
    penalty_type: null,
    penalty_reason: null,
    penalty_tenant_related: false,
    credit_amount: 0,
    total_amount: 285.0,
    amount_paid: 285.0,
    balance: 0,
    due_date: "2026-01-01",
    status: "paid",
    notes: null,
    created_at: "2025-12-15T10:00:00-05:00",
    updated_at: "2026-01-03T09:00:00-05:00"
  },
  {
    id: "fee-002",
    unit_id: "unit-001",
    period_month: 2,
    period_year: 2026,
    base_amount: 285.0,
    special_assessment_amount: 0,
    penalty_amount: 0,
    penalty_type: null,
    penalty_reason: null,
    penalty_tenant_related: false,
    credit_amount: 0,
    total_amount: 285.0,
    amount_paid: 285.0,
    balance: 0,
    due_date: "2026-02-01",
    status: "paid",
    notes: null,
    created_at: "2025-12-15T10:00:00-05:00",
    updated_at: "2026-02-02T08:30:00-05:00"
  },
  {
    id: "fee-003",
    unit_id: "unit-001",
    period_month: 3,
    period_year: 2026,
    base_amount: 285.0,
    special_assessment_amount: 150.0,
    penalty_amount: 0,
    penalty_type: null,
    penalty_reason: null,
    penalty_tenant_related: false,
    credit_amount: 0,
    total_amount: 435.0,
    amount_paid: 0,
    balance: 435.0,
    due_date: "2026-03-01",
    status: "pending",
    notes: "Cotisation spéciale - Remplacement de la toiture",
    created_at: "2025-12-15T10:00:00-05:00",
    updated_at: "2025-12-15T10:00:00-05:00"
  },
  {
    id: "fee-004",
    unit_id: "unit-001",
    period_month: 4,
    period_year: 2026,
    base_amount: 285.0,
    special_assessment_amount: 150.0,
    penalty_amount: 0,
    penalty_type: null,
    penalty_reason: null,
    penalty_tenant_related: false,
    credit_amount: 0,
    total_amount: 435.0,
    amount_paid: 0,
    balance: 435.0,
    due_date: "2026-04-01",
    status: "pending",
    notes: "Cotisation spéciale - Remplacement de la toiture",
    created_at: "2025-12-15T10:00:00-05:00",
    updated_at: "2025-12-15T10:00:00-05:00"
  },
  {
    id: "fee-005",
    unit_id: "unit-001",
    period_month: 5,
    period_year: 2026,
    base_amount: 285.0,
    special_assessment_amount: 0,
    penalty_amount: 0,
    penalty_type: null,
    penalty_reason: null,
    penalty_tenant_related: false,
    credit_amount: 0,
    total_amount: 285.0,
    amount_paid: 0,
    balance: 285.0,
    due_date: "2026-05-01",
    status: "pending",
    notes: null,
    created_at: "2025-12-15T10:00:00-05:00",
    updated_at: "2025-12-15T10:00:00-05:00"
  },
  {
    id: "fee-006",
    unit_id: "unit-001",
    period_month: 6,
    period_year: 2026,
    base_amount: 285.0,
    special_assessment_amount: 0,
    penalty_amount: 28.5,
    penalty_type: "late_fee",
    penalty_reason: "Paiement reçu après la date d'échéance",
    penalty_tenant_related: true,
    credit_amount: 0,
    total_amount: 313.5,
    amount_paid: 100.0,
    balance: 213.5,
    due_date: "2025-06-01",
    status: "overdue",
    notes: "Report de l'année précédente - Pénalité appliquée",
    created_at: "2025-05-15T10:00:00-04:00",
    updated_at: "2026-01-15T09:00:00-05:00"
  }
];

export async function listCondoFees(
  unitId?: string,
  filters: CondoFeeFilters = {}
): Promise<CondoFee[]> {
  if (!isSupabaseConfigured) {
    let filteredFees = [...demoCondoFees];
    if (unitId) {
      filteredFees = filteredFees.filter((f) => f.unit_id === unitId);
    }
    if (filters.status) {
      filteredFees = filteredFees.filter((f) => f.status === filters.status);
    }
    if (filters.periodYear) {
      filteredFees = filteredFees.filter((f) => f.period_year === filters.periodYear);
    }
    return filteredFees;
  }

  let query = supabase.from("condo_fees").select(COL_CONDO_FEES).order("period_year", {
    ascending: false
  }).order("period_month", { ascending: false });

  if (unitId) {
    query = query.eq("unit_id", unitId);
  }
  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.periodYear) {
    query = query.eq("period_year", filters.periodYear);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }
  return (data ?? []) as CondoFee[];
}

export async function getCondoFee(id: string): Promise<CondoFee | null> {
  if (!isSupabaseConfigured) {
    return demoCondoFees.find((f) => f.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from("condo_fees")
    .select(COL_CONDO_FEES)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data as CondoFee | null;
}

export function getCondoFeeSummary(fees: CondoFee[]): CondoFeeSummary {
  const countByStatus: Record<string, number> = {};

  let totalBilled = 0;
  let totalPaid = 0;
  let totalBalance = 0;
  let totalPenalties = 0;
  let totalCredits = 0;

  for (const fee of fees) {
    totalBilled += fee.total_amount;
    totalPaid += fee.amount_paid;
    totalBalance += fee.balance;
    totalPenalties += fee.penalty_amount;
    totalCredits += fee.credit_amount;
    countByStatus[fee.status] = (countByStatus[fee.status] ?? 0) + 1;
  }

  return {
    totalBilled,
    totalPaid,
    totalBalance,
    totalPenalties,
    totalCredits,
    countByStatus
  };
}

export function subscribeToCondoFees(
  onChange: (fee: CondoFee) => void
): RealtimeChannel {
  if (!isSupabaseConfigured) {
    const noopChannel = {
      unsubscribe: () => Promise.resolve("ok")
    } as unknown as RealtimeChannel;
    return noopChannel;
  }

  return supabase
    .channel("condo-fees-feed")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "condo_fees" },
      (payload) => {
        const next = payload.new as CondoFee;
        onChange(next);
      }
    )
    .subscribe();
}

export function unsubscribeFromCondoFees(channel: RealtimeChannel): void {
  if (!isSupabaseConfigured) {
    void channel.unsubscribe();
    return;
  }
  void supabase.removeChannel(channel);
}

/* ------------------------------------------------------------------ */
/*  Bilingual label helpers                                           */
/* ------------------------------------------------------------------ */

const feeStatusLabels: Record<string, { fr: string; en: string }> = {
  pending: { fr: "En attente", en: "Pending" },
  partial: { fr: "Partiel", en: "Partial" },
  paid: { fr: "Payé", en: "Paid" },
  overdue: { fr: "En retard", en: "Overdue" },
  waived: { fr: "Exonéré", en: "Waived" }
};

export function getFeeStatusLabel(status: string, lang: "fr" | "en" = "fr"): string {
  return feeStatusLabels[status]?.[lang] ?? status;
}

const monthNames: Record<number, { fr: string; en: string }> = {
  1: { fr: "Janvier", en: "January" },
  2: { fr: "Février", en: "February" },
  3: { fr: "Mars", en: "March" },
  4: { fr: "Avril", en: "April" },
  5: { fr: "Mai", en: "May" },
  6: { fr: "Juin", en: "June" },
  7: { fr: "Juillet", en: "July" },
  8: { fr: "Août", en: "August" },
  9: { fr: "Septembre", en: "September" },
  10: { fr: "Octobre", en: "October" },
  11: { fr: "Novembre", en: "November" },
  12: { fr: "Décembre", en: "December" }
};

export function formatPeriod(month: number, year: number, lang: "fr" | "en" = "fr"): string {
  const name = monthNames[month]?.[lang] ?? (lang === "fr" ? `Mois ${month}` : `Month ${month}`);
  return `${name} ${year}`;
}

/** Formatted due date (e.g. "31 déc. 2025" / "Dec 31, 2025") */
export function formatDueDate(dateStr: string, lang: "fr" | "en" = "fr"): string {
  const locale = lang === "fr" ? "fr-CA" : "en-CA";
  return new Date(dateStr).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-CA", {
    style: "currency",
    currency: "CAD"
  }).format(amount);
}

const penaltyTypeLabels: Record<string, { fr: string; en: string }> = {
  late_fee: { fr: "Frais de retard", en: "Late fee" },
  nsf_fee: { fr: "Frais de chèque refusé", en: "NSF fee" },
  admin_fee: { fr: "Frais d'administration", en: "Admin fee" }
};

export function getPenaltyTypeLabel(
  penaltyType: string | null | undefined,
  lang: "fr" | "en" = "fr"
): string {
  if (!penaltyType) return "";
  return penaltyTypeLabels[penaltyType]?.[lang] ?? penaltyType;
}
