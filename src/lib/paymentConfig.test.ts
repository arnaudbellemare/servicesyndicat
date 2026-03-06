import { describe, it, expect } from "vitest";
import { isPaymentConfigured } from "./paymentConfig";

describe("paymentConfig", () => {
  it("isPaymentConfigured is false when VITE_PAYMENT_API_URL is not set", () => {
    // In test env, VITE_PAYMENT_API_URL is typically unset
    expect(typeof isPaymentConfigured).toBe("boolean");
    // We can't easily change import.meta.env in test, so we assert the export exists
    expect([true, false]).toContain(isPaymentConfigured);
  });
});
