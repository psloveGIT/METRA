import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CORE_DIR = path.resolve(__dirname, "..");
const MODULES_DIR = path.resolve(__dirname, "../../modules");

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, acc);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Zero-Coupling Module Registry Isolation", () => {
  it("ensures no module directly imports from any sibling module", () => {
    const moduleDirs = fs
      .readdirSync(MODULES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    expect(moduleDirs.length).toBeGreaterThan(0);

    const importRe = /(?:from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\))/g;

    for (const currentModule of moduleDirs) {
      const files = walkSourceFiles(path.join(MODULES_DIR, currentModule));
      expect(files.length).toBeGreaterThan(0);

      for (const file of files) {
        const content = fs.readFileSync(file, "utf8");
        for (const match of content.matchAll(importRe)) {
          const specifier = match[1] ?? match[2] ?? "";
          for (const sibling of moduleDirs) {
            if (sibling === currentModule) continue;
            expect(specifier.startsWith(`@modules/${sibling}`)).toBe(false);
            expect(specifier.includes(`../${sibling}`)).toBe(false);
          }
        }
      }
    }
  });

  it("ensures src/core/ never imports any module directly outside glob auto-discovery", () => {
    const coreFiles = walkSourceFiles(CORE_DIR).filter(
      (f) => !f.endsWith("isolation.test.ts") && !f.endsWith(".test.ts"),
    );
    const importRe =
      /(?:from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|import\.meta\.glob<[^>]*>\(\s*["']([^"']+)["'])/g;

    for (const file of coreFiles) {
      const content = fs.readFileSync(file, "utf8");
      const isRegistry = path.basename(file) === "moduleRegistry.ts";

      for (const match of content.matchAll(importRe)) {
        const specifier = match[1] ?? match[2] ?? match[3] ?? "";
        const targetsModules =
          specifier.startsWith("@modules/") ||
          specifier.includes("../modules/") ||
          specifier.includes("../../modules/");
        if (!targetsModules) continue;

        expect(isRegistry).toBe(true);
        expect(specifier).toBe("../../modules/*/index.ts");
      }
    }
  });

  it("forbids eager static imports of lazy standards-data subpaths inside core and module manifests", () => {
    const lazySubpaths = [
      "@metra/standards-data/unit-converter",
      "@metra/standards-data/standards-guide",
      "@metra/standards-data/materials",
      "@metra/standards-data/mechanical",
      "@metra/standards-data/instrumentation",
      "@metra/standards-data/electrical",
      "@metra/standards-data/coatings",
      "@metra/standards-data/reference-wiki",
      "@metra/standards-data/plant-equipment",
      "@metra/standards-data/process-piping",
    ];
    const staticImportRe = /(?:^|\n)\s*import(?!\s+type\b)[\s\S]*?\bfrom\s+["']([^"']+)["']/g;

    const targets = [
      ...walkSourceFiles(CORE_DIR).filter((f) => !f.endsWith(".test.ts")),
      ...fs
        .readdirSync(MODULES_DIR, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => path.join(MODULES_DIR, d.name, "index.ts"))
        .filter((f) => fs.existsSync(f)),
    ];

    for (const file of targets) {
      const content = fs.readFileSync(file, "utf8");
      for (const match of content.matchAll(staticImportRe)) {
        const specifier = match[1] ?? "";
        for (const lazySubpath of lazySubpaths) {
          expect(specifier, `Eager import of ${lazySubpath} found in ${file}`).not.toBe(
            lazySubpath,
          );
        }
      }
    }
  });

  it("forbids eager static imports of lazy AI client/UI modules outside src/core/ai", () => {
    const lazyAiSpecifiers = [
      "@core/ai/gapgptClient",
      "@core/ai/AiCopilotDrawer",
      "@core/ai/NameplateScannerTab",
      "@core/ai/AiSettingsPanel",
      "@metra/engineering-core/ai",
    ];
    const staticImportRe = /(?:^|\n)\s*import(?!\s+type\b)[\s\S]*?\bfrom\s+["']([^"']+)["']/g;
    const aiDir = path.join(CORE_DIR, "ai");

    const targets = [
      ...walkSourceFiles(CORE_DIR).filter((f) => !f.startsWith(aiDir) && !f.endsWith(".test.ts")),
      ...walkSourceFiles(MODULES_DIR).filter((f) => !f.endsWith(".test.ts")),
    ];

    for (const file of targets) {
      const content = fs.readFileSync(file, "utf8");
      for (const match of content.matchAll(staticImportRe)) {
        const specifier = match[1] ?? "";
        for (const forbidden of lazyAiSpecifiers) {
          expect(specifier, `Eager AI import ${forbidden} found in ${file}`).not.toBe(forbidden);
        }
        expect(
          /(?:^|\/)(?:gapgptClient|AiCopilotDrawer|NameplateScannerTab|AiSettingsPanel)$/.test(
            specifier,
          ),
          `Eager relative AI import ${specifier} found in ${file}`,
        ).toBe(false);
      }
    }
  });

  it("forbids eager static imports of lazy exportXlsx, exportCsv, shareQr, PwaInstallModal, MetrologicalVerificationPanel & searchEntries modules", () => {
    const staticImportRe = /(?:^|\n)\s*import(?!\s+type\b)[\s\S]*?\bfrom\s+["']([^"']+)["']/g;
    const targets = [
      ...walkSourceFiles(CORE_DIR).filter((f) => !f.endsWith(".test.ts")),
      ...walkSourceFiles(MODULES_DIR).filter((f) => !f.endsWith(".test.ts")),
    ];

    for (const file of targets) {
      const content = fs.readFileSync(file, "utf8");
      for (const match of content.matchAll(staticImportRe)) {
        const specifier = match[1] ?? "";
        expect(
          /(?:^|\/)(?:exportXlsx|exportCsv|shareQr|PwaInstallModal|quickProcessPiping|MetrologicalVerificationPanel|searchEntries)$/.test(
            specifier,
          ),
          `Eager static import of lazy module "${specifier}" found in ${file}`,
        ).toBe(false);
      }
    }
  });

  it("keeps DashboardView and all module manifests free of eager @metra/standards-data imports (A-01 / A-03)", () => {
    const manifestFiles = fs
      .readdirSync(MODULES_DIR, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(MODULES_DIR, d.name, "index.ts"))
      .filter((f) => fs.existsSync(f));
    const targets = [path.join(CORE_DIR, "shell", "DashboardView.tsx"), ...manifestFiles];
    const staticImportRe = /(?:^|\n)\s*import(?!\s+type\b)[\s\S]*?\bfrom\s+["']([^"']+)["']/g;

    for (const file of targets) {
      const content = fs.readFileSync(file, "utf8");
      for (const match of content.matchAll(staticImportRe)) {
        const specifier = match[1] ?? "";
        expect(
          specifier.startsWith("@metra/standards-data"),
          `Eager @metra/standards-data import "${specifier}" found in ${file}`,
        ).toBe(false);
      }
    }
  });
});
