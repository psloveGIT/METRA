import type { CalculationSheet, Locale, WorkbenchProject } from "@metra/engineering-core";
import { type NameplateExtraction, parseNameplateExtractionJson } from "@metra/engineering-core/ai";
import {
  type AiCopilotMode,
  type AiRouteId,
  isBannedModel,
  METRA_AI_LOCKED_CONFIG,
  METRA_HEALTH_CHECK_TOKEN,
  normalizeBaseUrl,
  resolveCopilotRouteId,
  resolveEffectiveMaxTokens,
  shouldOmitTemperature,
} from "./config";
import type { AiStoredSettings } from "./storage";

export type AiClientErrorCode =
  | "offline"
  | "missing-key"
  | "invalid-url"
  | "banned-model"
  | "auth-error"
  | "rate-limit"
  | "timeout"
  | "network-error"
  | "server-error"
  | "empty-content"
  | "invalid-response";

export class AiClientError extends Error {
  readonly code: AiClientErrorCode;
  readonly status?: number;

  constructor(code: AiClientErrorCode, message: string, status?: number) {
    super(message);
    this.name = "AiClientError";
    this.code = code;
    this.status = status;
  }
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
      throw new AiClientError("timeout", `Request timed out after ${timeoutMs} ms.`);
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
  if (status === 401 || status === 403) {
    return new AiClientError("auth-error", snippet || "Invalid or unauthorized API key.", status);
  }
  if (status === 429) {
    return new AiClientError("rate-limit", snippet || "Rate limit exceeded.", status);
  }
  if (status >= 500) {
    return new AiClientError("server-error", snippet || `Server error (${status}).`, status);
  }
  return new AiClientError("invalid-response", snippet || `HTTP ${status}`, status);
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

  const timeoutMs =
    routeSpec.kind === "vision"
      ? METRA_AI_LOCKED_CONFIG.timeoutsMs.vision
      : METRA_AI_LOCKED_CONFIG.timeoutsMs.text;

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
    "STRICT DETERMINISTIC RULE: Never claim final authoritative numerical calculations as guaranteed truth—always tell the user to run/verify numbers inside METRA's deterministic Decimal.js calculators.",
    "Cite only recognized engineering standards (ASME, ASTM, ISO, IEC, NIST, BIPM, API, TEMA, NFPA/NEC, ISA, AWS, NACE, SSPC, RAL gGmbH, ISIRI, IPS, DIN, EN, IAPWS, VGB). Never cite encyclopedias or informal blogs.",
    `Active METRA route: ${params.currentRoute || "/"}`,
    "Available METRA module routes: /converter, /materials, /mechanical, /instrumentation, /electrical, /coatings, /reference-wiki, /plant-equipment, /workbench.",
    'When a calculation matches a METRA tool, optionally append a fenced block at the end:\n```metra-link\n{"route":"/electrical?tab=power&kw=45&v=400&pf=0.88","labelFa":"محاسبه در ماژول برق","labelEn":"Open in Electrical Power Calculator"}\n```',
    langInstruction,
  ].join("\n");

  const messages: AiChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...params.history.slice(-8),
    { role: "user", content: params.prompt },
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
    '{ "equipmentType": "motor|pump|valve|flange|instrument|exchanger|general", "tagNo": string|null, "manufacturer": string|null, "model": string|null, "serialNo": string|null, "standardCodes": string[], "powerKw": string|null, "voltageV": string|null, "currentA": string|null, "frequencyHz": string|null, "powerFactor": string|null, "rpm": string|null, "ipRating": string|null, "atexMarking": string|null, "flowM3h": string|null, "headM": string|null, "pressureBar": string|null, "temperatureC": string|null, "nps": string|null, "pressureClass": string|null, "materialGrade": string|null, "notes": string|null }',
    "Rules: Numeric fields must be plain ASCII decimal strings without units (e.g. '75', '400', '0.88'). Convert W to kW when clearly labeled in watts, bar/psi/MPa to bar only if unambiguous—otherwise put raw text in notes. Never hallucinate missing fields.",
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

  return {
    extraction: parsed.data,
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
  const timeoutMs = METRA_AI_LOCKED_CONFIG.timeoutsMs.audio;
  const startedAt = nowMs();

  const callWhisper = async (baseUrl: string): Promise<WhisperTranscriptionResult> => {
    const form = new FormData();
    form.append("file", params.audioBlob, params.filename ?? "dictation.webm");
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
