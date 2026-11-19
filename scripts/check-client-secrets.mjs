#!/usr/bin/env node

import { resolve } from "path";
import { spawnSync } from "child_process";

const root = resolve(process.cwd());

const bannedPatterns = [
  { pattern: /\bVITE_SENDGRID_API_KEY\b/g, label: "VITE_SENDGRID_API_KEY" },
  { pattern: /\bVITE_SUPABASE_SERVICE_ROLE_KEY\b/g, label: "VITE_SUPABASE_SERVICE_ROLE_KEY" },
  { pattern: /\bVITE_PLAID_SECRET\b/g, label: "VITE_PLAID_SECRET" },
  { pattern: /\bVITE_STRIPE_SECRET(?:_KEY)?\b/g, label: "VITE_STRIPE_SECRET" },
  { pattern: /\bVITE_DOCUSIGN_PRIVATE_KEY\b/g, label: "VITE_DOCUSIGN_PRIVATE_KEY" },
  { pattern: /\bVITE_[A-Z0-9_]*SERVICE_ROLE[A-Z0-9_]*\b/g, label: "VITE_*SERVICE_ROLE*" }
];

const rg = spawnSync(
  "rg",
  [
    "-n",
    "--hidden",
    "VITE_|SERVICE_ROLE",
    "src",
    ".env.example",
    "docs"
  ],
  { cwd: root, encoding: "utf8" }
);

if (rg.status !== 0 && rg.status !== 1) {
  console.error(rg.stdout);
  console.error(rg.stderr);
  process.exit(rg.status ?? 1);
}

const findings = [];
const lines = rg.stdout.split("\n").filter(Boolean);

for (const entry of lines) {
  const [file, lineNo, ...rest] = entry.split(":");
  const line = rest.join(":");
  for (const { pattern, label } of bannedPatterns) {
    if (pattern.test(line)) {
      findings.push({ file, line: lineNo, label });
    }
    pattern.lastIndex = 0;
  }
}

if (findings.length > 0) {
  console.error("Client secret exposure check failed.\n");
  for (const finding of findings) {
    console.error(`- ${finding.file}:${finding.line} (${finding.label})`);
  }
  process.exit(1);
}

console.log("Client secret exposure check passed.");
