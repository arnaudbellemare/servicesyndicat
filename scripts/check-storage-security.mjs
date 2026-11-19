#!/usr/bin/env node

import { readFileSync, readdirSync, existsSync } from "fs";
import { resolve } from "path";

const root = resolve(process.cwd());
const privateBuckets = ["tenant-documents", "grievance-attachments"];
const targets = [resolve(root, "src/services/storageService.ts")];
const migrationsDir = resolve(root, "supabase/migrations");

if (existsSync(migrationsDir)) {
  for (const entry of readdirSync(migrationsDir)) {
    if (entry.endsWith(".sql")) targets.push(resolve(migrationsDir, entry));
  }
}

const findings = [];

for (const file of targets) {
  const content = readFileSync(file, "utf8");
  const lines = content.split("\n");

  lines.forEach((line, idx) => {
    if (line.includes("getPublicUrl(")) {
      findings.push({ file, line: idx + 1, label: "getPublicUrl usage" });
    }
    if (line.includes("TO public")) {
      findings.push({ file, line: idx + 1, label: "public storage policy" });
    }
  });

  for (const bucket of privateBuckets) {
    lines.forEach((line, idx) => {
      if (line.includes(`'${bucket}'`) && line.includes("true")) {
        findings.push({ file, line: idx + 1, label: `public bucket ${bucket}` });
      }
    });
  }
}

if (findings.length > 0) {
  console.error("Storage security check failed.\n");
  for (const finding of findings) {
    console.error(`- ${finding.label}: ${finding.file}:${finding.line}`);
  }
  process.exit(1);
}

console.log("Storage security check passed.");
