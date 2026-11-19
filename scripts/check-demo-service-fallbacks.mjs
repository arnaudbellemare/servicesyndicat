import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";

const repoRoot = process.cwd();
const baselinePath = path.join(repoRoot, "demo-service-fallback-baseline.txt");
const updateBaseline = process.argv.includes("--update-baseline");

function findServiceFallbackFiles() {
  let output = "";
  try {
    output = execFileSync(
      "rg",
      ["-l", "const demo|let demo|demo[A-Z]", path.join(repoRoot, "src/services")],
      { encoding: "utf8" }
    ).trim();
  } catch (error) {
    if (error && typeof error === "object" && "status" in error && error.status === 1) {
      return [];
    }
    throw error;
  }

  if (!output) return [];

  return output
    .split("\n")
    .map((file) => path.relative(repoRoot, file))
    .sort();
}

function readBaseline() {
  if (!fs.existsSync(baselinePath)) return [];
  return fs
    .readFileSync(baselinePath, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .sort();
}

const current = findServiceFallbackFiles();

if (updateBaseline) {
  fs.writeFileSync(baselinePath, current.join("\n") + (current.length ? "\n" : ""), "utf8");
  console.log(`Updated demo service fallback baseline at ${baselinePath}`);
  process.exit(0);
}

const baseline = readBaseline();
const added = current.filter((file) => !baseline.includes(file));
const removed = baseline.filter((file) => !current.includes(file));

if (added.length || removed.length) {
  console.error("Demo service fallback check failed.");
  if (added.length) {
    console.error("\nNew service files with demo fallback patterns:");
    for (const file of added) console.error(`- ${file}`);
  }
  if (removed.length) {
    console.error("\nBaseline entries no longer present:");
    for (const file of removed) console.error(`- ${file}`);
  }
  console.error("\nRun `node scripts/check-demo-service-fallbacks.mjs --update-baseline` after reviewing changes.");
  process.exit(1);
}

console.log(`Demo service fallback check passed (${current.length} tracked).`);
