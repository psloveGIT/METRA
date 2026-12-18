import type { MetraModuleManifest } from "@core/registry/types";
import type { SearchEntry } from "@metra/engineering-core";

function isModuleManifest(value: unknown): value is MetraModuleManifest {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<MetraModuleManifest>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.code === "string" &&
    typeof candidate.route === "string" &&
    typeof candidate.phase === "number" &&
    typeof candidate.getSearchEntries === "function" &&
    Array.isArray(candidate.standards) &&
    candidate.component !== undefined
  );
}

const discoveredModules = import.meta.glob<Record<string, unknown>>("../../modules/*/index.ts", {
  eager: true,
});

const loadedManifests: MetraModuleManifest[] = [];
for (const modExports of Object.values(discoveredModules)) {
  for (const exportedValue of Object.values(modExports)) {
    if (isModuleManifest(exportedValue)) {
      loadedManifests.push(exportedValue);
    }
  }
}

loadedManifests.sort(
  (a, b) => a.phase - b.phase || a.code.localeCompare(b.code) || a.id.localeCompare(b.id),
);

export const MODULE_REGISTRY: readonly MetraModuleManifest[] = Object.freeze(loadedManifests);

export function getModuleById(id: string): MetraModuleManifest | undefined {
  return MODULE_REGISTRY.find((mod) => mod.id === id);
}

export function getModuleByRoute(route: string): MetraModuleManifest | undefined {
  return MODULE_REGISTRY.find((mod) => mod.route === route);
}

export function getAllModuleSearchEntries(): readonly SearchEntry[] {
  return MODULE_REGISTRY.flatMap((mod) => mod.getSearchEntries());
}
