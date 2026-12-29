import type { CalculationSheet, Locale, WorkbenchProject } from "@metra/engineering-core";
import { type NameplateExtraction, parseNameplateExtractionJson } from "@metra/engineering-core/ai";
import {
  type AiCopilotMode,
  type AiRouteId,
  getRouteTimeoutMs,
  isBannedModel,
  METRA_AI_LOCKED_CONFIG,
  METRA_HEALTH_CHECK_TOKEN,
  normalizeBaseUrl,
  resolveCopilotRouteId,
  resolveEffectiveMaxTokens,
  shouldOmitTemperature,
} from "./config";
import { applyDeterministicImperialConversions } from "./nameplate";
import type { AiStoredSettings } from "./storage";

export type AiClientErrorCode =
  | "offline"
  | "missing-key"
  | "invalid-url"
  | "banned-model"
  | "auth-error"
  | "rate-limit"
  | "bad-request"
  | "timeout"
  | "network-error"
  | "server-error"
  | "empty-content"
  | "invalid-response";

export interface LocalizedAiError {
  readonly message: string;
  readonly techDetail?: string;
}

export class AiClientError extends Error {
  readonly code: AiClientErrorCode;
  readonly status?: number;
  readonly detail?: string;

  constructor(code: AiClientErrorCode, message: string, status?: number, detail?: string) {
    super(message);
    this.name = "AiClientError";
    this.code = code;
    this.status = status;
    this.detail = detail;
  }
}

export type AiErrorContext = "chat" | "vision" | "stt" | "ping";

