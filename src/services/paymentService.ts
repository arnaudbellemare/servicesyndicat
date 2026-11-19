/**
 * Payment Service - creates payment links through a controlled Edge Function.
 * When the function/backend is not configured, returns null.
 */

import { isSupabaseConfigured, supabase } from "../lib/supabaseClient";

export interface CreatePaymentLinkParams {
  feeId?: string;
  amount: number;
  currency?: string;
  description?: string;
  metadata?: Record<string, string>;
}

export type CreatePaymentLinkResult =
  | { url: string; expiresAt?: string }
  | null;

/**
 * Create a payment link for a condo fee.
 * Returns URL when configured; null when not.
 */
export async function createCondoFeePaymentLink(
  feeId: string,
  amount: number,
  description?: string
): Promise<CreatePaymentLinkResult> {
  if (!isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase.functions.invoke<{
      url?: string;
      expiresAt?: string;
    }>("portal-secure-proxy", {
      body: {
        action: "payment_link",
        payload: {
          type: "condo_fee",
          feeId,
          amount,
          currency: "CAD",
          description: description ?? `Condo fee ${feeId}`
        }
      }
    });
    if (error || !data) return null;
    return data.url ? { url: data.url, expiresAt: data.expiresAt } : null;
  } catch {
    return null;
  }
}

/**
 * Create a payment link for a unit charge (supplier invoice charged to co-owner).
 */
export async function createUnitChargePaymentLink(
  chargeId: string,
  amount: number,
  description?: string
): Promise<CreatePaymentLinkResult> {
  if (!isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase.functions.invoke<{
      url?: string;
      expiresAt?: string;
    }>("portal-secure-proxy", {
      body: {
        action: "payment_link",
        payload: {
          type: "unit_charge",
          chargeId,
          amount,
          currency: "CAD",
          description: description ?? `Supplier charge ${chargeId}`
        }
      }
    });
    if (error || !data) return null;
    return data.url ? { url: data.url, expiresAt: data.expiresAt } : null;
  } catch {
    return null;
  }
}

/**
 * Create a payment link for paid services (notary, attestation, FOB).
 * Returns URL when configured; null when not.
 */
export async function createPaidServicePaymentLink(
  params: CreatePaymentLinkParams
): Promise<CreatePaymentLinkResult> {
  if (!isSupabaseConfigured) return null;

  try {
    const { data, error } = await supabase.functions.invoke<{
      url?: string;
      expiresAt?: string;
    }>("portal-secure-proxy", {
      body: {
        action: "payment_link",
        payload: {
          type: "paid_service",
          ...params
        }
      }
    });
    if (error || !data) return null;
    return data.url ? { url: data.url, expiresAt: data.expiresAt } : null;
  } catch {
    return null;
  }
}
