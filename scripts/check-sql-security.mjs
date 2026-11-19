#!/usr/bin/env node

import { readFileSync, readdirSync, existsSync } from "fs";
import { resolve } from "path";

const root = resolve(process.cwd());
const migrationsDir = resolve(root, "supabase/migrations");
const targets = existsSync(migrationsDir)
  ? readdirSync(migrationsDir)
      .filter((entry) => entry.endsWith(".sql"))
      .map((entry) => resolve(migrationsDir, entry))
  : [];

const dangerousPatterns = [
  { pattern: /USING\s*\(\s*true\s*\)/gi, label: "USING (true)" },
  { pattern: /WITH\s+CHECK\s*\(\s*true\s*\)/gi, label: "WITH CHECK (true)" },
  { pattern: /auth\.role\(\)\s*=\s*'authenticated'/gi, label: "auth.role() = 'authenticated'" }
];

const findings = [];

for (const file of targets) {
  const content = readFileSync(file, "utf8");
  for (const { pattern, label } of dangerousPatterns) {
    for (const match of content.matchAll(pattern)) {
      const line = content.slice(0, match.index).split("\n").length;
      findings.push({ file, line, label });
    }
  }
}

if (findings.length > 0) {
  console.error("Security SQL check failed.\n");
  for (const finding of findings) {
    console.error(`- ${finding.label}: ${finding.file}:${finding.line}`);
  }
  process.exit(1);
}

console.log("Security SQL check passed.");