export function formatLocalizedAiError(
  err: unknown,
  locale: Locale,
  context?: AiErrorContext,
): LocalizedAiError {
  const isFa = locale === "fa";

  if (err instanceof AiClientError) {
    switch (err.code) {
      case "offline":
        return {
          message: isFa
            ? "دستگاه آفلاین است. اتصال اینترنت را بررسی کنید؛ تمام ۱۰ ماژول مهندسی آفلاین فعال هستند."
            : "Device is offline. Check your connection; all 10 offline engineering modules remain active.",
        };
      case "missing-key":
        return {
          message: isFa
            ? "کلید API هنوز تنظیم نشده است. از تب تنظیمات، کلید خود را وارد کنید."
            : "API key is not configured yet. Enter your key in the Settings tab.",
        };
      case "invalid-url":
        return {
          message: isFa
            ? "نشانی Base URL نامعتبر یا غیرایمن است. از HTTPS (یا localhost برای سرور محلی) استفاده کنید."
            : "Invalid or insecure Base URL. Use HTTPS (or loopback http://localhost for local gateways).",
        };
      case "banned-model":
        return {
          message: isFa
            ? "این مدل در فهرست مدل‌های ممنوعه METRA قرار دارد و مسدود شد."
            : "This model is blocked by METRA's BANNED_MODELS policy.",
        };
      case "auth-error":
        return {
          message: isFa
            ? "کلید API نامعتبر یا فاقد دسترسی است. کلید خود را در تنظیمات بررسی کنید."
            : "API key is invalid or unauthorized. Verify your key in Settings.",
          techDetail: err.detail ?? (err.status ? `HTTP ${err.status}` : undefined),
        };
      case "rate-limit":
        return {
          message: isFa
            ? "محدودیت نرخ درخواست (Rate Limit) فعال شده است. چند لحظه دیگر دوباره تلاش کنید."
            : "Rate limit exceeded. Wait a moment and try again.",
          techDetail: err.detail ?? "HTTP 429",
        };
      case "bad-request":
        if (context === "stt") {
          return {
            message: isFa
              ? "فرمت یا کیفیت فایل صوتی توسط سرویس تبدیل صوت پذیرفته نشد؛ لطفاً دوباره ضبط کنید."
              : "Audio input was rejected by the transcription service; please record again.",
            techDetail: err.detail ?? (err.status ? `HTTP ${err.status}` : undefined),
          };
        }
        return {
          message: isFa
            ? "درخواست توسط سرویس‌دهنده پذیرفته نشد. کوتاه‌تر کردن پرسش یا تغییر مدل را امتحان کنید."
            : "The provider rejected this request. Try shortening the prompt or switching models.",
          techDetail: err.detail ?? (err.status ? `HTTP ${err.status}` : undefined),
        };
      case "timeout":
        return {
          message: isFa
            ? "زمان انتظار برای پاسخ هوش مصنوعی به پایان رسید. دوباره تلاش کنید یا از حالت سریع/ایران استفاده نمایید."
            : "AI request timed out. Retry or switch to Fast / Iran Resilience mode.",
          techDetail: err.detail,
        };
      case "server-error":
        return {
          message: isFa
            ? "سرور سرویس‌دهنده موقتاً با خطا مواجه شد. چند لحظه بعد دوباره تلاش کنید."
            : "The AI provider returned a temporary server error. Please retry shortly.",
          techDetail: err.detail ?? (err.status ? `HTTP ${err.status}` : undefined),
        };
      case "empty-content":
        if (context === "stt") {
          return {
            message: isFa
              ? "متنی در فایل صوتی تشخیص داده نشد؛ لطفاً کمی واضح‌تر صحبت کنید."
              : "No speech was detected in the recording; please speak more clearly.",
          };
        }
        return {
          message: isFa
            ? "پاسخ خالی از مدل دریافت شد (احتمال اتمام توکن‌های استدلال). دوباره تلاش کنید."
            : "The model returned an empty response (reasoning tokens may have been exhausted). Please retry.",
        };
      case "network-error":
        return {
          message: isFa
            ? "خطای شبکه یا CORS در ارتباط با سرویس‌دهنده. حالت پایداری ایران یا نشانی پشتیبان را بررسی کنید."
            : "Network or CORS error contacting the provider. Check connectivity or Iran fallback URL.",
        };
      case "invalid-response":
        return {
          message: isFa
            ? "پاسخ دریافتی از سرویس‌دهنده قالب معتبر نداشت."
            : "The provider returned an invalid or unexpected response format.",
          techDetail: err.detail,
        };
    }
  }

  if (err instanceof Error) {
    const name = err.name.toLowerCase();
    const msg = err.message.toLowerCase();
    if (name === "notallowederror" || msg.includes("permission denied")) {
      return {
        message: isFa
          ? "دسترسی به میکروفون رد شد. مجوز میکروفون مرورگر را بررسی کنید."
          : "Microphone access was denied. Check browser microphone permissions.",
      };
    }
    if (name === "notfounderror" || msg.includes("requested device not found")) {
      return {
        message: isFa
          ? "هیچ میکروفونی روی این دستگاه شناسایی نشد."
          : "No microphone device was detected on this system.",
      };
    }
  }

  return {
    message: isFa
      ? "خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید."
      : "An unexpected error occurred. Please try again.",
  };
}

export type ChatMessageContentPart =
  | { readonly type: "text"; readonly text: string }
  | { readonly type: "image_url"; readonly image_url: { readonly url: string } };

export interface AiChatMessage {
  readonly role: "system" | "user" | "assistant";
  readonly content: string | readonly ChatMessageContentPart[];
}

export interface AiUsageMetrics {
  readonly promptTokens?: number;
  readonly completionTokens?: number;
  readonly totalTokens?: number;
}

export interface AiChatResult {
  readonly content: string;
  readonly model: string;
  readonly routeId: AiRouteId;
  readonly baseUrl: string;
  readonly latencyMs: number;
  readonly usedEndpointFallback: boolean;
  readonly usedModelFallback: boolean;
  readonly usage?: AiUsageMetrics;
}

export interface CopilotSuggestedLink {
  readonly route: string;
  readonly labelFa: string;
  readonly labelEn: string;
}

export interface CopilotQueryResult {
  readonly text: string;
  readonly suggestion: CopilotSuggestedLink | null;
  readonly model: string;
  readonly routeId: AiRouteId;
  readonly baseUrl: string;
  readonly latencyMs: number;
  readonly usedEndpointFallback: boolean;
  readonly usedModelFallback: boolean;
  readonly usage?: AiUsageMetrics;
}

