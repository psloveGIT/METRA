import { splitBidiSegments } from "@core/ui/bidi";
import {
  CalculationSheetSchema,
  ISO_7200_STANDARD_REF,
  type WorkspaceBackupPayload,
} from "@metra/engineering-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { convertLatexToUnicode, parseAiMessageBlocks } from "../AiMessageContent";
import {
  assertAllowedModel,
  BANNED_MODELS,
  getRouteTimeoutMs,
  isBannedModel,
  METRA_AI_LOCKED_CONFIG,
  METRA_HEALTH_CHECK_TOKEN,
  normalizeBaseUrl,
} from "../config";
import {
  AiClientError,
  buildChatRequestBody,
  draftFormalEngineeringSummary,
  type FetchLike,
  formatLocalizedAiError,
  parseCopilotSuggestedLink,
  runAiHealthCheck,
  sanitizeChatHistory,
  sendAiChatCompletion,
  transcribeAudioWithWhisper,
} from "../gapgptClient";
import {
  applyDeterministicImperialConversions,
  buildNameplateHandoffTargets,
  buildNameplateSnapshotDraft,
  parseNameplateExtractionJson,
} from "../nameplate";
import {
  appendAiMessages,
  clearStoredApiKey,
  DEFAULT_AI_SETTINGS,
  readStoredApiKey,
  writeStoredApiKey,
} from "../storage";
import { encodeMonoPcm16Wav } from "../voice";

function makeMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function makeChatResponse(content: string, model = "gpt-6-luna", status = 200): Response {
  return new Response(
    JSON.stringify({
      id: "chatcmpl-test",
      model,
      choices: [{ index: 0, message: { role: "assistant", content } }],
      usage: { prompt_tokens: 10, completion_tokens: 12, total_tokens: 22 },
    }),
    { status, headers: { "Content-Type": "application/json" } },
  );
}

