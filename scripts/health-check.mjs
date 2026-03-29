#!/usr/bin/env node
/**
 * Lightweight Supabase reachability check (staging/prod CI).
 * Usage: node scripts/health-check.mjs
 * Uses same env loading as validate-env (inherit process.env or .env files).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();

function parseEnvFile(path) {
  if (!existsSync(path)) return {};
  const out = {};
  const text = readFileSync(path, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const merged = {
  ...parseEnvFile(resolve(root, ".env")),
  ...parseEnvFile(resolve(root, ".env.local")),
  ...parseEnvFile(resolve(root, ".env.production")),
  ...parseEnvFile(resolve(root, ".env.production.local")),
  ...process.env,
};

const url = (merged.VITE_SUPABASE_URL || merged.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const anon = merged.VITE_SUPABASE_ANON_KEY || merged.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!url || !anon) {
  console.error("health-check: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or NEXT_PUBLIC_*).");
  process.exit(1);
}

const healthUrl = `${url}/auth/v1/health`;
const res = await fetch(healthUrl, { method: "GET" });
const text = await res.text();
if (!res.ok) {
  console.error("health-check: auth health failed", res.status, text.slice(0, 200));
  process.exit(1);
}

console.log("health-check: OK", healthUrl);
