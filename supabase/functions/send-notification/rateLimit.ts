/**
 * Simple sliding-window rate limiter (per Edge isolate).
 * For fleet-wide limits, add Redis/Upstash or API gateway rate limiting.
 */

interface WindowState {
  count: number;
  windowStart: number;
}

const buckets = new Map<string, WindowState>();

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX = 30;
const PRUNE_EVERY = 200;

let pruneCounter = 0;

function prune(now: number, windowMs: number): void {
  const cutoff = now - windowMs * 2;
  for (const [k, v] of buckets) {
    if (v.windowStart < cutoff) buckets.delete(k);
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  return "unknown";
}

function parseEnvInt(key: string, fallback: number): number {
  const v = Deno.env.get(key);
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function checkRateLimit(
  key: string,
  options?: { windowMs?: number; max?: number },
): { ok: true } | { ok: false; retryAfterSec: number } {
  const windowMs = options?.windowMs ?? parseEnvInt("NOTIFICATION_RATE_WINDOW_MS", DEFAULT_WINDOW_MS);
  const max = options?.max ?? parseEnvInt("NOTIFICATION_RATE_MAX", DEFAULT_MAX);

  const now = Date.now();
  pruneCounter++;
  if (pruneCounter >= PRUNE_EVERY) {
    pruneCounter = 0;
    prune(now, windowMs);
  }

  let state = buckets.get(key);
  if (!state || now - state.windowStart >= windowMs) {
    state = { count: 1, windowStart: now };
    buckets.set(key, state);
    return { ok: true };
  }

  state.count += 1;
  if (state.count > max) {
    const retryAfterSec = Math.ceil((state.windowStart + windowMs - now) / 1000);
    return { ok: false, retryAfterSec: Math.max(1, retryAfterSec) };
  }
  return { ok: true };
}
