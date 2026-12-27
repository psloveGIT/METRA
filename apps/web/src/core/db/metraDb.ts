import type { ThemePreferences } from "@core/theme/types";
import type {
  AnyStandardReference,
  BilingualText,
  CalculationSheet,
  WorkbenchBookmark,
  WorkbenchProject,
} from "@metra/engineering-core";
import { Dexie, type EntityTable } from "dexie";

export interface StoredPreferenceRecord {
  readonly key: string;
  readonly value: ThemePreferences;
  readonly updatedAt: number;
}

export type BookmarkRecord = WorkbenchBookmark;

export interface ComparisonProperty {
  readonly key: string;
  readonly label: BilingualText;
  readonly value: string | BilingualText;
  readonly isCode?: boolean;
}

export interface ComparisonItemRecord {
  readonly id: string;
  readonly moduleId: string;
  readonly code?: string;
  readonly title: BilingualText;
  readonly subtitle?: BilingualText;
  readonly standardRef?: AnyStandardReference;
  readonly properties: readonly ComparisonProperty[];
  readonly addedAt: number;
}

export interface CalculationHistoryRecord {
  readonly id?: number;
  readonly moduleId: string;
  readonly summary: string;
  readonly payloadJson: string;
  readonly createdAt: number;
}

export type WorkbenchProjectRecord = WorkbenchProject;

export interface ProjectSheetRecord {
  readonly id: string;
  readonly projectId: string;
  readonly moduleId: string;
  readonly title: string;
  readonly inputsJson: string;
  readonly outputsJson: string;
  readonly createdAt: number;
}

export interface ConversionHistoryRecord {
  readonly id?: number;
  readonly quantityId: string;
  readonly inputValue: string;
  readonly fromUnitId: string;
  readonly toUnitId: string;
  readonly outputValue: string;
  readonly mode: "linear" | "absolute" | "delta";
  readonly sigFigs: number | "full";
  readonly notation: "auto" | "fixed" | "scientific";
  readonly createdAt: number;
}

export interface PinnedUnitRecord {
  readonly key: string;
  readonly quantityId: string;
  readonly unitId: string;
  readonly pinnedAt: number;
}

export interface AiMessageRecord {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly model?: string;
  readonly routeId?: string;
  readonly latencyMs?: number;
  readonly usedFallback?: boolean;
  readonly suggestedRoute?: string;
  readonly suggestedLabelFa?: string;
  readonly suggestedLabelEn?: string;
  readonly createdAt: number;
}

export class MetraDatabase extends Dexie {
  preferences!: EntityTable<StoredPreferenceRecord, "key">;
  bookmarks!: EntityTable<BookmarkRecord, "id">;
  comparisonItems!: EntityTable<ComparisonItemRecord, "id">;
  history!: EntityTable<CalculationHistoryRecord, "id">;
  projects!: EntityTable<WorkbenchProjectRecord, "id">;
  projectSheets!: EntityTable<ProjectSheetRecord, "id">;
  calculationSheets!: EntityTable<CalculationSheet, "id">;
  conversionHistory!: EntityTable<ConversionHistoryRecord, "id">;
  pinnedUnits!: EntityTable<PinnedUnitRecord, "key">;
  aiMessages!: EntityTable<AiMessageRecord, "id">;