export interface AiHealthCheckResult {
  readonly ok: boolean;
  readonly matchedToken: boolean;
  readonly content: string;
  readonly model: string;
  readonly baseUrl: string;
  readonly latencyMs: number;
  readonly usedEndpointFallback: boolean;
  readonly usedModelFallback: boolean;
}

export interface NameplateScanResult {
  readonly extraction: NameplateExtraction;
  readonly model: string;
  readonly routeId: AiRouteId;
  readonly baseUrl: string;
  readonly latencyMs: number;
  readonly usedEndpointFallback: boolean;
  readonly usedModelFallback: boolean;
}

export interface WhisperTranscriptionResult {
  readonly text: string;
  readonly model: string;
  readonly baseUrl: string;
  readonly latencyMs: number;
  readonly usedEndpointFallback: boolean;
}

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const ALLOWED_MODULE_PREFIXES = [
  "/converter",
  "/materials",
  "/mechanical",
  "/instrumentation",
  "/electrical",
  "/coatings",
  "/reference-wiki",
  "/plant-equipment",
  "/process-piping",
  "/workbench",
] as const;

export interface BuildChatBodyOptions {
  readonly maxTokens?: number;
  readonly temperature?: number;
}

function assertAllowedModelOrThrow(modelId: string): void {
  if (isBannedModel(modelId)) {
    throw new AiClientError(
      "banned-model",
      `Model "${modelId}" is blocked by METRA BANNED_MODELS policy for reliability/cost safety.`,
    );
  }
}

export function buildChatRequestBody(
  routeId: AiRouteId,
  model: string,
  messages: readonly AiChatMessage[],
  options?: BuildChatBodyOptions,
): Record<string, unknown> {
  assertAllowedModelOrThrow(model);
  const spec = METRA_AI_LOCKED_CONFIG.routes[routeId];
  const requestedTokens = options?.maxTokens ?? spec.maxTokens;
  const maxTokens = resolveEffectiveMaxTokens(model, requestedTokens);
  const body: Record<string, unknown> = {
    model,
    messages,
    max_tokens: maxTokens,
  };
  const routeTemp = "temperature" in spec ? spec.temperature : undefined;
  const temp = options?.temperature ?? routeTemp;
  if (!shouldOmitTemperature(model) && typeof temp === "number") {
    body.temperature = temp;
  }
  return body;
}

function nowMs(): number {
  return typeof performance !== "undefined" && typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

function ensureOnlineAndKey(apiKey: string, settings: AiStoredSettings) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new AiClientError("offline", "Device is currently offline.");
  }
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new AiClientError("missing-key", "API key is not configured.");
  }
  const primaryBaseUrl = normalizeBaseUrl(settings.baseUrl);
  if (!primaryBaseUrl) {
    throw new AiClientError("invalid-url", "Primary API Base URL is invalid.");
  }
  const fallbackCandidate = settings.enableIranFallback
    ? normalizeBaseUrl(settings.iranFallbackBaseUrl)
    : null;
  const fallbackBaseUrl =
    fallbackCandidate && fallbackCandidate !== primaryBaseUrl ? fallbackCandidate : null;
  return { cleanKey, primaryBaseUrl, fallbackBaseUrl };
}

function extractUsage(payload: unknown): AiUsageMetrics | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const usage = (payload as { usage?: unknown }).usage;
  if (!usage || typeof usage !== "object") return undefined;
  const u = usage as Record<string, unknown>;
  const out: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  } = {};
  if (typeof u.prompt_tokens === "number") out.promptTokens = u.prompt_tokens;
  if (typeof u.completion_tokens === "number") out.completionTokens = u.completion_tokens;
  if (typeof u.total_tokens === "number") out.totalTokens = u.total_tokens;
  return Object.keys(out).length > 0 ? out : undefined;
}

