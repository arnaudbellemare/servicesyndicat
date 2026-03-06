/**
 * Payment configuration - wired for Square/Stripe when env is set.
 * Set VITE_PAYMENT_API_URL to enable online condo fee payment.
 */

export const paymentApiUrl = import.meta.env.VITE_PAYMENT_API_URL as string | undefined;

export const isPaymentConfigured = Boolean(
  paymentApiUrl &&
  typeof paymentApiUrl === "string" &&
  paymentApiUrl.startsWith("http")
);
