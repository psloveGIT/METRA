import type { MetraModuleManifest } from "@core/registry/types";
import type { Locale, SearchEntry } from "@metra/engineering-core";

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

function buildFallbackModuleEntry(mod: MetraModuleManifest): SearchEntry {
  return {
    id: `mod-${mod.id}`,
    kind: "module",
    moduleId: mod.id,
    route: mod.route,
    code: mod.code,
    order: mod.phase * 10,
    title: mod.title,
    subtitle: mod.subtitle,
    keywords: [mod.id, mod.code, mod.route],
    standardRef: mod.standards[0],
  };
}

let cachedSearchEntries: readonly SearchEntry[] | null = null;
let inFlightSearchEntriesPromise: Promise<readonly SearchEntry[]> | null = null;

export function areAllModuleSearchEntriesCached(): boolean {
  return cachedSearchEntries !== null;
}

export async function loadAllModuleSearchEntries(): Promise<readonly SearchEntry[]> {
  if (cachedSearchEntries) {
    return cachedSearchEntries;
  }
  if (!inFlightSearchEntriesPromise) {
    inFlightSearchEntriesPromise = (async () => {
      const byId = new Map<string, SearchEntry>();
      let hadRejection = false;

      const settled = await Promise.allSettled(
        MODULE_REGISTRY.map(async (mod) => {
          const syncEntries = mod.getSearchEntries();
          const asyncEntries =
            typeof mod.loadSearchEntries === "function" ? await mod.loadSearchEntries() : [];
          return { mod, syncEntries, asyncEntries };
        }),
      );

      for (let i = 0; i < settled.length; i++) {
        const mod = MODULE_REGISTRY[i];
        const res = settled[i];
        if (!mod || !res) continue;

        if (res.status !== "fulfilled") {
          hadRejection = true;
          for (const entry of mod.getSearchEntries()) {
            byId.set(entry.id, entry);
          }
          const fallback = buildFallbackModuleEntry(mod);
          if (!byId.has(fallback.id)) {
            byId.set(fallback.id, fallback);
          }
          continue;
        }

        const mergedModEntries = [...res.value.syncEntries, ...res.value.asyncEntries];
        if (mergedModEntries.length === 0) {
          const fallback = buildFallbackModuleEntry(mod);
          byId.set(fallback.id, fallback);
        } else {
          for (const entry of mergedModEntries) {
            byId.set(entry.id, entry);
          }
        }
      }

      const merged = Object.freeze(Array.from(byId.values()));
      if (!hadRejection) {
        cachedSearchEntries = merged;
      }
      return merged;
    })().finally(() => {
      inFlightSearchEntriesPromise = null;
    });
  }
  return inFlightSearchEntriesPromise;
}

type CommandModuleManifest = MetraModuleManifest & {
  readonly resolveCommand: NonNullable<MetraModuleManifest["resolveCommand"]>;
};

export async function resolveModuleCommands(
  query: string,
  locale: Locale,
): Promise<readonly SearchEntry[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const resolvers = MODULE_REGISTRY.filter(
    (mod): mod is CommandModuleManifest => typeof mod.resolveCommand === "function",
  );
  if (resolvers.length === 0) {
    return [];
  }

  const settled = await Promise.allSettled(
    resolvers.map((mod) => mod.resolveCommand(trimmed, locale)),
  );
  const out: SearchEntry[] = [];
  for (const res of settled) {
    if (res.status !== "fulfilled" || !res.value) {
      continue;
    }
    if (Array.isArray(res.value)) {
      for (const entry of res.value) {
        if (entry) out.push(entry);
      }
    } else {
      out.push(res.value as SearchEntry);
    }
  }
  return out;
}