describe("Phase 7A — METRA Engineering AI (GapGPT Locked Architecture)", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", makeMemoryStorage());
    vi.stubGlobal("sessionStorage", makeMemoryStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("locks all 8 GapGPT routes, base URLs, and DeepSeek token/temperature rules", () => {
    expect(METRA_AI_LOCKED_CONFIG.baseUrl).toBe("https://api.gapgpt.app/v1");
    expect(METRA_AI_LOCKED_CONFIG.iranFallbackBaseUrl).toBe("https://api.gapgpt.ir/v1");

    const { routes } = METRA_AI_LOCKED_CONFIG;
    expect(routes.copilot_default.primary).toBe("gpt-6-luna");
    expect(routes.copilot_default.fallback).toBe("gapgpt-gemma-26b-a4b");
    expect(routes.copilot_default.maxTokens).toBe(1500);
    expect(routes.copilot_default.temperature).toBe(0.1);

    expect(routes.health_check_and_json.primary).toBe("gpt-6-luna");
    expect(routes.health_check_and_json.fallback).toBe("gapgpt-gemma-26b-a4b");
    expect(routes.health_check_and_json.maxTokens).toBe(1000);
    expect(routes.health_check_and_json.temperature).toBe(0);

    expect(routes.iran_backup_and_light.primary).toBe("gapgpt-gemma-26b-a4b");
    expect(routes.iran_backup_and_light.fallback).toBe("gapgpt-deepseek-v4.1-flash");
    expect(routes.iran_backup_and_light.maxTokens).toBeGreaterThanOrEqual(2500);

    expect(routes.formal_qa_writer.primary).toBe("claude-haiku-5-5");
    expect(routes.formal_qa_writer.fallback).toBe("gpt-6-luna");
    expect(routes.formal_qa_writer.maxTokens).toBe(1500);
    expect(routes.formal_qa_writer.temperature).toBe(0.2);

    expect(routes.deep_reasoning.primary).toBe("deepseek-reasoner");
    expect(routes.deep_reasoning.fallback).toBe("gpt-6-luna");
    expect(routes.deep_reasoning.maxTokens).toBe(8192);
    expect("temperature" in routes.deep_reasoning).toBe(false);

    expect(routes.vision_routine.primary).toBe("gemini-2.5-flash");
    expect(routes.vision_routine.fallback).toBe("gemini-3.8-flash");
    expect(routes.vision_routine.maxTokens).toBe(2500);

    expect(routes.vision_heavy_ocr.primary).toBe("gemini-3.8-flash");
    expect(routes.vision_heavy_ocr.fallback).toBe("gemini-2.5-flash");
    expect(routes.vision_heavy_ocr.maxTokens).toBe(3000);

    expect(routes.stt_voice.primary).toBe("gapgpt/whisper-1");

    // DeepSeek flash enforces >= 2500 tokens even if caller requests lower
    const flashBody = buildChatRequestBody(
      "iran_backup_and_light",
      "gapgpt-deepseek-v4.1-flash",
      [{ role: "user", content: "hi" }],
      { maxTokens: 500 },
    );
    expect(flashBody.max_tokens).toBe(2500);

    // deepseek-reasoner enforces >= 8192 tokens and strictly omits temperature
    const reasonerBody = buildChatRequestBody(
      "deep_reasoning",
      "deepseek-reasoner",
      [{ role: "user", content: "analyze" }],
      { maxTokens: 1000, temperature: 0.5 },
    );
    expect(reasonerBody.max_tokens).toBe(8192);
    expect("temperature" in reasonerBody).toBe(false);
  });

  it("rejects all 4 banned models at runtime and in request builder", () => {
    const banned = [
      "gpt-5-nano",
      "typesafe/jev-1.14",
      "qwen3-coder",
      "deepseek-v4-flash-vision-exp",
    ] as const;
    expect(BANNED_MODELS).toEqual(banned);
    for (const model of banned) {
      expect(isBannedModel(model)).toBe(true);
      expect(() => assertAllowedModel(model)).toThrow();
      expect(() =>
        buildChatRequestBody("copilot_default", model, [{ role: "user", content: "test" }]),
      ).toThrowError(expect.objectContaining({ code: "banned-model" }));
    }
    expect(isBannedModel("gpt-6-luna")).toBe(false);
    expect(isBannedModel("gemini-2.5-flash")).toBe(false);
  });

  it("validates base URLs strictly (https required except loopback http for local Ollama)", () => {
    expect(normalizeBaseUrl("https://api.gapgpt.app/v1/")).toBe("https://api.gapgpt.app/v1");
    expect(normalizeBaseUrl("http://127.0.0.1:11434/v1")).toBe("http://127.0.0.1:11434/v1");
    expect(normalizeBaseUrl("http://localhost:11434/v1/")).toBe("http://localhost:11434/v1");
    expect(normalizeBaseUrl("http://[::1]:11434/v1")).toBe("http://[::1]:11434/v1");

    expect(normalizeBaseUrl("http://evil.example/v1")).toBeNull();
    expect(normalizeBaseUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeBaseUrl("data:text/plain,hi")).toBeNull();
    expect(normalizeBaseUrl("not a url")).toBeNull();
  });

  it("performs automatic Level 1 endpoint failover from .app to .ir", async () => {
    const calledUrls: string[] = [];
    const fetchMock: FetchLike = async (url) => {
      const target = String(url);
      calledUrls.push(target);
      if (target.startsWith("https://api.gapgpt.app/v1")) {
        return new Response("bad gateway", { status: 502 });
      }
      return makeChatResponse(METRA_HEALTH_CHECK_TOKEN, "gpt-6-luna");
    };

    const res = await runAiHealthCheck({
      settings: DEFAULT_AI_SETTINGS,
      apiKey: "test-key",
      fetchFn: fetchMock,
    });

    expect(res.ok).toBe(true);
    expect(res.matchedToken).toBe(true);
    expect(res.usedEndpointFallback).toBe(true);
    expect(res.usedModelFallback).toBe(false);
    expect(res.baseUrl).toBe("https://api.gapgpt.ir/v1");
    expect(calledUrls).toEqual([
      "https://api.gapgpt.app/v1/chat/completions",
      "https://api.gapgpt.ir/v1/chat/completions",
    ]);
  });

  it("performs automatic Level 2 model failover on empty reasoning-exhausted response", async () => {
    const modelsTried: string[] = [];
    const fetchMock: FetchLike = async (_url, init) => {
      const parsed = JSON.parse(String(init?.body)) as { model: string };
      modelsTried.push(parsed.model);
      if (parsed.model === "gpt-6-luna") {
        return makeChatResponse("   ", "gpt-6-luna");
      }
      return makeChatResponse("Verified fallback reply", "gapgpt-gemma-26b-a4b");
    };

    const res = await sendAiChatCompletion({
      routeId: "copilot_default",
      messages: [{ role: "user", content: "Hello" }],
      settings: { ...DEFAULT_AI_SETTINGS, enableIranFallback: false },
      apiKey: "test-key",
      fetchFn: fetchMock,
    });

    expect(modelsTried).toEqual(["gpt-6-luna", "gapgpt-gemma-26b-a4b"]);
    expect(res.usedModelFallback).toBe(true);
    expect(res.model).toBe("gapgpt-gemma-26b-a4b");
    expect(res.content).toBe("Verified fallback reply");
  });

  it("stops immediately on HTTP 401 auth errors without wasting model fallback retries", async () => {
    let calls = 0;
    const fetchMock: FetchLike = async () => {
      calls++;
      return new Response("unauthorized", { status: 401 });
    };

    await expect(
      sendAiChatCompletion({
        routeId: "copilot_default",
        messages: [{ role: "user", content: "Hello" }],
        settings: DEFAULT_AI_SETTINGS,
        apiKey: "invalid-key",
        fetchFn: fetchMock,
      }),
    ).rejects.toMatchObject({ code: "auth-error" } satisfies Partial<AiClientError>);
    expect(calls).toBe(1);
  });

  it("routes default copilot directly to Gemma 26B in Iran Resilience Mode", async () => {
    let usedModel = "";
    const fetchMock: FetchLike = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { model: string; max_tokens: number };
      usedModel = body.model;
      expect(body.max_tokens).toBeGreaterThanOrEqual(2500);
      return makeChatResponse("Iran hosted OK", body.model);
    };

    const res = await sendAiChatCompletion({
      routeId: "copilot_default",
      messages: [{ role: "user", content: "Hi" }],
      settings: { ...DEFAULT_AI_SETTINGS, iranResilienceMode: true },
      apiKey: "test-key",
      fetchFn: fetchMock,
    });

    expect(usedModel).toBe("gapgpt-gemma-26b-a4b");
    expect(res.routeId).toBe("iran_backup_and_light");
    expect(res.usedModelFallback).toBe(false);
  });

  it("supports Whisper endpoint failover and formal summary writer route", async () => {
    const urls: string[] = [];
    const whisperFetch: FetchLike = async (url) => {
      urls.push(String(url));
      if (String(url).includes(".app")) {
        throw new TypeError("Failed to fetch");
      }
      return new Response(JSON.stringify({ text: "پمپ آب تغذیه" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };

    const sttRes = await transcribeAudioWithWhisper({
      audioBlob: new Blob(["audio"], { type: "audio/webm" }),
      language: "fa",
      settings: DEFAULT_AI_SETTINGS,
      apiKey: "test-key",
      fetchFn: whisperFetch,
    });
    expect(sttRes.text).toBe("پمپ آب تغذیه");
    expect(sttRes.model).toBe("gapgpt/whisper-1");
    expect(sttRes.usedEndpointFallback).toBe(true);
    expect(urls).toEqual([
      "https://api.gapgpt.app/v1/audio/transcriptions",
      "https://api.gapgpt.ir/v1/audio/transcriptions",
    ]);

    const summaryFetch: FetchLike = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { model: string; temperature: number };
      expect(body.model).toBe("claude-haiku-5-5");
      expect(body.temperature).toBe(0.2);
      expect(String(init?.body)).not.toContain("super-secret-api-key");
      return makeChatResponse("Formal QA Summary Draft.", body.model);
    };

    const draft = await draftFormalEngineeringSummary({
      project: {
        id: "prj-1",
        code: "MTR-PRJ-01",
        title: "Feedwater Pump",
        client: "Plant A",
        discipline: "mechanical",
        engineer: "Eng",
        revision: "Rev. 0",
        docStatus: "IFA",
        revisionHistory: [],
        notes: "",
        createdAt: 1,
        updatedAt: 1,
      },
      sheets: [],
      language: "en",
      settings: DEFAULT_AI_SETTINGS,
      apiKey: "super-secret-api-key",
      fetchFn: summaryFetch,
    });
    expect(draft.model).toBe("claude-haiku-5-5");
    expect(draft.content).toBe("Formal QA Summary Draft.");
  });

  it("parses fenced nameplate JSON with unit cleanup and Persian digits via Zod", () => {
    const fenced = [
      "Here is the extracted nameplate data:",
      "```json",
      JSON.stringify({
        equipmentType: "motor",
        tagNo: "M-201A",
        manufacturer: "Siemens",
        powerKw: "۷۵ kW",
        voltageV: 400,
        currentA: "132,5 A",
        powerFactor: "0.89",
        rpm: "1,480 rpm",
        ipRating: "IP55",
        atexMarking: "II 2G Ex db IIC T4 Gb",
        standardCodes: ["IEC 60034-1", "N/A"],
        notes: "N/A",
      }),
      "```",
    ].join("\n");

    const parsed = parseNameplateExtractionJson(fenced);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.equipmentType).toBe("motor");
    expect(parsed.data.powerKw).toBe("75");
    expect(parsed.data.voltageV).toBe("400");
    expect(parsed.data.currentA).toBe("132.5");
    expect(parsed.data.rpm).toBe("1480");
    expect(parsed.data.standardCodes).toEqual(["IEC 60034-1"]);
    expect(parsed.data.notes).toBeNull();

    const handoffs = buildNameplateHandoffTargets(parsed.data);
    expect(
      handoffs.some((h) => h.route === "/electrical?tab=power&kw=75&v=400&i=132.5&pf=0.89"),
    ).toBe(true);
    expect(handoffs.some((h) => h.moduleCode === "MOD-04" && h.route.includes("ip=IP55"))).toBe(
      true,
    );

    const draft = buildNameplateSnapshotDraft(parsed.data);
    const sheetCheck = CalculationSheetSchema.safeParse({
      ...draft,
      id: "calc-np-1",
      projectId: "prj-1",
      userNote: "",
      order: 0,
      createdAt: 1,
      updatedAt: 1,
    });
    expect(sheetCheck.success).toBe(true);

    // Synonym mapping, unrecognized string fallback to general, non-string & malformed JSON rejected
    expect(parseNameplateExtractionJson('{"equipmentType":"electric motor"}')).toMatchObject({
      ok: true,
      data: { equipmentType: "motor" },
    });
    expect(parseNameplateExtractionJson('{"equipmentType":"Centrifugal Pump"}')).toMatchObject({
      ok: true,
      data: { equipmentType: "pump" },
    });
    expect(
      parseNameplateExtractionJson('{"equipmentType":"Shell & Tube Heat Exchanger"}'),
    ).toMatchObject({
      ok: true,
      data: { equipmentType: "exchanger" },
    });
    expect(parseNameplateExtractionJson('{"equipmentType":"Pressure Transmitter"}')).toMatchObject({
      ok: true,
      data: { equipmentType: "instrument" },
    });
    expect(parseNameplateExtractionJson('{"equipmentType":"compressor"}')).toMatchObject({
      ok: true,
      data: { equipmentType: "general" },
    });
    expect(parseNameplateExtractionJson('{"equipmentType":123}').ok).toBe(false);
    expect(parseNameplateExtractionJson("no json here").ok).toBe(false);
  });

  it("normalizes Persian digits and trims whitespace in nameplate handoffs and snapshots", () => {
    const parsed = parseNameplateExtractionJson(
      JSON.stringify({
        equipmentType: "motor",
        tagNo: "  M-301  ",
        manufacturer: "  Siemens AG  ",
        powerKw: "۷۵",
        voltageV: "۴۰۰",
        powerFactor: "۰.۸۹",
      }),
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    // Simulate an in-progress user edit containing Persian digits and surrounding spaces
    const edited = {
      ...parsed.data,
      manufacturer: "  Siemens AG  ",
      powerKw: " ۷۵ ",
      voltageV: "۴۰۰",
      powerFactor: "۰.۸۹",
    };
    const handoffs = buildNameplateHandoffTargets(edited);
    expect(handoffs.some((h) => h.route === "/electrical?tab=power&kw=75&v=400&pf=0.89")).toBe(
      true,
    );
    const snap = buildNameplateSnapshotDraft(edited);
    expect(snap.inputs.some((i) => i.value === "Siemens AG")).toBe(true);
  });

  it("reports ok:false when appendAiMessages runs without IndexedDB", async () => {
    vi.stubGlobal("indexedDB", undefined);
    const res = await appendAiMessages([
      { id: "m-1", role: "user", content: "Test", createdAt: 100 },
    ]);
    expect(res.ok).toBe(false);
    expect(res.error).toBeTruthy();
    expect(res.data).toHaveLength(1);
  });

  it("builds pump, material, and flange handoff deep-links and filters invalid copilot links", () => {
    const pumpParsed = parseNameplateExtractionJson(
      JSON.stringify({
        equipmentType: "pump",
        flowM3h: "120",
        headM: "45",
        rpm: "2950",
        materialGrade: "ASTM A312 TP316L",
        pressureClass: "Class 300",
        nps: '4"',
      }),
    );
    expect(pumpParsed.ok).toBe(true);
    if (pumpParsed.ok) {
      const targets = buildNameplateHandoffTargets(pumpParsed.data);
      expect(targets.some((t) => t.route === "/plant-equipment?tab=pumps&q=120&h=45&n=2950")).toBe(
        true,
      );
      expect(targets.some((t) => t.route === "/materials?tab=explorer&q=ASTM+A312+TP316L")).toBe(
        true,
      );
      expect(
        targets.some((t) => t.route === "/mechanical?tab=pipes&sub=flanges&class=300&nps=4%22"),
      ).toBe(true);
    }

    const safe = parseCopilotSuggestedLink(
      'Check motor FLA.\n```metra-link\n{"route":"/electrical?tab=power&kw=45","labelFa":"برق","labelEn":"Electrical"}\n```',
    );
    expect(safe.suggestion?.route).toBe("/electrical?tab=power&kw=45");
    expect(safe.cleanText).toBe("Check motor FLA.");

    const unsafe = parseCopilotSuggestedLink(
      'Bad link.\n```metra-link\n{"route":"https://evil.example/phish","labelFa":"x","labelEn":"x"}\n```',
    );
    expect(unsafe.suggestion).toBeNull();
  });

  it("stores API key in sessionStorage by default and never leaks into MOD-08 backup JSON", () => {
    const secret = "sk-secret-do-not-export-999";
    writeStoredApiKey(secret, false);
    expect(sessionStorage.getItem("metra.ai.apikey.session.v1")).toBe(secret);
    expect(localStorage.getItem("metra.ai.apikey.local.v1")).toBeNull();
    expect(readStoredApiKey()).toBe(secret);

    writeStoredApiKey(secret, true);
    expect(sessionStorage.getItem("metra.ai.apikey.session.v1")).toBeNull();
    expect(localStorage.getItem("metra.ai.apikey.local.v1")).toBe(secret);

    const backupPayload: WorkspaceBackupPayload = {
      schemaVersion: 1,
      app: "METRA",
      exportedAt: "2026-12-27T12:00:00.000Z",
      projects: [
        {
          id: "prj-1",
          code: "MTR-PRJ-001",
          title: "Test Project",
          client: "",
          discipline: "multi-discipline",
          engineer: "",
          revision: "Rev. 0",
          docStatus: "IFA",
          revisionHistory: [],
          notes: "",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      calculationSheets: [
        {
          id: "s-1",
          projectId: "prj-1",
          moduleId: "workbench",
          toolTitle: { fa: "تست", en: "Test" },
          route: "/workbench",
          standardRefs: [ISO_7200_STANDARD_REF],
          inputs: [],
          outputs: [{ label: { fa: "نتیجه", en: "Result" }, value: "100" }],
          userNote: "",
          frozen: false,
          order: 0,
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      bookmarks: [],
    };
    const serialized = JSON.stringify(backupPayload);
    expect(serialized).not.toContain(secret);
    expect(serialized).not.toContain("apiKey");

    clearStoredApiKey();
    expect(readStoredApiKey()).toBe("");
  });

  it("enforces route-specific timeouts, alternates chat history, and localizes errors (QA-115/QA-119/QA-121/QA-122)", () => {
    expect(getRouteTimeoutMs("health_check_and_json")).toBe(20_000);
    expect(getRouteTimeoutMs("copilot_default")).toBe(45_000);
    expect(getRouteTimeoutMs("iran_backup_and_light")).toBe(75_000);
    expect(getRouteTimeoutMs("formal_qa_writer")).toBe(60_000);
    expect(getRouteTimeoutMs("vision_routine")).toBe(60_000);
    expect(getRouteTimeoutMs("vision_heavy_ocr")).toBe(60_000);
    expect(getRouteTimeoutMs("stt_voice")).toBe(60_000);
    expect(getRouteTimeoutMs("deep_reasoning")).toBe(120_000);

    const sanitized = sanitizeChatHistory(
      [
        { role: "assistant", content: "Orphan leading reply" },
        { role: "user", content: "First question" },
        { role: "user", content: "Second consecutive question" },
        { role: "assistant", content: "Answer 1" },
        { role: "assistant", content: "   " },
        { role: "user", content: "Orphan failed user question" },
      ],
      "Fresh retry question",
    );
    expect(sanitized.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(sanitized[0]?.content).toBe("Second consecutive question");
    expect(sanitized[2]?.content).toBe("Fresh retry question");

    const faTimeout = formatLocalizedAiError(
      new AiClientError(
        "timeout",
        "Request timed out after 45000 ms.",
        undefined,
        "Timeout · 45 s",
      ),
      "fa",
    );
    expect(faTimeout.message).not.toContain("Request timed out");
    expect(faTimeout.techDetail).toBe("Timeout · 45 s");

    const enBadReq = formatLocalizedAiError(
      new AiClientError("bad-request", "bad req", 400, "HTTP 400"),
      "en",
    );
    expect(enBadReq.techDetail).toBe("HTTP 400");
  });

  it("allows MOD-10 /process-piping links in parseCopilotSuggestedLink and rejects unknown paths (M-02)", () => {
    const b313 = parseCopilotSuggestedLink(
      'Check ASME B31.3 wall thickness:\n```metra-link\n{"route":"/process-piping?tab=thickness","labelFa":"ضخامت لوله B31.3","labelEn":"B31.3 Wall Thickness"}\n```',
    );
    expect(b313.suggestion?.route).toBe("/process-piping?tab=thickness");

    const c680 = parseCopilotSuggestedLink(
      'Check insulation:\n```metra-link\n{"route":"/process-piping?tab=insulation","labelFa":"عایق حرارتی","labelEn":"Thermal Insulation"}\n```',
    );
    expect(c680.suggestion?.route).toBe("/process-piping?tab=insulation");

    const evil = parseCopilotSuggestedLink(
      'Nope:\n```metra-link\n{"route":"/evil-path?tab=x","labelFa":"x","labelEn":"x"}\n```',
    );
    expect(evil.suggestion).toBeNull();
  });

  it("converts stray LaTeX formulas to clean Unicode and parses safe markdown blocks (QA-114)", () => {
    expect(convertLatexToUnicode("S = \\frac{\\sqrt{I^2 \\cdot t}}{k}")).toBe("S = √(I² · t) / k");
    expect(
      convertLatexToUnicode("I = \\frac{P}{\\sqrt{3} \\cdot V \\cdot \\cos\\varphi \\cdot \\eta}"),
    ).toBe("I = P / (√3 · V · cosφ · η)");

    const blocks = parseAiMessageBlocks(
      [
        "### Motor Check",
        "Use **IEC 60034-1** with `400 V` supply.",
        "\\[I = \\frac{P}{\\sqrt{3} \\cdot V \\cdot \\cos\\varphi \\cdot \\eta}\\]",
        "- Verify `cosφ`",
        "- Run MOD-05",
      ].join("\n"),
    );
    expect(blocks.some((b) => b.kind === "heading" && b.text === "Motor Check")).toBe(true);
    expect(blocks.some((b) => b.kind === "math" && b.text === "I = P / (√3 · V · cosφ · η)")).toBe(
      true,
    );
    expect(blocks.some((b) => b.kind === "ul" && b.items.length === 2)).toBe(true);
  });

  it("converts imperial nameplate values deterministically via EngineeringDecimal (QA-116)", () => {
    const parsed = parseNameplateExtractionJson(
      JSON.stringify({
        equipmentType: "pump",
        powerHp: "15",
        flowGpm: "10",
        pressurePsi: "2050",
        headFt: "100",
        temperatureF: "140",
        voltageV: "460 V",
      }),
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const { extraction, conversions } = applyDeterministicImperialConversions(parsed.data);
    expect(extraction.powerKw).toBe("11.19");
    expect(extraction.flowM3h).toBe("2.27");
    expect(extraction.pressureBar).toBe("141.34");
    expect(extraction.headM).toBe("30.48");
    expect(extraction.temperatureC).toBe("60");
    expect(conversions).toHaveLength(5);
    expect(extraction.notes).toContain("NIST SP 811");

    const handoffs = buildNameplateHandoffTargets({ ...extraction, voltageV: "460 V" });
    expect(handoffs.some((h) => h.route.includes("v=460"))).toBe(true);
  });

  it("encodes valid 16 kHz mono PCM-16 WAV headers and uses STT-specific error copy (QA-120)", async () => {
    const samples = new Float32Array([0, 0.5, -0.5, 1]);
    const wav = encodeMonoPcm16Wav(samples, 16000);
    expect(wav.type).toBe("audio/wav");
    expect(wav.size).toBe(44 + samples.length * 2);

    const bytes = new Uint8Array(await wav.arrayBuffer());
    const view = new DataView(bytes.buffer);
    const ascii = (start: number, len: number) =>
      String.fromCharCode(...bytes.slice(start, start + len));
    expect(ascii(0, 4)).toBe("RIFF");
    expect(view.getUint32(4, true)).toBe(36 + samples.length * 2);
    expect(ascii(8, 4)).toBe("WAVE");
    expect(ascii(12, 4)).toBe("fmt ");
    expect(view.getUint32(16, true)).toBe(16);
    expect(view.getUint16(20, true)).toBe(1);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint32(28, true)).toBe(32000);
    expect(view.getUint16(32, true)).toBe(2);
    expect(view.getUint16(34, true)).toBe(16);
    expect(ascii(36, 4)).toBe("data");
    expect(view.getUint32(40, true)).toBe(samples.length * 2);

    let capturedFilename = "";
    const mockFetch: FetchLike = async (_url, init) => {
      const body = init?.body;
      if (body instanceof FormData) {
        const fileEntry = body.get("file");
        if (fileEntry instanceof File) capturedFilename = fileEntry.name;
      }
      return new Response(JSON.stringify({ text: "موتور 45 کیلووات" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
    await transcribeAudioWithWhisper({
      audioBlob: wav,
      language: "fa",
      settings: { ...DEFAULT_AI_SETTINGS, enableIranFallback: false },
      apiKey: "test-key",
      fetchFn: mockFetch,
    });
    expect(capturedFilename).toBe("dictation.wav");

    const sttErrFa = formatLocalizedAiError(
      new AiClientError("bad-request", "ebml error", 400, "HTTP 400"),
      "fa",
      "stt",
    );
    expect(sttErrFa.message).toContain("صوتی");
    expect(sttErrFa.message).not.toContain("کوتاه‌تر کردن پرسش");
  });

  it("parses GFM pipe tables and horizontal rules safely (QA-123)", () => {
    const blocks = parseAiMessageBlocks(
      [
        "### جدول مرجع",
        "| استاندارد | سطح مقطع | کاربرد |",
        "| --- | :---: | ---: |",
        "| IEC 60364-5-54 | 16 mm² | ارتینگ |",
        "| ASME B31.3 | SCH 40S | پایپینگ |",
        "---",
        "خلاصه نهایی",
      ].join("\n"),
    );

    const table = blocks.find((b) => b.kind === "table");
    expect(table).toBeDefined();
    if (table && table.kind === "table") {
      expect(table.headers).toEqual(["استاندارد", "سطح مقطع", "کاربرد"]);
      expect(table.rows).toHaveLength(2);
      expect(table.rows[0]).toEqual(["IEC 60364-5-54", "16 mm²", "ارتینگ"]);
      expect(table.rows[1]).toEqual(["ASME B31.3", "SCH 40S", "پایپینگ"]);
      expect(table.rows.flat().join(" ")).not.toContain("|");
    }
    expect(blocks.some((b) => b.kind === "hr")).toBe(true);
    expect(blocks.some((b) => b.kind === "paragraph" && b.text === "خلاصه نهایی")).toBe(true);
  });

  it("preserves SCH 40S, inline Unicode equations, and IEC 60364-5-54 as intact LTR spans (QA-124)", () => {
    const ltr = (s: string) =>
      splitBidiSegments(s)
        .filter((seg) => seg.isLtr)
        .map((seg) => seg.text);
    expect(ltr("در NPS 12، ضخامت SCH 40S حدود 9.53 mm است.")).toEqual([
      "NPS 12",
      "SCH 40S",
      "9.53 mm",
    ]);
    expect(ltr("جریان تقریبی از رابطه I = P / (√3 × V × cosφ) به دست می‌آید.")).toEqual([
      "I = P / (√3 × V × cosφ)",
    ]);
    expect(ltr("راهنمای ارتینگ IEC 60364-5-54")).toEqual(["IEC 60364-5-54"]);
  });

  it("overrides rough LLM SI guesses with exact NIST SP 811 conversions and maps HPU dual handoffs (QA-125)", () => {
    const parsed = parseNameplateExtractionJson(
      JSON.stringify({
        equipmentType: "Hydraulic Power Unit",
        pressurePsi: "2400",
        pressureBar: "165.5",
        flowGpm: "10",
        voltageV: "460",
      }),
    );
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.equipmentType).toBe("general");
    const { extraction } = applyDeterministicImperialConversions(parsed.data);
    expect(extraction.pressureBar).toBe("165.47");
    expect(extraction.flowM3h).toBe("2.27");

    const handoffs = buildNameplateHandoffTargets(parsed.data);
    expect(handoffs.some((h) => h.route === "/electrical?tab=power&v=460")).toBe(true);
    expect(handoffs.some((h) => h.route === "/plant-equipment?tab=pumps&q=2.27")).toBe(true);
  });
});
