#!/usr/bin/env node

import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";
import { spawnSync } from "child_process";

const root = resolve(process.cwd());
const outDir = resolve(root, "security-artifacts");
mkdirSync(outDir, { recursive: true });

const requiredEnv = ["SUPABASE_ACCESS_TOKEN", "SUPABASE_PROJECT_REF", "SUPABASE_DB_PASSWORD"];
const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing required env vars: ${missing.join(", ")}`);
  process.exit(1);
}

const supabaseBin = process.env.SUPABASE_BIN || "supabase";
const liveDumpPath = resolve(outDir, "live-schema.sql");
const repoSnapshotPath = resolve(outDir, "repo-policies.sql");
const liveSnapshotPath = resolve(outDir, "live-policies.sql");

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    env: process.env,
    encoding: "utf8"
  });
  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    process.exit(result.status ?? 1);
  }
}

function extractPolicyStatements(sql) {
  const matches = sql.match(/(?:CREATE POLICY[\s\S]*?;|ALTER TABLE[\s\S]*?ENABLE ROW LEVEL SECURITY\s*;)/gi) ?? [];
  return matches.map((statement) => statement.replace(/\s+/g, " ").trim()).sort();
}

const migrationsDir = resolve(root, "supabase/migrations");
const localSql = existsSync(migrationsDir)
  ? readdirSync(migrationsDir)
      .filter((entry) => entry.endsWith(".sql"))
      .sort()
      .map((entry) => readFileSync(resolve(migrationsDir, entry), "utf8"))
      .join("\n")
  : "";

const repoStatements = extractPolicyStatements(localSql);
writeFileSync(repoSnapshotPath, `${repoStatements.join("\n")}\n`);

run(supabaseBin, ["link", "--project-ref", process.env.SUPABASE_PROJECT_REF, "--password", process.env.SUPABASE_DB_PASSWORD]);
run(supabaseBin, ["db", "dump", "--linked", "--schema", "public,storage", "--file", liveDumpPath]);

const liveStatements = extractPolicyStatements(readFileSync(liveDumpPath, "utf8"));
writeFileSync(liveSnapshotPath, `${liveStatements.join("\n")}\n`);

const repoSet = new Set(repoStatements);
const liveSet = new Set(liveStatements);
const repoOnly = repoStatements.filter((statement) => !liveSet.has(statement));
const liveOnly = liveStatements.filter((statement) => !repoSet.has(statement));

if (repoOnly.length || liveOnly.length) {
  console.error("Supabase policy drift detected.");
  if (repoOnly.length) {
    console.error("\nOnly in repo snapshot:");
    repoOnly.slice(0, 20).forEach((statement) => console.error(`- ${statement}`));
  }
  if (liveOnly.length) {
    console.error("\nOnly in live snapshot:");
    liveOnly.slice(0, 20).forEach((statement) => console.error(`- ${statement}`));
  }
  process.exit(1);
}

console.log("Supabase policy drift check passed.");