function extractAssistantText(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    throw new AiClientError("invalid-response", "Unexpected response payload.");
  }
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new AiClientError("empty-content", "Provider returned no choices.");
  }
  const message = (choices[0] as { message?: unknown })?.message;
  if (!message || typeof message !== "object") {
    throw new AiClientError("empty-content", "Provider returned no message.");
  }
  const rawContent = (message as { content?: unknown }).content;
  if (typeof rawContent === "string") {
    return rawContent.trim();
  }
  if (Array.isArray(rawContent)) {
    const joined = rawContent
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          const t = (part as { text?: unknown }).text;
          return typeof t === "string" ? t : "";
        }
        return "";
      })
      .join("")
      .trim();
    return joined;
  }
  return "";
}

async function fetchAndReadWithTimeout<T>(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  fetchFn: FetchLike,
  readResponse: (res: Response) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { ...init, signal: controller.signal });
    return await readResponse(res);
  } catch (err) {
    if (err instanceof AiClientError) {
      throw err;
    }
    if (err instanceof Error && err.name === "AbortError") {
      const secs = Math.max(1, Math.round(timeoutMs / 1000));
      throw new AiClientError(
        "timeout",
        `Request timed out after ${timeoutMs} ms.`,
        undefined,
        `Timeout · ${secs} s`,
      );
    }
    throw new AiClientError(
      "network-error",
      err instanceof Error ? err.message : "Network or CORS error.",
    );
  } finally {
    globalThis.clearTimeout(timer);
  }
}

function isEndpointFailoverEligible(err: unknown): boolean {
  if (!(err instanceof AiClientError)) return false;
  return err.code === "network-error" || err.code === "timeout" || err.code === "server-error";
}

function mapHttpStatusError(status: number, bodyText: string): AiClientError {
  const snippet = bodyText.slice(0, 180).trim();
  const detail = `HTTP ${status}`;
  if (status === 401 || status === 403) {
    return new AiClientError(
      "auth-error",
      snippet || "Invalid or unauthorized API key.",
      status,
      detail,
    );
  }
  if (status === 429) {
    return new AiClientError("rate-limit", snippet || "Rate limit exceeded.", status, detail);
  }
  if (status === 400 || status === 422) {
    return new AiClientError("bad-request", snippet || `HTTP ${status}`, status, detail);
  }
  if (status >= 500) {
    return new AiClientError(
      "server-error",
      snippet || `Server error (${status}).`,
      status,
      detail,
    );
  }
  return new AiClientError("invalid-response", snippet || `HTTP ${status}`, status, detail);
}

export interface SendAiChatParams {
  readonly routeId: AiRouteId;
  readonly messages: readonly AiChatMessage[];
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly maxTokens?: number;
  readonly temperature?: number;
  readonly fetchFn?: FetchLike;
}

