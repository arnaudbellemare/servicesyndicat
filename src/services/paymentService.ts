/**
 * Payment Service - creates payment links for condo fees and paid services.
 * When VITE_PAYMENT_API_URL is set, calls the API to create a Square/Stripe link.
 * When not configured, returns null (UI shows bank transfer/cheque instructions).
 */

import { isPaymentConfigured, paymentApiUrl } from "../lib/paymentConfig";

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
  if (!isPaymentConfigured) return null;

  try {
    const response = await fetch(paymentApiUrl!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "condo_fee",
        feeId,
        amount,
        currency: "CAD",
        description: description ?? `Condo fee ${feeId}`
      })
    });

    if (!response.ok) return null;
    const data = await response.json();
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
  if (!isPaymentConfigured) return null;

  try {
    const response = await fetch(paymentApiUrl!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "unit_charge",
        chargeId,
        amount,
        currency: "CAD",
        description: description ?? `Supplier charge ${chargeId}`
      })
    });

    if (!response.ok) return null;
    const data = await response.json();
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
  if (!isPaymentConfigured) return null;

  try {
    const response = await fetch(paymentApiUrl!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "paid_service",
        ...params
      })
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.url ? { url: data.url, expiresAt: data.expiresAt } : null;
  } catch {
    return null;
  }
}
