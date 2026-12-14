// MINI GATE: a small version of the real project's gate.
// Runs on every commit (through .githooks/pre-commit) and again on GitHub.
//
// Layer 1 (static checks): read files, check simple rules.
// Layer 2 (functional):   run the unit tests.
// Ends with exit code 0 (pass) or 1 (fail). Git and GitHub only look at that number.
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const errors = [];

// ---- Layer 1: static checks ----
if (!existsSync("index.html")) errors.push("index.html is missing");
else {
  const html = readFileSync("index.html", "utf8");
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push("index.html has no <title>");
  if (!html.includes('id="result"')) errors.push('index.html has no result box (id="result")');
}
if (!existsSync("src/math.js")) errors.push("src/math.js is missing");

if (errors.length) {
  console.error("GATE FAILED (static checks):");
  for (const e of errors) console.error("  ✗ " + e);
  process.exit(1);
}
console.log("PASS  static checks");

// ---- Layer 2: unit tests ----
try {
  execSync("npx vitest run", { stdio: "inherit" });
  console.log("PASS  unit tests");
} catch {
  console.error("GATE FAILED: unit tests failed");
  process.exit(1);
}

console.log("GATE PASSED");
process.exit(0);
