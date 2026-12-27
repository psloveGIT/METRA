import { metraDb } from "@core/db/metraDb";
import {
  type CalculationSheet,
  deduplicateBookmarksByRoute,
  type WorkbenchBookmark,
  type WorkbenchProject,
  type WorkspaceBackupPayload,
} from "@metra/engineering-core";

export type StorageResult<T> =
  { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: string };

const ACTIVE_PROJECT_KEY = "metra.workbench.activeProjectId.v1";

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "IndexedDB storage unavailable";
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

export function readActiveProjectId(): string | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const val = localStorage.getItem(ACTIVE_PROJECT_KEY);
    return val?.trim() ? val : null;
  } catch {
    return null;
  }
}

export function writeActiveProjectId(id: string | null): void {
  if (typeof localStorage === "undefined") return;
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROJECT_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROJECT_KEY);
    }
  } catch {
    // Graceful no-op in restricted/private storage modes
  }
}

export async function loadProjects(): Promise<StorageResult<WorkbenchProject[]>> {
  if (!hasIndexedDb()) return { ok: true, data: [] };
  try {
    const rows = await metraDb.projects.orderBy("updatedAt").reverse().toArray();
    const normalized = rows.map((p) => ({
      ...p,
      docStatus: p.docStatus ?? "IFA",
      revisionHistory: Array.isArray(p.revisionHistory) ? p.revisionHistory : [],
    }));
    return { ok: true, data: normalized };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function upsertProject(
  project: WorkbenchProject,
): Promise<StorageResult<WorkbenchProject>> {
  if (!hasIndexedDb()) return { ok: true, data: project };
  try {
    await metraDb.projects.put(project);
    return { ok: true, data: project };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function deleteProjectCascade(projectId: string): Promise<StorageResult<void>> {
  if (!hasIndexedDb()) return { ok: true, data: undefined };
  try {
    await metraDb.transaction("rw", metraDb.projects, metraDb.calculationSheets, async () => {
      await metraDb.calculationSheets.where("projectId").equals(projectId).delete();
      await metraDb.projects.delete(projectId);
    });
    return { ok: true, data: undefined };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function loadCalculationSheets(): Promise<StorageResult<CalculationSheet[]>> {
  if (!hasIndexedDb()) return { ok: true, data: [] };
  try {
    const rows = await metraDb.calculationSheets.toArray();
    const normalized = rows.map((s) => ({
      ...s,
      frozen: Boolean(s.frozen),
    }));
    normalized.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
    return { ok: true, data: normalized };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function upsertCalculationSheet(
  sheet: CalculationSheet,
): Promise<StorageResult<CalculationSheet>> {
  if (!hasIndexedDb()) return { ok: true, data: sheet };
  try {
    await metraDb.calculationSheets.put(sheet);
    return { ok: true, data: sheet };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function bulkUpsertCalculationSheets(
  sheets: readonly CalculationSheet[],
): Promise<StorageResult<void>> {
  if (!hasIndexedDb() || sheets.length === 0) return { ok: true, data: undefined };
  try {
    await metraDb.calculationSheets.bulkPut([...sheets]);
    return { ok: true, data: undefined };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function deleteCalculationSheet(id: string): Promise<StorageResult<void>> {
  if (!hasIndexedDb()) return { ok: true, data: undefined };
  try {
    await metraDb.calculationSheets.delete(id);
    return { ok: true, data: undefined };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function loadBookmarks(): Promise<StorageResult<WorkbenchBookmark[]>> {
  if (!hasIndexedDb()) return { ok: true, data: [] };
  try {
    const rows = await metraDb.bookmarks.orderBy("createdAt").reverse().toArray();
    return { ok: true, data: rows };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function upsertBookmark(
  bookmark: WorkbenchBookmark,
): Promise<StorageResult<WorkbenchBookmark>> {
  if (!hasIndexedDb()) return { ok: true, data: bookmark };
  try {
    await metraDb.bookmarks.put(bookmark);
    return { ok: true, data: bookmark };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function deleteBookmark(id: string): Promise<StorageResult<void>> {
  if (!hasIndexedDb()) return { ok: true, data: undefined };
  try {
    await metraDb.bookmarks.delete(id);
    return { ok: true, data: undefined };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export async function importWorkspaceData(
  payload: WorkspaceBackupPayload,
): Promise<StorageResult<{ projects: number; sheets: number; bookmarks: number }>> {
  const dedupedIncomingBookmarks = deduplicateBookmarksByRoute(payload.bookmarks);
  if (!hasIndexedDb()) {
    return {
      ok: true,
      data: {
        projects: payload.projects.length,
        sheets: payload.calculationSheets.length,
        bookmarks: dedupedIncomingBookmarks.length,
      },
    };
  }
  try {
    await metraDb.transaction(
      "rw",
      metraDb.projects,
      metraDb.calculationSheets,
      metraDb.bookmarks,
      async () => {
        if (payload.projects.length > 0) {
          await metraDb.projects.bulkPut([...payload.projects]);
        }
        if (payload.calculationSheets.length > 0) {
          await metraDb.calculationSheets.bulkPut([...payload.calculationSheets]);
        }
        if (dedupedIncomingBookmarks.length > 0) {
          const existingBookmarks = await metraDb.bookmarks.toArray();
          const mergedBookmarks = deduplicateBookmarksByRoute([
            ...existingBookmarks,
            ...dedupedIncomingBookmarks,
          ]);
          await metraDb.bookmarks.clear();
          if (mergedBookmarks.length > 0) {
            await metraDb.bookmarks.bulkPut(mergedBookmarks);
          }
        }
      },
    );
    return {
      ok: true,
      data: {
        projects: payload.projects.length,
        sheets: payload.calculationSheets.length,
        bookmarks: dedupedIncomingBookmarks.length,
      },
    };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}

export interface OfflineStorageCounts {
  readonly projects: number;
  readonly calculationSheets: number;
  readonly bookmarks: number;
  readonly conversionHistory: number;
  readonly comparisonItems: number;
}

export async function getOfflineStorageCounts(): Promise<StorageResult<OfflineStorageCounts>> {
  if (!hasIndexedDb()) {
    return {
      ok: true,
      data: {
        projects: 0,
        calculationSheets: 0,
        bookmarks: 0,
        conversionHistory: 0,
        comparisonItems: 0,
      },
    };
  }
  try {
    const [projects, calculationSheets, bookmarks, conversionHistory, comparisonItems] =
      await Promise.all([
        metraDb.projects.count(),
        metraDb.calculationSheets.count(),
        metraDb.bookmarks.count(),
        metraDb.conversionHistory.count(),
        metraDb.comparisonItems.count(),
      ]);
    return {
      ok: true,
      data: { projects, calculationSheets, bookmarks, conversionHistory, comparisonItems },
    };
  } catch (err) {
    return { ok: false, error: toErrorMessage(err) };
  }
}
