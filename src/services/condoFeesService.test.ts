import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getCondoFeeSummary,
  listCondoFees,
  getCondoFee,
  formatPeriod,
  formatCurrency
} from "./condoFeesService";

vi.mock("../lib/supabaseClient", () => ({
  isSupabaseConfigured: false,
  supabase: {}
}));

describe("condoFeesService", () => {
  describe("getCondoFeeSummary", () => {
    it("computes total billed, paid, balance, penalties", () => {
      const fees = [
        {
          id: "1",
          unit_id: "u1",
          period_month: 1,
          period_year: 2026,
          base_amount: 100,
          special_assessment_amount: 0,
          penalty_amount: 10,
          penalty_type: null,
          penalty_reason: null,
          penalty_tenant_related: false,
          credit_amount: 0,
          total_amount: 110,
          amount_paid: 50,
          balance: 60,
          due_date: "2026-01-01",
          status: "partial" as const,
          notes: null,
          created_at: "",
          updated_at: ""
        },
        {
          id: "2",
          unit_id: "u1",
          period_month: 2,
          period_year: 2026,
          base_amount: 100,
          special_assessment_amount: 0,
          penalty_amount: 0,
          penalty_type: null,
          penalty_reason: null,
          penalty_tenant_related: false,
          credit_amount: 0,
          total_amount: 100,
          amount_paid: 100,
          balance: 0,
          due_date: "2026-02-01",
          status: "paid" as const,
          notes: null,
          created_at: "",
          updated_at: ""
        }
      ];
      const summary = getCondoFeeSummary(fees);
      expect(summary.totalBilled).toBe(210);
      expect(summary.totalPaid).toBe(150);
      expect(summary.totalBalance).toBe(60);
      expect(summary.totalPenalties).toBe(10);
      expect(summary.countByStatus).toEqual({ partial: 1, paid: 1 });
    });

    it("returns zeros for empty fees", () => {
      const summary = getCondoFeeSummary([]);
      expect(summary.totalBilled).toBe(0);
      expect(summary.totalPaid).toBe(0);
      expect(summary.totalBalance).toBe(0);
      expect(summary.totalPenalties).toBe(0);
      expect(summary.countByStatus).toEqual({});
    });
  });

  describe("listCondoFees (demo mode)", () => {
    beforeEach(() => {
      vi.doMock("../lib/supabaseClient", () => ({ isSupabaseConfigured: false, supabase: {} }));
    });
    afterEach(() => vi.resetModules());

    it("returns demo fees when Supabase not configured", async () => {
      const result = await listCondoFees("unit-001");
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result.every((f) => f.unit_id === "unit-001")).toBe(true);
    });

    it("filters by unit_id", async () => {
      const result = await listCondoFees("unit-001");
      expect(result.every((f) => f.unit_id === "unit-001")).toBe(true);
    });

    it("filters by status when provided", async () => {
      const result = await listCondoFees("unit-001", { status: "paid" });
      expect(result.every((f) => f.status === "paid")).toBe(true);
    });
  });

  describe("getCondoFee (demo mode)", () => {
    it("returns fee by id when found", async () => {
      const fee = await getCondoFee("fee-003");
      expect(fee).not.toBeNull();
      expect(fee?.id).toBe("fee-003");
      expect(fee?.unit_id).toBe("unit-001");
      expect(fee?.balance).toBe(435);
    });

    it("returns null when not found", async () => {
      const fee = await getCondoFee("nonexistent");
      expect(fee).toBeNull();
    });
  });

  describe("formatPeriod", () => {
    it("formats month/year in French", () => {
      expect(formatPeriod(3, 2026, "fr")).toMatch(/mars|Mars/i);
    });
    it("formats month/year in English", () => {
      expect(formatPeriod(3, 2026, "en")).toMatch(/March/i);
    });
  });

  describe("formatCurrency", () => {
    it("formats CAD amount", () => {
      const out = formatCurrency(1234.56);
      expect(out).toContain("1");
      expect(out).toContain("234");
    });
  });
});