export async function sendAiChatCompletion(params: SendAiChatParams): Promise<AiChatResult> {
  const fetchFn: FetchLike = params.fetchFn ?? globalThis.fetch.bind(globalThis);
  const { cleanKey, primaryBaseUrl, fallbackBaseUrl } = ensureOnlineAndKey(
    params.apiKey,
    params.settings,
  );

  const effectiveRouteId: AiRouteId =
    params.routeId === "copilot_default" && params.settings.iranResilienceMode
      ? "iran_backup_and_light"
      : params.routeId;

  const routeSpec = METRA_AI_LOCKED_CONFIG.routes[effectiveRouteId];
  assertAllowedModelOrThrow(routeSpec.primary);
  if (routeSpec.fallback) {
    assertAllowedModelOrThrow(routeSpec.fallback);
  }

  const timeoutMs = getRouteTimeoutMs(effectiveRouteId);

  const startedAt = nowMs();

  const callSingle = async (baseUrl: string, model: string): Promise<AiChatResult> => {
    const body = buildChatRequestBody(effectiveRouteId, model, params.messages, {
      maxTokens: params.maxTokens,
      temperature: params.temperature,
    });
    const json = await fetchAndReadWithTimeout(
      `${baseUrl}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cleanKey}`,
        },
        body: JSON.stringify(body),
      },
      timeoutMs,
      fetchFn,
      async (res) => {
        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          throw mapHttpStatusError(res.status, errText);
        }
        return (await res.json().catch(() => null)) as unknown;
      },
    );
    const content = extractAssistantText(json);
    if (!content) {
      throw new AiClientError("empty-content", `Model "${model}" returned empty content.`);
    }
    return {
      content,
      model,
      routeId: effectiveRouteId,
      baseUrl,
      latencyMs: Math.max(1, Math.round(nowMs() - startedAt)),
      usedEndpointFallback: baseUrl !== primaryBaseUrl,
      usedModelFallback: model !== routeSpec.primary,
      usage: extractUsage(json),
    };
  };

  let activeBaseUrl = primaryBaseUrl;
  let lastError: unknown;

  // Attempt primary model on primary endpoint, then Level 1 endpoint failover if eligible
  try {
    return await callSingle(primaryBaseUrl, routeSpec.primary);
  } catch (err) {
    lastError = err;
    if (err instanceof AiClientError && err.code === "auth-error") {
      throw err;
    }
    if (fallbackBaseUrl && isEndpointFailoverEligible(err)) {
      activeBaseUrl = fallbackBaseUrl;
      try {
        return await callSingle(fallbackBaseUrl, routeSpec.primary);
      } catch (err2) {
        lastError = err2;
        if (err2 instanceof AiClientError && err2.code === "auth-error") {
          throw err2;
        }
      }
    }
  }

  // Level 2: Model failover on active endpoint
  if (routeSpec.fallback) {
    try {
      return await callSingle(activeBaseUrl, routeSpec.fallback);
    } catch (fallbackErr) {
      if (fallbackErr instanceof AiClientError && fallbackErr.code === "auth-error") {
        throw fallbackErr;
      }
      if (
        activeBaseUrl === primaryBaseUrl &&
        fallbackBaseUrl &&
        isEndpointFailoverEligible(fallbackErr)
      ) {
        return await callSingle(fallbackBaseUrl, routeSpec.fallback);
      }
      throw fallbackErr;
    }
  }

  throw lastError instanceof Error ? lastError : new AiClientError("network-error", "AI failed.");
}

export async function runAiHealthCheck(params: {
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly fetchFn?: FetchLike;
}): Promise<AiHealthCheckResult> {
  const res = await sendAiChatCompletion({
    routeId: "health_check_and_json",
    messages: [
      {
        role: "system",
        content: `Respond with the exact token ${METRA_HEALTH_CHECK_TOKEN} and nothing else.`,
      },
      {
        role: "user",
        content: `Ping test. Reply strictly with ${METRA_HEALTH_CHECK_TOKEN}.`,
      },
    ],
    settings: params.settings,
    apiKey: params.apiKey,
    fetchFn: params.fetchFn,
  });
  const matchedToken = res.content.includes(METRA_HEALTH_CHECK_TOKEN);
  return {
    ok: matchedToken,
    matchedToken,
    content: res.content,
    model: res.model,
    baseUrl: res.baseUrl,
    latencyMs: res.latencyMs,
    usedEndpointFallback: res.usedEndpointFallback,
    usedModelFallback: res.usedModelFallback,
  };
}

const METRA_LINK_BLOCK_RE = /```metra-link\s*\r?\n?([\s\S]*?)\r?\n?```/i;

export function parseCopilotSuggestedLink(rawContent: string): {
  readonly cleanText: string;
  readonly suggestion: CopilotSuggestedLink | null;
} {
  const match = rawContent.match(METRA_LINK_BLOCK_RE);
  if (!match?.[1]) {
    return { cleanText: rawContent.trim(), suggestion: null };
  }
  const cleanText = rawContent.replace(METRA_LINK_BLOCK_RE, "").trim();
  try {
    const parsed = JSON.parse(match[1].trim()) as Record<string, unknown>;
    const route = typeof parsed.route === "string" ? parsed.route.trim() : "";
    const isValidRoute = ALLOWED_MODULE_PREFIXES.some(
      (prefix) =>
        route === prefix || route.startsWith(`${prefix}?`) || route.startsWith(`${prefix}/`),
    );
    if (!isValidRoute) {
      return { cleanText, suggestion: null };
    }
    const labelFa =
      typeof parsed.labelFa === "string" && parsed.labelFa.trim()
        ? parsed.labelFa.trim()
        : "باز کردن در محاسبه‌گر METRA";
    const labelEn =
      typeof parsed.labelEn === "string" && parsed.labelEn.trim()
        ? parsed.labelEn.trim()
        : "Open in METRA Calculator";
    return {
      cleanText,
      suggestion: { route, labelFa, labelEn },
    };
  } catch {
    return { cleanText, suggestion: null };
  }
}

