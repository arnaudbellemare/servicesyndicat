import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "./rateLimit.ts";

function parseEnvInt(key: string, fallback: number): number {
  const v = Deno.env.get(key);
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Prefer Postgres-backed global limits (migration 20260101000008).
 * Falls back to in-memory when RPC is missing or errors.
 */
export async function enforceRateLimitKey(
  admin: SupabaseClient,
  key: string,
  options?: { windowMs?: number; max?: number },
): Promise<{ ok: boolean; retryAfterSec: number }> {
  const windowMs = options?.windowMs ?? parseEnvInt("NOTIFICATION_RATE_WINDOW_MS", 60_000);
  const max = options?.max ?? parseEnvInt("NOTIFICATION_RATE_MAX", 30);
  const windowSeconds = Math.max(1, Math.floor(windowMs / 1000));
  const useDb = Deno.env.get("NOTIFICATION_DB_RATE_LIMIT") !== "false";

  if (useDb) {
    try {
      const { data, error } = await admin.rpc("check_edge_rate_limit", {
        p_bucket_key: key,
        p_window_seconds: windowSeconds,
        p_max_requests: max,
      });
      if (!error && data != null && typeof data === "object") {
        const row = data as { allowed?: boolean; retry_after_sec?: number };
        if (row.allowed === false) {
          return { ok: false, retryAfterSec: Math.max(1, row.retry_after_sec ?? 1) };
        }
        return { ok: true, retryAfterSec: 0 };
      }
      if (error) {
        console.warn("[rate-limit] RPC error, falling back to memory:", error.message);
      }
    } catch (e) {
      console.warn("[rate-limit] RPC exception, falling back to memory:", e);
    }
  }

  const mem = checkRateLimit(key, { windowMs, max });
  return mem.ok ? { ok: true, retryAfterSec: 0 } : { ok: false, retryAfterSec: mem.retryAfterSec };
}
