/**
 * Pre-Authorized Payment (PAD / Prélèvement Préautorisé) Service
 * Handles setup of automatic condo fee debits from co-owner bank accounts.
 * Bank details are sent to VITE_PAD_API_URL for tokenization - we never store raw account numbers.
 */

import { COL_PRE_AUTHORIZED_PAYMENT_METHODS } from "../lib/postgrestColumns";
import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

const PAD_API_URL = import.meta.env.VITE_PAD_API_URL as string | undefined;
export const isPadConfigured = Boolean(
  PAD_API_URL &&
  typeof PAD_API_URL === "string" &&
  PAD_API_URL.startsWith("http")
);

export type PPAStatus = "pending" | "active" | "failed" | "cancelled" | "expired";

export interface PreAuthorizedPaymentMethod {
  id: string;
  unit_id: string;
  co_owner_id: string | null;
  status: PPAStatus;
  last_four: string | null;
  bank_name: string | null;
  institution_number: string | null;
  processor_token_id: string | null;
  void_cheque_path: string | null;
  signed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SetupPPAParams {
  unitId: string;
  coOwnerId?: string | null;
  institutionNumber: string;  // 3 digits
  transitNumber: string;      // 5 digits
  accountNumber: string;      // 7-12 digits
  voidChequeFile?: File;      // optional void cheque image
}

const demoPPA: PreAuthorizedPaymentMethod | null = null;

export async function getPPAForUnit(unitId: string): Promise<PreAuthorizedPaymentMethod | null> {
  if (!isSupabaseConfigured) {
    return demoPPA;
  }

  const { data, error } = await supabase
    .from("pre_authorized_payment_methods")
    .select(COL_PRE_AUTHORIZED_PAYMENT_METHODS)
    .eq("unit_id", unitId)
    .maybeSingle();

  if (error) throw error;
  return data as PreAuthorizedPaymentMethod | null;
}

/**
 * Set up Pre-Authorized Payment. Sends bank info to PAD API for tokenization.
 * API must return { tokenId, lastFour } - we then save to DB.
 */
export async function setupPPA(params: SetupPPAParams): Promise<PreAuthorizedPaymentMethod> {
  if (!isPadConfigured) {
    throw new Error("PAD_API_URL not configured. Pre-authorized payments are unavailable.");
  }

  const formData = new FormData();
  formData.append("unit_id", params.unitId);
  formData.append("institution_number", params.institutionNumber);
  formData.append("transit_number", params.transitNumber);
  formData.append("account_number", params.accountNumber);
  if (params.voidChequeFile) {
    formData.append("void_cheque", params.voidChequeFile);
  }

  const apiUrl = PAD_API_URL!;
  const response = await fetch(apiUrl, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.message ?? "Failed to set up pre-authorized payment");
  }

  const result = await response.json();
  const { tokenId, lastFour, bankName } = result;

  if (!tokenId) {
    throw new Error("Invalid response from payment processor");
  }

  if (!isSupabaseConfigured) {
    return {
      id: `ppa-demo-${Date.now()}`,
      unit_id: params.unitId,
      co_owner_id: params.coOwnerId ?? null,
      status: "active",
      last_four: lastFour ?? "****",
      bank_name: bankName ?? null,
      institution_number: null,
      processor_token_id: tokenId,
      void_cheque_path: null,
      signed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  const row = {
    unit_id: params.unitId,
    co_owner_id: params.coOwnerId ?? null,
    status: "active" as const,
    last_four: lastFour ?? null,
    bank_name: bankName ?? null,
    processor_token_id: tokenId,
    signed_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("pre_authorized_payment_methods")
    .upsert(row, { onConflict: "unit_id" })
    .select(COL_PRE_AUTHORIZED_PAYMENT_METHODS)
    .single();

  if (error) throw error;
  return data as PreAuthorizedPaymentMethod;
}

export async function cancelPPA(unitId: string): Promise<void> {
  if (!isSupabaseConfigured) return;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("pre_authorized_payment_methods")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("unit_id", unitId);

  if (error) throw error;
}