export function sanitizeChatHistory(
  history: readonly AiChatMessage[],
  newPrompt: string,
): AiChatMessage[] {
  const alternating: AiChatMessage[] = [];
  for (const msg of history) {
    if (msg.role === "system") continue;
    const text = typeof msg.content === "string" ? msg.content.trim() : "";
    if (!text) continue;
    if (alternating.length === 0 && msg.role === "assistant") continue;
    const last = alternating[alternating.length - 1];
    if (last && last.role === msg.role) {
      if (msg.role === "user") {
        alternating[alternating.length - 1] = { role: "user", content: text };
      } else {
        alternating[alternating.length - 1] = {
          role: "assistant",
          content: `${String(last.content)}\n\n${text}`,
        };
      }
      continue;
    }
    alternating.push({ role: msg.role, content: text });
  }
  // Drop any orphaned trailing user turn before appending the new prompt
  if (alternating[alternating.length - 1]?.role === "user") {
    alternating.pop();
  }
  alternating.push({ role: "user", content: newPrompt.trim() });
  return alternating;
}

export async function runCopilotEngineeringQuery(params: {
  readonly prompt: string;
  readonly history: readonly AiChatMessage[];
  readonly currentRoute: string;
  readonly locale: Locale;
  readonly mode: AiCopilotMode;
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly fetchFn?: FetchLike;
}): Promise<CopilotQueryResult> {
  const routeId = resolveCopilotRouteId(params.mode, params.settings.iranResilienceMode);
  const langInstruction =
    params.locale === "fa"
      ? "Reply primarily in clear technical Persian, keeping engineering codes, units, and standards in exact Latin form."
      : "Reply in concise technical English with authoritative standard references.";

  const systemPrompt = [
    "You are METRA Engineering AI Copilot, assisting industrial, power-plant, piping, electrical, instrumentation, and coatings engineers.",
    "STRICT DETERMINISTIC RULE: NEVER compute, estimate, approximate, or print calculated numerical engineering results (for example, do NOT output calculated figures such as approximate amperage like 73.9 A or apparent power like 51.1 kVA). Instead, summarize the given input values, name the governing formula and standard, and provide a metra-link pointing to METRA's deterministic Decimal.js calculator so the engineer runs the calculation there.",
    "FORMULA FORMATTING RULE: Write formulas in clean plain Unicode math (e.g. S = I × √t / k, I = P / (√3 × V × cosφ × η)). NEVER emit raw LaTeX delimiters such as \\[ \\], $$ $$, \\frac{...}, or \\sqrt{...}.",
    "Cite only recognized engineering standards (ASME, ASTM, ISO, IEC, NIST, BIPM, API, TEMA, NFPA/NEC, ISA, AWS, NACE, SSPC, RAL gGmbH, ISIRI, IPS, DIN, EN, IAPWS, VGB). Never cite encyclopedias or informal blogs.",
    `Active METRA route: ${params.currentRoute || "/"}`,
    "Available METRA module routes: /converter, /materials, /mechanical, /instrumentation, /electrical, /coatings, /reference-wiki, /plant-equipment, /process-piping (MOD-10 ASME B31.3 / §345 Hydrotest / ASTM C680 Insulation), /workbench.",
    'When a calculation matches a METRA tool, optionally append a fenced block at the end:\n```metra-link\n{"route":"/electrical?tab=power&kw=45&v=400&pf=0.88","labelFa":"محاسبه در ماژول برق","labelEn":"Open in Electrical Power Calculator"}\n```',
    langInstruction,
  ].join("\n");

  const messages: AiChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...sanitizeChatHistory(params.history.slice(-10), params.prompt),
  ];

  const res = await sendAiChatCompletion({
    routeId,
    messages,
    settings: params.settings,
    apiKey: params.apiKey,
    fetchFn: params.fetchFn,
  });
  const parsed = parseCopilotSuggestedLink(res.content);
  return {
    text: parsed.cleanText || res.content,
    suggestion: parsed.suggestion,
    model: res.model,
    routeId: res.routeId,
    baseUrl: res.baseUrl,
    latencyMs: res.latencyMs,
    usedEndpointFallback: res.usedEndpointFallback,
    usedModelFallback: res.usedModelFallback,
    usage: res.usage,
  };
}

