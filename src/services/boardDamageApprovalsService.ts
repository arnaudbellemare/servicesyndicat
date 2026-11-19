/**
 * Board Damage Approvals Service
 * Quotations pending board approval.
 */

import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

export interface PendingQuotation {
  id: string;
  damage_file_id: string;
  vendor_name: string | null;
  amount: number;
  description: string | null;
  status: string;
  submitted_at: string;
  damage_claim_number?: string;
  damage_description?: string;
}

export async function listPendingQuotations(
  buildingIds: string[]
): Promise<PendingQuotation[]> {
  if (!isSupabaseConfigured) {
    requireLiveData("Listing pending damage quotations");
  }
  if (buildingIds.length === 0) return [];

  type DamageFileRow = { id: string; building_id: string; claim_number?: string; description?: string };
  const { data: damageFiles, error: dfErr } = await supabase
    .from("damage_files")
    .select("id, building_id, claim_number, description")
    .in("building_id", buildingIds);
  if (dfErr) throw dfErr;
  const rows = (damageFiles ?? []) as DamageFileRow[];
  const damageIds = rows.map((d) => d.id);
  const damageMap = Object.fromEntries(rows.map((d) => [d.id, d]));

  if (damageIds.length === 0) return [];

  const { data: quotations, error: qErr } = await supabase
    .from("damage_file_quotations")
    .select("id, damage_file_id, vendor_name, amount, description, status, submitted_at")
    .in("damage_file_id", damageIds)
    .eq("status", "pending")
    .order("submitted_at", { ascending: false });

  if (qErr) throw qErr;

  return (quotations || []).map((q: {
    id: string;
    damage_file_id: string;
    vendor_name: string | null;
    amount: number;
    description: string | null;
    status: string;
    submitted_at: string;
  }) => {
    const df = damageMap[q.damage_file_id];
    return {
      id: q.id,
      damage_file_id: q.damage_file_id,
      vendor_name: q.vendor_name,
      amount: q.amount,
      description: q.description,
      status: q.status,
      submitted_at: q.submitted_at,
      damage_claim_number: df?.claim_number,
      damage_description: df?.description
    };
  });
}

export async function approveQuotation(
  quotationId: string,
  approvedBy: string | null
): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Approving a damage quotation");
  }
  const { error } = await supabase
    .from("damage_file_quotations")
    .update({
      status: "approved",
      approved_at: new Date().toISOString(),
      approved_by: approvedBy,
      rejection_reason: null,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", quotationId);
  if (error) throw error;
}

export async function rejectQuotation(
  quotationId: string,
  reason: string | null
): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Rejecting a damage quotation");
  }
  const { error } = await supabase
    .from("damage_file_quotations")
    .update({
      status: "rejected",
      approved_at: null,
      approved_by: null,
      rejection_reason: reason,
      updated_at: new Date().toISOString()
    } as never)
    .eq("id", quotationId);
  if (error) throw error;
}
