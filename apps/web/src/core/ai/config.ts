export type AiRouteId =
  | "copilot_default"
  | "health_check_and_json"
  | "iran_backup_and_light"
  | "formal_qa_writer"
  | "deep_reasoning"
  | "vision_routine"
  | "vision_heavy_ocr"
  | "stt_voice";

export type AiCopilotMode = "fast" | "iran" | "deep";
export type AiVisionMode = "routine" | "heavy";

export interface AiRouteSpec {
  readonly id: AiRouteId;
  readonly primary: string;
  readonly fallback: string | null;
  readonly maxTokens: number;
  readonly temperature?: number;
  readonly kind: "chat" | "vision" | "audio";
  readonly purposeFa: string;
  readonly purposeEn: string;
}

export const BANNED_MODELS = [
  "gpt-5-nano",
  "typesafe/jev-1.14",
  "qwen3-coder",
  "deepseek-v4-flash-vision-exp",
] as const;

export const METRA_HEALTH_CHECK_TOKEN = "OK_IRAN_READY";

export const METRA_AI_LOCKED_CONFIG = {
  baseUrl: "https://api.gapgpt.app/v1",
  iranFallbackBaseUrl: "https://api.gapgpt.ir/v1",
  timeoutsMs: {
    text: 45_000,
    vision: 60_000,
    audio: 60_000,
  },
  routeTimeoutsMs: {
    health_check_and_json: 20_000,
    copilot_default: 45_000,
    iran_backup_and_light: 75_000,
    formal_qa_writer: 60_000,
    deep_reasoning: 120_000,
    vision_routine: 60_000,
    vision_heavy_ocr: 60_000,
    stt_voice: 60_000,
  } satisfies Readonly<Record<AiRouteId, number>>,
  routes: {
    copilot_default: {
      id: "copilot_default",
      primary: "gpt-6-luna",
      fallback: "gapgpt-gemma-26b-a4b",
      maxTokens: 1500,
      temperature: 0.1,
      kind: "chat",
      purposeFa: "دستیار مهندسی روزانه (Alt+A) و استخراج ساختاریافته JSON",
      purposeEn: "Daily engineering copilot (Alt+A) & structured JSON extraction",
    },
    health_check_and_json: {
      id: "health_check_and_json",
      primary: "gpt-6-luna",
      fallback: "gapgpt-gemma-26b-a4b",
      maxTokens: 1000,
      temperature: 0,
      kind: "chat",
      purposeFa: "تست سلامت اتصال (OK_IRAN_READY) و پاسخ‌های سخت‌گیرانه JSON",
      purposeEn: "Connection health ping (OK_IRAN_READY) & strict JSON checks",
    },
    iran_backup_and_light: {
      id: "iran_backup_and_light",
      primary: "gapgpt-gemma-26b-a4b",
      fallback: "gapgpt-deepseek-v4.1-flash",
      maxTokens: 2500,
      temperature: 0.1,
      kind: "chat",
      purposeFa: "حالت پایداری میزبانی داخل ایران و پرسش‌های سریع",
      purposeEn: "Iran-hosted resilience route & fast lightweight tasks",
    },
    formal_qa_writer: {
      id: "formal_qa_writer",
      primary: "claude-haiku-5-5",
      fallback: "gpt-6-luna",
      maxTokens: 1500,
      temperature: 0.2,
      kind: "chat",
      purposeFa: "نگارش خلاصه فنی و متن رسمی QA برای گزارش‌های MOD-08",
      purposeEn: "Formal bilingual engineering summary prose for MOD-08 reports",
    },
    deep_reasoning: {
      id: "deep_reasoning",
      primary: "deepseek-reasoner",
      fallback: "gpt-6-luna",
      maxTokens: 8192,
      kind: "chat",
      purposeFa: "تحلیل عمیق چندرشته‌ای و تفسیر استانداردها (بدون temperature)",
      purposeEn: "Deep multi-discipline reasoning & standards analysis (no temperature)",
    },
    vision_routine: {
      id: "vision_routine",
      primary: "gemini-2.5-flash",
      fallback: "gemini-3.8-flash",
      maxTokens: 2500,
      temperature: 0.1,
      kind: "vision",
      purposeFa: "پلاک‌خوان سریع (موتور، پمپ، شیر، فلنج و گیج)",
      purposeEn: "Fast nameplate vision (motors, pumps, valves, flanges, gauges)",
    },
    vision_heavy_ocr: {
      id: "vision_heavy_ocr",
      primary: "gemini-3.8-flash",
      fallback: "gemini-2.5-flash",
      maxTokens: 3000,
      temperature: 0.1,
      kind: "vision",
      purposeFa: "OCR سنگین برای دیتاشیت‌های متراکم و پلاک‌های چندستونه",
      purposeEn: "Heavy OCR for dense datasheets & multi-column industrial tags",
    },
    stt_voice: {
      id: "stt_voice",
      primary: "gapgpt/whisper-1",
      fallback: null,
      maxTokens: 0,
      kind: "audio",
      purposeFa: "تبدیل صوت کارگاهی به متن (با پشتیبان Web Speech API)",
      purposeEn: "Workshop voice-to-text (with offline Web Speech API fallback)",
    },
  } satisfies Readonly<Record<AiRouteId, AiRouteSpec>>,
} as const;

export const LOCKED_ROUTE_ORDER: readonly AiRouteId[] = [
  "copilot_default",
  "health_check_and_json",
  "iran_backup_and_light",
  "formal_qa_writer",
  "deep_reasoning",
  "vision_routine",
  "vision_heavy_ocr",
  "stt_voice",
];

export function isBannedModel(modelId: string): boolean {
  const normalized = modelId.trim().toLowerCase();
  if (!normalized) return false;
  return BANNED_MODELS.some((banned) => normalized === banned.toLowerCase());
}

export function assertAllowedModel(modelId: string): void {
  if (isBannedModel(modelId)) {
    throw new Error(
      `Model "${modelId}" is blocked by METRA BANNED_MODELS policy for reliability/cost safety.`,
    );
  }
}

export function shouldOmitTemperature(modelId: string): boolean {
  return modelId.trim().toLowerCase().includes("deepseek-reasoner");
}

export function resolveEffectiveMaxTokens(modelId: string, routeMaxTokens: number): number {
  const lower = modelId.trim().toLowerCase();
  if (lower.includes("deepseek-reasoner")) {
    return Math.max(8192, routeMaxTokens);
  }
  if (lower.includes("deepseek")) {
    return Math.max(2500, routeMaxTokens);
  }
  return routeMaxTokens;
}

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

export function normalizeBaseUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isHttp = parsed.protocol === "http:";
    const isHttps = parsed.protocol === "https:";
    if (!isHttps && !isHttp) {
      return null;
    }
    if (isHttp && !LOOPBACK_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return null;
  }
}

export function getRouteTimeoutMs(routeId: AiRouteId): number {
  return METRA_AI_LOCKED_CONFIG.routeTimeoutsMs[routeId];
}

export function resolveCopilotRouteId(mode: AiCopilotMode, iranResilienceMode: boolean): AiRouteId {
  if (mode === "deep") return "deep_reasoning";
  if (mode === "iran") return "iran_backup_and_light";
  return iranResilienceMode ? "iran_backup_and_light" : "copilot_default";
}
