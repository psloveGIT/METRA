import { type ConversionHistoryRecord, metraDb, type PinnedUnitRecord } from "@core/db/metraDb";

export interface StorageResult<T> {
  readonly ok: boolean;
  readonly data: T;
}

export function makePinnedUnitKey(quantityId: string, unitId: string): string {
  return `${quantityId}:${unitId}`;
}

export async function loadConversionHistory(
  limit = 50,
): Promise<StorageResult<ConversionHistoryRecord[]>> {
  if (typeof indexedDB === "undefined") {
    return { ok: false, data: [] };
  }
  try {
    const data = await metraDb.conversionHistory
      .orderBy("createdAt")
      .reverse()
      .limit(limit)
      .toArray();
    return { ok: true, data };
  } catch {
    return { ok: false, data: [] };
  }
}

export async function saveConversionHistory(
  entry: Omit<ConversionHistoryRecord, "id" | "createdAt">,
  maxEntries = 50,
): Promise<StorageResult<ConversionHistoryRecord[]>> {
  if (typeof indexedDB === "undefined") {
    return { ok: false, data: [] };
  }
  try {
    const now = Date.now();
    await metraDb.transaction("rw", metraDb.conversionHistory, async () => {
      const latest = await metraDb.conversionHistory.orderBy("createdAt").reverse().first();
      const isDuplicate =
        latest !== undefined &&
        latest.quantityId === entry.quantityId &&
        latest.inputValue === entry.inputValue &&
        latest.fromUnitId === entry.fromUnitId &&
        latest.toUnitId === entry.toUnitId &&
        latest.mode === entry.mode &&
        latest.sigFigs === entry.sigFigs &&
        latest.notation === entry.notation;

      if (isDuplicate && latest.id !== undefined) {
        await metraDb.conversionHistory.update(latest.id, { createdAt: now });
      } else {
        await metraDb.conversionHistory.add({
          ...entry,
          createdAt: now,
        });
      }

      const total = await metraDb.conversionHistory.count();
      if (total > maxEntries) {
        const excess = total - maxEntries;
        const oldestKeys = await metraDb.conversionHistory
          .orderBy("createdAt")
          .limit(excess)
          .primaryKeys();
        await metraDb.conversionHistory.bulkDelete(oldestKeys);
      }
    });
    return await loadConversionHistory(maxEntries);
  } catch {
    return { ok: false, data: [] };
  }
}

export async function deleteConversionHistoryItem(
  id: number,
): Promise<StorageResult<ConversionHistoryRecord[]>> {
  if (typeof indexedDB === "undefined") {
    return { ok: false, data: [] };
  }
  try {
    await metraDb.conversionHistory.delete(id);
    return await loadConversionHistory();
  } catch {
    return { ok: false, data: [] };
  }
}

export async function clearConversionHistory(): Promise<boolean> {
  if (typeof indexedDB === "undefined") {
    return false;
  }
  try {
    await metraDb.conversionHistory.clear();
    return true;
  } catch {
    return false;
  }
}

export async function loadPinnedUnits(): Promise<StorageResult<PinnedUnitRecord[]>> {
  if (typeof indexedDB === "undefined") {
    return { ok: false, data: [] };
  }
  try {
    const data = await metraDb.pinnedUnits.orderBy("pinnedAt").toArray();
    return { ok: true, data };
  } catch {
    return { ok: false, data: [] };
  }
}

export async function togglePinnedUnit(
  quantityId: string,
  unitId: string,
): Promise<{ readonly ok: boolean; readonly pinned: boolean }> {
  if (typeof indexedDB === "undefined") {
    return { ok: false, pinned: false };
  }
  const key = makePinnedUnitKey(quantityId, unitId);
  try {
    const existing = await metraDb.pinnedUnits.get(key);
    if (existing) {
      await metraDb.pinnedUnits.delete(key);
      return { ok: true, pinned: false };
    }
    await metraDb.pinnedUnits.put({
      key,
      quantityId,
      unitId,
      pinnedAt: Date.now(),
    });
    return { ok: true, pinned: true };
  } catch {
    return { ok: false, pinned: false };
  }
}