export async function scanEquipmentNameplate(params: {
  readonly imageDataUrl: string;
  readonly heavyOcr: boolean;
  readonly locale: Locale;
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly fetchFn?: FetchLike;
}): Promise<NameplateScanResult> {
  const routeId: AiRouteId = params.heavyOcr ? "vision_heavy_ocr" : "vision_routine";
  const systemPrompt = [
    "You are an industrial equipment nameplate OCR & structured data extractor.",
    "Return ONLY a single valid JSON object with NO markdown prose outside it.",
    "Schema keys (use null when not visible/readable):",
    '{ "equipmentType": "motor|pump|valve|flange|instrument|exchanger|general", "tagNo": string|null, "manufacturer": string|null, "model": string|null, "serialNo": string|null, "standardCodes": string[], "powerKw": string|null, "powerHp": string|null, "voltageV": string|null, "currentA": string|null, "frequencyHz": string|null, "powerFactor": string|null, "rpm": string|null, "ipRating": string|null, "atexMarking": string|null, "flowM3h": string|null, "flowGpm": string|null, "headM": string|null, "headFt": string|null, "pressureBar": string|null, "pressurePsi": string|null, "temperatureC": string|null, "temperatureF": string|null, "nps": string|null, "pressureClass": string|null, "materialGrade": string|null, "notes": string|null }',
    "Rules: Numeric fields must be plain ASCII decimal strings without units (e.g. '75', '400', '0.88'). If printed in US customary units (HP, GPM, PSI, ft, °F), place the raw printed number in powerHp / flowGpm / pressurePsi / headFt / temperatureF and leave the SI field null so METRA converts it deterministically via NIST SP 811. Never hallucinate missing fields.",
    params.locale === "fa"
      ? "Write any short summary text in `notes` in concise Persian if helpful."
      : "Write any short summary text in `notes` in concise English.",
  ].join("\n");

  const res = await sendAiChatCompletion({
    routeId,
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Extract all readable industrial equipment nameplate specifications into the required JSON object.",
          },
          {
            type: "image_url",
            image_url: { url: params.imageDataUrl },
          },
        ],
      },
    ],
    settings: params.settings,
    apiKey: params.apiKey,
    fetchFn: params.fetchFn,
  });

  const parsed = parseNameplateExtractionJson(res.content);
  if (!parsed.ok) {
    throw new AiClientError("invalid-response", parsed.error);
  }
  const { extraction } = applyDeterministicImperialConversions(parsed.data);

  return {
    extraction,
    model: res.model,
    routeId: res.routeId,
    baseUrl: res.baseUrl,
    latencyMs: res.latencyMs,
    usedEndpointFallback: res.usedEndpointFallback,
    usedModelFallback: res.usedModelFallback,
  };
}

