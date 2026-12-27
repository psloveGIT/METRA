import { type AiMessageRecord, metraDb } from "@core/db/metraDb";

export const AI_SETTINGS_KEY = "metra.ai.settings.v1";
export const AI_SESSION_KEY = "metra.ai.apikey.session.v1";
export const AI_LOCAL_KEY = "metra.ai.apikey.local.v1";
export const AI_SETTINGS_CHANGED_EVENT = "metra:ai-settings-changed";
export const MAX_AI_MESSAGES = 50;

export interface AiStoredSettings {
  readonly baseUrl: string;
  readonly iranFallbackBaseUrl: string;
  readonly enableIranFallback: boolean;
  readonly iranResilienceMode: boolean;
  readonly rememberKeyOnDevice: boolean;
  readonly copilotMode: "fast" | "iran" | "deep";
  readonly visionMode: "routine" | "heavy";
}

export const DEFAULT_AI_SETTINGS: AiStoredSettings = {
  baseUrl: "https://api.gapgpt.app/v1",
  iranFallbackBaseUrl: "https://api.gapgpt.ir/v1",
  enableIranFallback: true,
  iranResilienceMode: false,
  rememberKeyOnDevice: false,
  copilotMode: "fast",
  visionMode: "routine",
};

export function notifyAiSettingsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AI_SETTINGS_CHANGED_EVENT));
  }
}

export function readAiSettings(): AiStoredSettings {
  if (typeof localStorage === "undefined") {
    return DEFAULT_AI_SETTINGS;
  }
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return DEFAULT_AI_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AiStoredSettings>;
    const copilotMode =
      parsed.copilotMode === "fast" ||
      parsed.copilotMode === "iran" ||
      parsed.copilotMode === "deep"
        ? parsed.copilotMode
        : DEFAULT_AI_SETTINGS.copilotMode;
    const visionMode =
      parsed.visionMode === "routine" || parsed.visionMode === "heavy"
        ? parsed.visionMode
        : DEFAULT_AI_SETTINGS.visionMode;
    return {
      baseUrl:
        typeof parsed.baseUrl === "string" && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim()
          : DEFAULT_AI_SETTINGS.baseUrl,
      iranFallbackBaseUrl:
        typeof parsed.iranFallbackBaseUrl === "string"
          ? parsed.iranFallbackBaseUrl.trim()
          : DEFAULT_AI_SETTINGS.iranFallbackBaseUrl,
      enableIranFallback:
        typeof parsed.enableIranFallback === "boolean"
          ? parsed.enableIranFallback
          : DEFAULT_AI_SETTINGS.enableIranFallback,
      iranResilienceMode:
        typeof parsed.iranResilienceMode === "boolean"
          ? parsed.iranResilienceMode
          : DEFAULT_AI_SETTINGS.iranResilienceMode,
      rememberKeyOnDevice:
        typeof parsed.rememberKeyOnDevice === "boolean"
          ? parsed.rememberKeyOnDevice
          : DEFAULT_AI_SETTINGS.rememberKeyOnDevice,
      copilotMode,
      visionMode,
    };
  } catch {
    return DEFAULT_AI_SETTINGS;
  }
}

export function writeAiSettings(patch: Partial<AiStoredSettings>): AiStoredSettings {
  const next: AiStoredSettings = {
    ...readAiSettings(),
    ...patch,
  };
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / restricted storage
    }
  }
  notifyAiSettingsChanged();
  return next;
}

export function readStoredApiKey(): string {
  try {
    if (typeof sessionStorage !== "undefined") {
      const sessionVal = sessionStorage.getItem(AI_SESSION_KEY);
      if (sessionVal?.trim()) return sessionVal.trim();
    }
  } catch {
    // Ignore restricted sessionStorage
  }
  try {
    if (typeof localStorage !== "undefined") {
      const localVal = localStorage.getItem(AI_LOCAL_KEY);
      if (localVal?.trim()) return localVal.trim();
    }
  } catch {
    // Ignore restricted localStorage
  }
  return "";
}

export function hasStoredApiKey(): boolean {
  return readStoredApiKey().length > 0;
}

export function writeStoredApiKey(apiKey: string, rememberOnDevice: boolean): void {
  const trimmed = apiKey.trim();
  try {
    if (typeof sessionStorage !== "undefined") {
      if (!trimmed || rememberOnDevice) {
        sessionStorage.removeItem(AI_SESSION_KEY);
      } else {
        sessionStorage.setItem(AI_SESSION_KEY, trimmed);
      }
    }
  } catch {
    // Ignore restricted sessionStorage
  }
  try {
    if (typeof localStorage !== "undefined") {
      if (!trimmed || !rememberOnDevice) {
        localStorage.removeItem(AI_LOCAL_KEY);
      } else {
        localStorage.setItem(AI_LOCAL_KEY, trimmed);
      }
    }
  } catch {
    // Ignore restricted localStorage
  }
  notifyAiSettingsChanged();
}

export function clearStoredApiKey(): void {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(AI_SESSION_KEY);
    }
  } catch {
    // Ignore restricted sessionStorage
  }
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(AI_LOCAL_KEY);
    }
  } catch {
    // Ignore restricted localStorage
  }
  notifyAiSettingsChanged();
}

export async function loadAiMessages(): Promise<AiMessageRecord[]> {
  if (typeof indexedDB === "undefined") return [];
  try {
    const rows = await metraDb.aiMessages.orderBy("createdAt").toArray();
    return rows.slice(-MAX_AI_MESSAGES);
  } catch {
    return [];
  }
}

export interface AiStorageResult<T> {
  readonly ok: boolean;
  readonly data: T;
  readonly error?: string;
}

export async function appendAiMessages(
  messages: readonly AiMessageRecord[],
): Promise<AiStorageResult<AiMessageRecord[]>> {
  if (messages.length === 0) return { ok: true, data: await loadAiMessages() };
  if (typeof indexedDB === "undefined") {
    return {
      ok: false,
      data: [...messages].slice(-MAX_AI_MESSAGES),
      error: "IndexedDB unavailable",
    };
  }
  try {
    await metraDb.transaction("rw", metraDb.aiMessages, async () => {
      await metraDb.aiMessages.bulkPut([...messages]);
      const all = await metraDb.aiMessages.orderBy("createdAt").toArray();
      if (all.length > MAX_AI_MESSAGES) {
        const excessIds = all.slice(0, all.length - MAX_AI_MESSAGES).map((m) => m.id);
        await metraDb.aiMessages.bulkDelete(excessIds);
      }
    });
    const rows = await metraDb.aiMessages.orderBy("createdAt").toArray();
    return { ok: true, data: rows.slice(-MAX_AI_MESSAGES) };
  } catch (err) {
    return {
      ok: false,
      data: [...messages].slice(-MAX_AI_MESSAGES),
      error: err instanceof Error ? err.message : "IndexedDB storage unavailable",
    };
  }
}

export async function clearAiMessages(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    await metraDb.aiMessages.clear();
  } catch {
    // Ignore unavailable IndexedDB
  }
}
