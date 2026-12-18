#!/usr/bin/env node
/**
 * METRA Source Integrity Guard (guard:sources)
 * Enforces Zero-Wikipedia policy, zero external CDNs, and mandatory standardRef metadata
 * across packages/standards-data, packages/engineering-core, and apps/web.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const SCAN_TARGETS = [
  path.join(ROOT, "packages", "standards-data", "src"),
  path.join(ROOT, "packages", "engineering-core", "src"),
  path.join(ROOT, "apps", "web", "src"),
  path.join(ROOT, "apps", "web", "public"),
  path.join(ROOT, "apps", "web", "index.html"),
];

const DATA_DIR = path.join(ROOT, "packages", "standards-data", "src");
const CORE_DIR = path.join(ROOT, "packages", "engineering-core", "src");

const FORBIDDEN_PATTERNS = [
  { name: "Wikipedia URL/Reference", regex: /wikipedia\.org/i },
  { name: "Wikimedia URL/Reference", regex: /wikimedia\.org/i },
  { name: "External Google Fonts CDN", regex: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
  {
    name: "External Public JS/CSS CDN",
    regex:
      /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh|ajax\.googleapis\.com|use\.typekit\.net|rsms\.me)/i,
  },
  {
    name: "External HTML Script/Link Asset URL",
    regex: /<(?:link|script)\b[^>]*\b(?:href|src)\s*=\s*["']https?:\/\//i,
  },
  {
    name: "External CSS @import URL",
    regex: /@import\s+(?:url\(\s*)?["']https?:\/\//i,
  },
];

const ALLOWED_EXTS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".css", ".html", ".svg"]);
const STANDARD_REF_EXPORT_RE =
  /export\s+const\s+(?:standardRef|STANDARD_REF)\b|\bdefineStandardRef\s*\(/;

function walk(target, results = []) {
  if (!fs.existsSync(target)) return results;
  const stat = fs.statSync(target);
  if (stat.isFile()) {
    if (ALLOWED_EXTS.has(path.extname(target))) {
      results.push(target);
    }
    return results;
  }

  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name.startsWith(".")) {
      continue;
    }
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (ALLOWED_EXTS.has(path.extname(entry.name))) {
      results.push(full);
    }
  }
  return results;
}

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

function checkStandardRefModules(dir, violations) {
  if (!fs.existsSync(dir)) return;

  const tsFiles = walk(dir).filter(
    (f) => f.endsWith(".ts") && !f.endsWith("index.ts") && !f.endsWith(".test.ts"),
  );
  for (const file of tsFiles) {
    const content = stripComments(fs.readFileSync(file, "utf8"));
    const rel = path.relative(ROOT, file);
    if (!STANDARD_REF_EXPORT_RE.test(content)) {
      violations.push(
        `[MISSING_STANDARD_REF] ${rel} must export standardRef / STANDARD_REF or call defineStandardRef().`,
      );
    }
  }

  const jsonFiles = walk(dir).filter((f) => f.endsWith(".json"));
  for (const file of jsonFiles) {
    const rel = path.relative(ROOT, file);
    try {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
      const ref = parsed?.standardRef ?? parsed?.STANDARD_REF;
      if (!ref || typeof ref !== "object" || ref.verifiedByTest !== true) {
        violations.push(
          `[MISSING_STANDARD_REF] ${rel} JSON dataset must declare standardRef with verifiedByTest: true.`,
        );
      }
    } catch {
      violations.push(`[INVALID_JSON] ${rel} could not be parsed as valid JSON.`);
    }
  }
}

const violations = [];
let scannedFiles = 0;

for (const target of SCAN_TARGETS) {
  const files = walk(target);
  for (const file of files) {
    scannedFiles++;
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);

    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(content)) {
        violations.push(`[FORBIDDEN] ${rel} matched "${rule.name}"`);
      }
    }
  }
}

checkStandardRefModules(path.join(DATA_DIR, "datasets"), violations);
for (const sub of ["formulas", "calculators", "converters"]) {
  checkStandardRefModules(path.join(CORE_DIR, sub), violations);
}

if (violations.length > 0) {
  console.error(`\nMETRA guard:sources FAILED with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  console.error("");
  process.exit(1);
}

console.log(
  `METRA guard:sources PASSED (${scannedFiles} files scanned; zero Wikipedia/CDN leaks; standardRef checks clean).`,
);