  constructor() {
    super("metra-offline-v1");
    this.version(1).stores({
      preferences: "key, updatedAt",
      bookmarks: "id, moduleId, createdAt",
      comparisonItems: "id, moduleId, addedAt",
      history: "++id, moduleId, createdAt",
      projects: "id, updatedAt",
      projectSheets: "id, projectId, moduleId, createdAt",
    });
    this.version(2)
      .stores({
        preferences: "key, updatedAt",
        bookmarks: "id, moduleId, createdAt",
        comparisonItems: "id, moduleId, addedAt",
        history: "++id, moduleId, createdAt",
        projects: "id, updatedAt",
        projectSheets: "id, projectId, moduleId, createdAt",
      })
      .upgrade((tx) => tx.table("comparisonItems").clear());
    this.version(3).stores({
      preferences: "key, updatedAt",
      bookmarks: "id, moduleId, createdAt",
      comparisonItems: "id, moduleId, addedAt",
      history: "++id, moduleId, createdAt",
      projects: "id, updatedAt",
      projectSheets: "id, projectId, moduleId, createdAt",
      conversionHistory: "++id, quantityId, createdAt",
      pinnedUnits: "key, quantityId, pinnedAt",
    });
    this.version(4)
      .stores({
        preferences: "key, updatedAt",
        bookmarks: "id, route, moduleId, createdAt",
        comparisonItems: "id, moduleId, addedAt",
        history: "++id, moduleId, createdAt",
        projects: "id, code, updatedAt",
        projectSheets: "id, projectId, moduleId, createdAt",
        calculationSheets: "id, projectId, moduleId, order, createdAt, updatedAt",
        conversionHistory: "++id, quantityId, createdAt",
        pinnedUnits: "key, quantityId, pinnedAt",
      })
      .upgrade(async (tx) => {
        const legacyProjects = tx.table("projects");
        await legacyProjects.toCollection().modify((record: Record<string, unknown>) => {
          if (typeof record.title !== "string") {
            const legacyName =
              typeof record.name === "string" ? record.name : "Engineering Project";
            record.title = legacyName;
          }
          if (typeof record.notes !== "string") {
            record.notes = typeof record.description === "string" ? record.description : "";
          }
          if (typeof record.code !== "string" || !record.code.trim()) {
            const shortId =
              typeof record.id === "string" ? record.id.slice(0, 6).toUpperCase() : "001";
            record.code = `MTR-PRJ-${shortId}`;
          }
          if (typeof record.client !== "string") record.client = "";
          if (typeof record.discipline !== "string") record.discipline = "multi-discipline";
          if (typeof record.engineer !== "string") record.engineer = "";
          if (typeof record.revision !== "string" || !record.revision.trim()) {
            record.revision = "Rev. 0";
          }
        });
      });
    this.version(5).stores({
      preferences: "key, updatedAt",
      bookmarks: "id, route, moduleId, createdAt",
      comparisonItems: "id, moduleId, addedAt",
      history: "++id, moduleId, createdAt",
      projects: "id, code, updatedAt",
      projectSheets: "id, projectId, moduleId, createdAt",
      calculationSheets: "id, projectId, moduleId, order, createdAt, updatedAt",
      conversionHistory: "++id, quantityId, createdAt",
      pinnedUnits: "key, quantityId, pinnedAt",
      aiMessages: "id, createdAt",
    });
  }
}

export const metraDb = new MetraDatabase();

export async function loadPreference(key: string): Promise<ThemePreferences | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const record = await metraDb.preferences.get(key);
    return record?.value ?? null;
  } catch {
    return null;
  }
}

export async function savePreference(key: string, value: ThemePreferences): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    await metraDb.preferences.put({
      key,
      value,
      updatedAt: Date.now(),
    });
  } catch {
    // Graceful no-op when browser storage is restricted
  }
}

export async function loadComparisonItems(): Promise<ComparisonItemRecord[]> {
  if (typeof indexedDB === "undefined") return [];
  try {
    const rows = await metraDb.comparisonItems.orderBy("addedAt").toArray();
    return rows.filter((item) => Array.isArray(item.properties));
  } catch {
    return [];
  }
}

export async function persistComparisonItems(
  items: readonly ComparisonItemRecord[],
): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    await metraDb.transaction("rw", metraDb.comparisonItems, async () => {
      await metraDb.comparisonItems.clear();
      if (items.length > 0) {
        await metraDb.comparisonItems.bulkPut([...items]);
      }
    });
  } catch {
    // Graceful no-op when IndexedDB is unavailable
  }
}