export async function transcribeAudioWithWhisper(params: {
  readonly audioBlob: Blob;
  readonly filename?: string;
  readonly language: Locale;
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly fetchFn?: FetchLike;
}): Promise<WhisperTranscriptionResult> {
  const fetchFn: FetchLike = params.fetchFn ?? globalThis.fetch.bind(globalThis);
  const { cleanKey, primaryBaseUrl, fallbackBaseUrl } = ensureOnlineAndKey(
    params.apiKey,
    params.settings,
  );
  const model = METRA_AI_LOCKED_CONFIG.routes.stt_voice.primary;
  assertAllowedModelOrThrow(model);
  const timeoutMs = getRouteTimeoutMs("stt_voice");
  const startedAt = nowMs();

  const callWhisper = async (baseUrl: string): Promise<WhisperTranscriptionResult> => {
    const defaultFilename = params.audioBlob.type.toLowerCase().includes("wav")
      ? "dictation.wav"
      : "dictation.webm";
    const form = new FormData();
    form.append("file", params.audioBlob, params.filename ?? defaultFilename);
    form.append("model", model);
    form.append("language", params.language === "fa" ? "fa" : "en");

    const data = await fetchAndReadWithTimeout(
      `${baseUrl}/audio/transcriptions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cleanKey}`,
        },
        body: form,
      },
      timeoutMs,
      fetchFn,
      async (res) => {
        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          throw mapHttpStatusError(res.status, errText);
        }
        return (await res.json().catch(() => null)) as { text?: unknown } | null;
      },
    );
    const text = typeof data?.text === "string" ? data.text.trim() : "";
    if (!text) {
      throw new AiClientError("empty-content", "Whisper returned empty transcription.");
    }
    return {
      text,
      model,
      baseUrl,
      latencyMs: Math.max(1, Math.round(nowMs() - startedAt)),
      usedEndpointFallback: baseUrl !== primaryBaseUrl,
    };
  };

  try {
    return await callWhisper(primaryBaseUrl);
  } catch (err) {
    if (fallbackBaseUrl && isEndpointFailoverEligible(err)) {
      return await callWhisper(fallbackBaseUrl);
    }
    throw err;
  }
}

export async function draftFormalEngineeringSummary(params: {
  readonly project: WorkbenchProject;
  readonly sheets: readonly CalculationSheet[];
  readonly language: "fa" | "en" | "both";
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly fetchFn?: FetchLike;
}): Promise<AiChatResult> {
  // Strictly sanitize metadata & deterministic sheet summaries — zero API keys or secrets.
  const sheetLines = params.sheets.map((s, idx) => {
    const refs = s.standardRefs.map((r) => `${r.standard} (${r.edition})`).join(", ");
    const outs = s.outputs
      .slice(0, 4)
      .map((o) => {
        const val = typeof o.value === "string" ? o.value : o.value.en;
        return `${o.label.en}=${val}${o.unit ? ` ${o.unit}` : ""}`;
      })
      .join("; ");
    const verdict = s.verdict ? ` [Verdict: ${s.verdict.label.en}]` : "";
    return `${idx + 1}. [${s.moduleId}] ${s.toolTitle.en} | Standards: ${refs || "ISO 7200"} | Results: ${outs}${verdict}`;
  });

  const langRule =
    params.language === "fa"
      ? "Write 1 concise formal technical paragraph in Persian (max 120 words), keeping standard codes and units in exact Latin form."
      : params.language === "both"
        ? "Write two concise formal technical paragraphs: first in English (max 80 words), then a Persian translation (max 80 words)."
        : "Write 1 concise formal technical paragraph in English (max 120 words).";

  const userPayload = [
    `Project Code: ${params.project.code}`,
    `Project Title: ${params.project.title}`,
    `Discipline: ${params.project.discipline}`,
    `Client: ${params.project.client || "N/A"}`,
    `Revision: ${params.project.revision}`,
    "Calculation Sheets:",
    ...sheetLines,
  ].join("\n");

  return sendAiChatCompletion({
    routeId: "formal_qa_writer",
    messages: [
      {
        role: "system",
        content: [
          "You are a senior QA/engineering documentation writer preparing an ISO 7200 Executive Summary note for a deterministic calculation package.",
          "PROSE ONLY: Never recalculate, modify, or invent numerical values. Reference only the exact values and governing standards supplied in the input.",
          "Include a brief reminder to verify final stamped deliverables against governing original standard editions.",
          langRule,
        ].join("\n"),
      },
      { role: "user", content: userPayload },
    ],
    settings: params.settings,
    apiKey: params.apiKey,
    fetchFn: params.fetchFn,
  });
}
