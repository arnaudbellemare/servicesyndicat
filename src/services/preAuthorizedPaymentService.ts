/**
 * Pre-Authorized Payment (PAD / Prélèvement Préautorisé) Service
 * Handles setup of automatic condo fee debits from co-owner bank accounts.
 * Bank details are sent to a controlled Edge Function for tokenization - we never store raw account numbers.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";
import { requireLiveData } from "../lib/realData";

const PPA_COLUMNS = [
  "id",
  "unit_id",
  "co_owner_id",
  "status",
  "last_four",
  "bank_name",
  "institution_number",
  "processor_token_id",
  "void_cheque_path",
  "signed_at",
  "created_at",
  "updated_at"
].join(", ");

export const isPadConfigured = isSupabaseConfigured;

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

export async function getPPAForUnit(unitId: string): Promise<PreAuthorizedPaymentMethod | null> {
  if (!isSupabaseConfigured) {
    requireLiveData("Fetching a pre-authorized payment method");
  }

  const { data, error } = await supabase
    .from("pre_authorized_payment_methods")
    .select(PPA_COLUMNS)
    .eq("unit_id", unitId)
    .maybeSingle();

  if (error) throw error;
  return data as PreAuthorizedPaymentMethod | null;
}

/**
 * Set up Pre-Authorized Payment. Sends bank info to a server-side function for tokenization.
 * API must return { tokenId, lastFour } - we then save to DB.
 */
export async function setupPPA(params: SetupPPAParams): Promise<PreAuthorizedPaymentMethod> {
  if (!isPadConfigured) {
    throw new Error("PAD setup function not available. Pre-authorized payments are unavailable.");
  }

  const base64VoidCheque = params.voidChequeFile
    ? await params.voidChequeFile.arrayBuffer().then((buffer) =>
        btoa(String.fromCharCode(...new Uint8Array(buffer)))
      )
    : undefined;

  const { data: result, error: proxyError } = await supabase.functions.invoke<{
    tokenId?: string;
    lastFour?: string;
    bankName?: string;
    error?: string;
  }>("portal-secure-proxy", {
    body: {
      action: "pad_setup",
      payload: {
        unit_id: params.unitId,
        institution_number: params.institutionNumber,
        transit_number: params.transitNumber,
        account_number: params.accountNumber,
        void_cheque_base64: base64VoidCheque,
        void_cheque_filename: params.voidChequeFile?.name
      }
    }
  });

  if (proxyError) {
    throw new Error(proxyError.message);
  }

  if (!result) {
    throw new Error("PAD setup returned no data");
  }

  const { tokenId, lastFour, bankName } = result;

  if (!tokenId) {
    throw new Error("Invalid response from payment processor");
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
    .select(PPA_COLUMNS)
    .single();

  if (error) throw error;
  return data as PreAuthorizedPaymentMethod;
}

export async function cancelPPA(unitId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    requireLiveData("Cancelling a pre-authorized payment method");
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("pre_authorized_payment_methods")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("unit_id", unitId);

  if (error) throw error;
}
