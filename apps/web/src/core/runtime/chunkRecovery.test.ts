import { describe, expect, it, vi } from "vitest";
import {
  attemptStaleChunkReload,
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_STORAGE_KEY,
  installStaleChunkRecovery,
  isStaleChunkError,
  resetCacheAndReload,
} from "./chunkRecovery";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe("chunkRecovery", () => {
  it("detects stale chunk and dynamic import errors across browsers and Vite payloads", () => {
    expect(
      isStaleChunkError(
        new TypeError("Failed to fetch dynamically imported module: /assets/abc.js"),
      ),
    ).toBe(true);
    expect(isStaleChunkError(new Error("error loading dynamically imported module"))).toBe(true);
    expect(isStaleChunkError(new Error("Importing a module script failed."))).toBe(true);
    expect(isStaleChunkError(new Error("Unable to preload CSS for /assets/style.css"))).toBe(true);
    expect(isStaleChunkError({ name: "ChunkLoadError", message: "Loading chunk 12 failed" })).toBe(
      true,
    );
    expect(isStaleChunkError("Loading CSS chunk 4 failed")).toBe(true);
    expect(
      isStaleChunkError({
        payload: new Error("Failed to fetch dynamically imported module"),
      }),
    ).toBe(true);

    expect(isStaleChunkError(new Error("Division by zero"))).toBe(false);
    expect(isStaleChunkError(null)).toBe(false);
    expect(isStaleChunkError(undefined)).toBe(false);
    expect(isStaleChunkError(42)).toBe(false);
  });

  it("enforces a single reload per 30-second cooldown and fails safely without storage", () => {
    const storage = createMemoryStorage();
    const reload = vi.fn();
    let clock = 1_000_000;
    const now = () => clock;

    // First stale-chunk error triggers reload and records timestamp
    expect(attemptStaleChunkReload({ now, storage, reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(storage.getItem(CHUNK_RELOAD_STORAGE_KEY)).toBe("1000000");

    // Repeated failure within 30s is suppressed
    clock += 10_000;
    expect(attemptStaleChunkReload({ now, storage, reload })).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    // After 30s cooldown, reload is allowed again
    clock += CHUNK_RELOAD_COOLDOWN_MS;
    expect(attemptStaleChunkReload({ now, storage, reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);

    // Missing or throwing storage never auto-reloads
    expect(attemptStaleChunkReload({ now, storage: null, reload })).toBe(false);
    expect(
      attemptStaleChunkReload({
        now,
        storage: {
          getItem: () => {
            throw new Error("SecurityError");
          },
          setItem: () => {
            throw new Error("SecurityError");
          },
        },
        reload,
      }),
    ).toBe(false);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("handles vite:preloadError, unhandledrejection, unrelated error, and cleanup", () => {
    const target = new EventTarget();
    const storage = createMemoryStorage();
    const reload = vi.fn();
    let clock = 5_000;
    const cleanup = installStaleChunkRecovery({
      target,
      storage,
      reload,
      now: () => clock,
    });

    // First cancelable vite:preloadError reloads and prevents default
    const preload1 = new Event("vite:preloadError", { cancelable: true });
    target.dispatchEvent(preload1);
    expect(preload1.defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);

    // Second vite:preloadError inside cooldown does NOT prevent default so ErrorBoundary catches it
    clock += 5_000;
    const preload2 = new Event("vite:preloadError", { cancelable: true });
    target.dispatchEvent(preload2);
    expect(preload2.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    // After cooldown, unhandledrejection with stale-chunk error triggers reload
    clock += CHUNK_RELOAD_COOLDOWN_MS;
    const rej = new Event("unhandledrejection", { cancelable: true });
    Object.defineProperty(rej, "reason", {
      value: new Error("Failed to fetch dynamically imported module"),
    });
    target.dispatchEvent(rej);
    expect(rej.defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);

    // Unrelated error event is ignored
    clock += CHUNK_RELOAD_COOLDOWN_MS;
    const otherErr = new Event("error", { cancelable: true });
    Object.defineProperty(otherErr, "error", { value: new Error("ReferenceError: x") });
    target.dispatchEvent(otherErr);
    expect(otherErr.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(2);

    // Cleanup removes all listeners
    cleanup();
    clock += CHUNK_RELOAD_COOLDOWN_MS;
    const preloadAfterCleanup = new Event("vite:preloadError", { cancelable: true });
    target.dispatchEvent(preloadAfterCleanup);
    expect(preloadAfterCleanup.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("clears cooldown key, unregisters SWs, deletes Cache Storage entries, and reloads", async () => {
    const storage = createMemoryStorage();
    storage.setItem(CHUNK_RELOAD_STORAGE_KEY, "12345");
    const unregisterOk = vi.fn().mockResolvedValue(true);
    const unregisterFail = vi.fn().mockRejectedValue(new Error("SW unregister failed"));
    const deleteCache = vi.fn((key: string) =>
      key === "broken-cache" ? Promise.reject(new Error("delete failed")) : Promise.resolve(true),
    );
    const reload = vi.fn();

    await resetCacheAndReload({
      storage,
      serviceWorker: {
        getRegistrations: vi
          .fn()
          .mockResolvedValue([
            { unregister: unregisterOk },
            { unregister: unregisterFail },
          ] as unknown as readonly ServiceWorkerRegistration[]),
      },
      cacheStorage: {
        keys: vi.fn().mockResolvedValue(["workbox-precache-v2", "broken-cache"]),
        delete: deleteCache,
      },
      reload,
    });

    expect(storage.getItem(CHUNK_RELOAD_STORAGE_KEY)).toBeNull();
    expect(unregisterOk).toHaveBeenCalledTimes(1);
    expect(unregisterFail).toHaveBeenCalledTimes(1);
    expect(deleteCache).toHaveBeenCalledWith("workbox-precache-v2");
    expect(deleteCache).toHaveBeenCalledWith("broken-cache");
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
