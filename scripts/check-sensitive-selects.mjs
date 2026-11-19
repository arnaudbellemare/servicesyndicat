#!/usr/bin/env node

import { readdirSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

const root = resolve(process.cwd());
const servicesDir = resolve(root, "src/services");
const baselinePath = resolve(root, "security-sensitive-select-baseline.txt");
const updateBaseline = process.argv.includes("--update-baseline");

const sensitiveTables = new Set([
  "profiles",
  "tenants",
  "tenant_documents",
  "pre_authorized_payment_methods",
  "grievances",
  "grievance_attachments",
  "grievance_tasks",
  "requests",
  "condo_fees",
  "unit_charges",
  "documents",
  "meetings",
  "assemblies",
  "announcements",
  "cross_portal_notifications",
  "notifications",
  "dues"
]);

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(path));
    } else if (entry.isFile() && path.endsWith(".ts")) {
      files.push(path);
    }
  }
  return files;
}

function normalizeLine(line) {
  return line.replace(/\s+/g, " ").trim();
}

const findings = [];

for (const file of walk(servicesDir)) {
  const lines = readFileSync(file, "utf8").split("\n");
  for (let idx = 0; idx < lines.length; idx += 1) {
    const current = normalizeLine(lines[idx]);
    const next = normalizeLine(lines[idx + 1] ?? "");
    const tableMatch = current.match(/\.from\((['"])([^'"]+)\1\)/);
    const selectStar = current.includes('.select("*")') || current.includes(".select('*')") || next.includes('.select("*")') || next.includes(".select('*')");
    if (!tableMatch || !selectStar) continue;
    const table = tableMatch[2];
    if (!sensitiveTables.has(table)) continue;
    findings.push(`${file.replace(`${root}/`, "")}:${idx + 1}:${table}`);
  }
}

findings.sort();

if (updateBaseline) {
  writeFileSync(baselinePath, `${findings.join("\n")}\n`);
  console.log(`Updated baseline at ${baselinePath}`);
  process.exit(0);
}

const baseline = readFileSync(baselinePath, "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean)
  .sort();

const baselineSet = new Set(baseline);
const currentSet = new Set(findings);

const added = findings.filter((entry) => !baselineSet.has(entry));
const removed = baseline.filter((entry) => !currentSet.has(entry));

if (added.length || removed.length) {
  console.error("Sensitive select-star check failed.\n");
  if (added.length) {
    console.error("New sensitive select-star usages:");
    added.forEach((entry) => console.error(`- ${entry}`));
  }
  if (removed.length) {
    console.error("\nBaseline entries no longer present:");
    removed.forEach((entry) => console.error(`- ${entry}`));
    console.error("\nRun `node scripts/check-sensitive-selects.mjs --update-baseline` after reviewing removals.");
  }
  process.exit(1);
}

console.log(`Sensitive select-star check passed (${findings.length} tracked).`);
