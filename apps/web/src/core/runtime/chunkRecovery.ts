export const CHUNK_RELOAD_STORAGE_KEY = "metra.chunk-reload-ts.v1";
export const CHUNK_RELOAD_COOLDOWN_MS = 30_000;

const STALE_CHUNK_PATTERNS = [
  "chunkloaderror",
  "failed to fetch dynamically imported module",
  "error loading dynamically imported module",
  "importing a module script failed",
  "unable to preload css",
  "loading chunk",
  "loading css chunk",
] as const;

export function isStaleChunkError(error: unknown): boolean {
  if (!error) {
    return false;
  }

  if (typeof error === "string") {
    const normalized = error.toLowerCase();
    return STALE_CHUNK_PATTERNS.some((pattern) => normalized.includes(pattern));
  }

  if (typeof error !== "object") {
    return false;
  }

  const record = error as { name?: unknown; message?: unknown; payload?: unknown };
  if (typeof record.name === "string" && record.name.toLowerCase() === "chunkloaderror") {
    return true;
  }
  if (typeof record.message === "string" && isStaleChunkError(record.message)) {
    return true;
  }
  if (record.payload !== undefined && record.payload !== error) {
    return isStaleChunkError(record.payload);
  }
  return false;
}

export interface ChunkReloadOptions {
  readonly now?: () => number;
  readonly storage?: Pick<Storage, "getItem" | "setItem"> | null;
  readonly reload?: () => void;
}

function resolveSessionStorage(): Pick<Storage, "getItem" | "setItem" | "removeItem"> | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function attemptStaleChunkReload(options?: ChunkReloadOptions): boolean {
  const storage =
    options && "storage" in options ? (options.storage ?? null) : resolveSessionStorage();
  if (!storage) {
    return false;
  }

  const currentNow = options?.now ? options.now() : Date.now();
  try {
    const rawLast = storage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    if (rawLast !== null) {
      const lastTs = Number.parseInt(rawLast, 10);
      if (
        Number.isFinite(lastTs) &&
        currentNow >= lastTs &&
        currentNow - lastTs < CHUNK_RELOAD_COOLDOWN_MS
      ) {
        return false;
      }
    }
    storage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(currentNow));
  } catch {
    return false;
  }

  if (options?.reload) {
    options.reload();
  } else if (typeof window !== "undefined") {
    window.location.reload();
  }
  return true;
}

export interface InstallChunkRecoveryOptions extends ChunkReloadOptions {
  readonly target?: Pick<EventTarget, "addEventListener" | "removeEventListener"> | null;
}

export function installStaleChunkRecovery(options?: InstallChunkRecoveryOptions): () => void {
  const target =
    options && "target" in options
      ? (options.target ?? null)
      : typeof window !== "undefined"
        ? window
        : null;

  if (!target) {
    return () => {};
  }

  const onPreloadError = (event: Event): void => {
    if (attemptStaleChunkReload(options)) {
      event.preventDefault();
    }
  };

  const onUnhandledRejection = (event: Event): void => {
    const reason = (event as { reason?: unknown }).reason;
    if (isStaleChunkError(reason) && attemptStaleChunkReload(options)) {
      event.preventDefault();
    }
  };

  const onError = (event: Event): void => {
    const errEvent = event as { error?: unknown; message?: unknown };
    if (isStaleChunkError(errEvent.error ?? errEvent.message) && attemptStaleChunkReload(options)) {
      event.preventDefault();
    }
  };

  target.addEventListener("vite:preloadError", onPreloadError);
  target.addEventListener("unhandledrejection", onUnhandledRejection);
  target.addEventListener("error", onError);

  return () => {
    target.removeEventListener("vite:preloadError", onPreloadError);
    target.removeEventListener("unhandledrejection", onUnhandledRejection);
    target.removeEventListener("error", onError);
  };
}

export interface ResetCacheOptions {
  readonly storage?: Pick<Storage, "removeItem"> | null;
  readonly serviceWorker?: Pick<ServiceWorkerContainer, "getRegistrations"> | null;
  readonly cacheStorage?: Pick<CacheStorage, "keys" | "delete"> | null;
  readonly reload?: () => void;
}

export async function resetCacheAndReload(options?: ResetCacheOptions): Promise<void> {
  const storage =
    options && "storage" in options ? (options.storage ?? null) : resolveSessionStorage();
  try {
    storage?.removeItem(CHUNK_RELOAD_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }

  const serviceWorker =
    options && "serviceWorker" in options
      ? (options.serviceWorker ?? null)
      : typeof navigator !== "undefined" && "serviceWorker" in navigator
        ? navigator.serviceWorker
        : null;

  if (serviceWorker) {
    try {
      const registrations = await serviceWorker.getRegistrations();
      await Promise.allSettled(registrations.map((registration) => registration.unregister()));
    } catch {
      // Never block reload if serviceWorker cleanup fails
    }
  }

  const cacheStorage =
    options && "cacheStorage" in options
      ? (options.cacheStorage ?? null)
      : typeof caches !== "undefined"
        ? caches
        : null;

  if (cacheStorage) {
    try {
      const keys = await cacheStorage.keys();
      await Promise.allSettled(keys.map((key) => cacheStorage.delete(key)));
    } catch {
      // Never block reload if cacheStorage cleanup fails
    }
  }

  if (options?.reload) {
    options.reload();
  } else if (typeof window !== "undefined") {
    window.location.reload();
  }
}
