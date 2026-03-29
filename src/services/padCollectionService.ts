/**
 * PAD Collection Service
 * Used by ManagerSyndicat to manage recurring debits from co-owners who set up PAD.
 * Co-owners provide void cheque info in ServiceSyndicat; managers trigger collections here.
 */

import { COL_CONDO_FEES } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import type { CondoFee } from "../types/supabase";

const COLLECTION_API_URL = import.meta.env.VITE_PAD_COLLECTION_API_URL as string | undefined;
export const isCollectionApiConfigured = Boolean(
  COLLECTION_API_URL &&
  typeof COLLECTION_API_URL === "string" &&
  COLLECTION_API_URL.startsWith("http")
);

export interface UnitWithPad {
  unit_id: string;
  unit_number: string;
  building_id: string;
  ppa_id: string;
  last_four: string | null;
  bank_name: string | null;
  status: string;
}

export interface CollectionItem {
  unitId: string;
  unitNumber: string;
  feeIds: string[];
  amount: number;
  fees: CondoFee[];
}

export interface InitiateCollectionParams {
  buildingId: string;
  bankAccountId: string;
  items: {
    unitId: string;
    feeIds?: string[];
    chargeIds?: string[];
    amount: number;
  }[];
}

export interface InitiateCollectionResult {
  success: boolean;
  processed: number;
  failed: number;
  results: { unitId: string; success: boolean; paymentId?: string; error?: string }[];
}

/**
 * List units with active PAD for a building.
 * Used by ManagerSyndicat to show which units can be debited automatically.
 */
export async function listUnitsWithActivePad(buildingId: string): Promise<UnitWithPad[]> {
  if (!isSupabaseConfigured) {
    return [];
  }

  // 1. Get unit IDs for this building
  const { data: unitsData, error: unitsErr } = await supabase
    .from("units")
    .select("id, unit_number, building_id")
    .eq("building_id", buildingId);
  if (unitsErr) throw unitsErr;
  const unitIds = (unitsData ?? []).map((u: { id: string }) => u.id);
  if (unitIds.length === 0) return [];

  // 2. Get PPA for those units with status active
  const { data: ppaData, error: ppaErr } = await supabase
    .from("pre_authorized_payment_methods")
    .select("id, unit_id, last_four, bank_name, status")
    .in("unit_id", unitIds)
    .eq("status", "active");
  if (ppaErr) throw ppaErr;

  const unitMap = new Map((unitsData ?? []).map((u: { id: string; unit_number: string; building_id: string }) => [u.id, u]));

  return (ppaData ?? []).map((p: { id: string; unit_id: string; last_four: string | null; bank_name: string | null; status: string }) => {
    const u = unitMap.get(p.unit_id);
    return {
      unit_id: p.unit_id,
      unit_number: u?.unit_number ?? "",
      building_id: buildingId,
      ppa_id: p.id,
      last_four: p.last_four,
      bank_name: p.bank_name,
      status: p.status
    };
  });
}

/**
 * List condo fees due for given units (pending, partial, overdue with balance > 0).
 */
export async function listDueFeesForUnits(unitIds: string[]): Promise<CondoFee[]> {
  if (!unitIds.length) return [];
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("condo_fees")
    .select(COL_CONDO_FEES)
    .in("unit_id", unitIds)
    .in("status", ["pending", "partial", "overdue"])
    .gt("balance", 0)
    .order("due_date", { ascending: true });

  if (error) throw error;
  return (data ?? []) as CondoFee[];
}

/**
 * Build collection items: units with PAD + their due fees.
 */
export async function buildCollectionItems(buildingId: string): Promise<CollectionItem[]> {
  const unitsWithPad = await listUnitsWithActivePad(buildingId);
  const unitIds = unitsWithPad.map((u) => u.unit_id);
  const dueFees = await listDueFeesForUnits(unitIds);

  const feeByUnit = new Map<string, CondoFee[]>();
  for (const fee of dueFees) {
    const list = feeByUnit.get(fee.unit_id) ?? [];
    list.push(fee);
    feeByUnit.set(fee.unit_id, list);
  }

  return unitsWithPad.map((u) => {
    const fees = feeByUnit.get(u.unit_id) ?? [];
    const amount = fees.reduce((sum, f) => sum + f.balance, 0);
    return {
      unitId: u.unit_id,
      unitNumber: u.unit_number,
      feeIds: fees.map((f) => f.id),
      amount,
      fees
    };
  }).filter((c) => c.amount > 0);
}

/**
 * Initiate PAD collection. Calls backend API (VoPay/Bambora) to debit co-owners.
 * Backend must: load processor_token_id, call processor, create payment, update condo_fees.
 */
export async function initiateCollection(
  params: InitiateCollectionParams
): Promise<InitiateCollectionResult> {
  if (!isCollectionApiConfigured) {
    throw new Error(
      "PAD collection API not configured. Set VITE_PAD_COLLECTION_API_URL for recurring debits."
    );
  }

  const response = await fetch(COLLECTION_API_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      building_id: params.buildingId,
      bank_account_id: params.bankAccountId,
      items: params.items.map((i) => ({
        unit_id: i.unitId,
        fee_ids: i.feeIds ?? [],
        charge_ids: i.chargeIds ?? [],
        amount: i.amount
      }))
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to initiate PAD collection");
  }

  return (await response.json()) as InitiateCollectionResult;
}

/**
 * Pay a single unit charge via PPA (co-owner self-pay).
 * Co-owner has PPA set up; this debits their account for the supplier charge.
 * Backend resolves building_id and bank_account_id from the charge.
 */
export async function payUnitChargeViaPpa(
  chargeId: string,
  unitId: string,
  buildingId: string,
  amount: number
): Promise<{ success: boolean; paymentId?: string; error?: string }> {
  if (!isCollectionApiConfigured) {
    throw new Error(
      "PAD collection API not configured. Set VITE_PAD_COLLECTION_API_URL."
    );
  }

  const response = await fetch(COLLECTION_API_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      charge_id: chargeId,
      unit_id: unitId,
      building_id: buildingId,
      amount
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to pay unit charge via PAD");
  }

  return (await response.json()) as { success: boolean; paymentId?: string; error?: string };
}
