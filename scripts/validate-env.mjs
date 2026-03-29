#!/usr/bin/env node
/**
 * Validates required public env vars for production-style builds.
 * Usage: node scripts/validate-env.mjs [--strict]
 * Loads .env, .env.local, .env.production, .env.production.local (first pass merge).
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const strict = process.argv.includes("--strict");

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

const errors = [];
const warnings = [];

function val(k) {
  const v = merged[k];
  return typeof v === "string" ? v.trim() : "";
}

const url = val("VITE_SUPABASE_URL") || val("NEXT_PUBLIC_SUPABASE_URL");
const anon = val("VITE_SUPABASE_ANON_KEY") || val("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const site =
  val("VITE_PUBLIC_SITE_URL") ||
  val("VITE_SITE_URL") ||
  val("VITE_SERVICE_PORTAL_URL");

if (!url) errors.push("Missing VITE_SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL).");
if (!anon) errors.push("Missing VITE_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY).");

if (strict) {
  if (!site)
    errors.push(
      "Strict: set VITE_PUBLIC_SITE_URL or VITE_SITE_URL (or VITE_SERVICE_PORTAL_URL) for auth redirects."
    );
  if (!val("VITE_MANAGER_PORTAL_URL"))
    warnings.push("Strict: VITE_MANAGER_PORTAL_URL unset — cross-portal manager links disabled.");
}

const forbiddenKey = (k) =>
  /SERVICE_ROLE|SECRET_KEY|sb_secret|POSTGRES_PASSWORD|SUPABASE_JWT_SECRET/i.test(k);

for (const k of Object.keys(merged)) {
  if (!k.startsWith("VITE_") && !k.startsWith("NEXT_PUBLIC_")) continue;
  if (forbiddenKey(k)) {
    errors.push(`Forbidden env key name ${k} — never expose service role or DB secrets in public env.`);
  }
}

if (anon && /service_role/i.test(anon)) {
  errors.push("Anon key value must not be a service_role JWT.");
}

for (const w of warnings) console.warn("WARN:", w);
if (errors.length) {
  console.error("validate-env failed:");
  for (const e of errors) console.error(" ", e);
  process.exit(1);
}

console.log("validate-env: OK", strict ? "(strict)" : "");
