import { z } from "zod";
import { toLatinDigits } from "../text/normalize.js";

export const NAMEPLATE_EQUIPMENT_TYPES = [
  "motor",
  "pump",
  "valve",
  "flange",
  "instrument",
  "exchanger",
  "general",
] as const;

export type NameplateEquipmentType = (typeof NAMEPLATE_EQUIPMENT_TYPES)[number];

const PLACEHOLDER_RE = /^(?:n\/?a|none|null|unknown|-+|—|–|\?)$/i;
const LEADING_DECIMAL_RE = /^[+-]?\d+(?:\.\d+)?/;

function normalizeOptionalText(raw: unknown): string | null | undefined {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? String(raw) : null;
  }
  if (typeof raw !== "string") return raw as string;
  const trimmed = raw.trim();
  if (!trimmed || PLACEHOLDER_RE.test(trimmed)) return null;
  return trimmed;
}

function normalizeOptionalDecimal(raw: unknown): string | null {
  if (raw === undefined || raw === null) return null;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? String(raw) : null;
  }
  if (typeof raw !== "string") return null;
  const trimmed = toLatinDigits(raw).trim().replace(/٬/g, ",").replace(/[−–—]/g, "-");
  if (!trimmed || PLACEHOLDER_RE.test(trimmed)) return null;

  // Handle single decimal comma (e.g. "18,5 kW") or thousands commas ("1,500 rpm")
  let cleaned = trimmed;
  if (cleaned.includes(",") && !cleaned.includes(".")) {
    const commaMatch = cleaned.match(/^([+-]?\d{1,3}(?:,\d{3})+)(?:\s|$)/);
    if (commaMatch?.[1]) {
      cleaned = cleaned.replace(commaMatch[1], commaMatch[1].replace(/,/g, ""));
    } else {
      cleaned = cleaned.replace(",", ".");
    }
  } else if (cleaned.includes(",") && cleaned.includes(".")) {
    cleaned = cleaned.replace(/,/g, "");
  }

  const numMatch = cleaned.match(LEADING_DECIMAL_RE);
  return numMatch ? numMatch[0] : null;
}

const optionalCleanText = z.preprocess(
  (v) => normalizeOptionalText(v),
  z.string().trim().min(1).nullable(),
);

const optionalDecimalString = z.preprocess(
  (v) => normalizeOptionalDecimal(v),
  z.string().nullable(),
);

const standardCodesSchema = z.preprocess(
  (v) => {
    if (v === undefined || v === null) return [];
    if (Array.isArray(v)) {
      return v
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter((item) => item.length > 0 && !PLACEHOLDER_RE.test(item));
    }
    if (typeof v === "string") {
      return v
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && !PLACEHOLDER_RE.test(s));
    }
    return v;
  },
  z.array(z.string().trim().min(1)),
);

const EQUIPMENT_SYNONYM_RULES: readonly (readonly [RegExp, NameplateEquipmentType])[] = [
  [/\b(?:hydraulic\s+power\s+unit|hpu)\b/i, "general"],
  [/\b(?:motor|induction|synchronous|alternator|generator)\b/i, "motor"],
  [/\b(?:pump|impeller|centrifugal)\b/i, "pump"],
  [/\b(?:valve|actuator|psv|prv)\b/i, "valve"],
  [/\b(?:flange|blind|weld\s*neck|slip[- ]?on)\b/i, "flange"],
  [/\b(?:exchanger|condenser|reboiler|cooler|heater|tema)\b/i, "exchanger"],
  [
    /\b(?:instrument|transmitter|gauge|gage|sensor|rtd|thermocouple|meter|analyzer|switch)\b/i,
    "instrument",
  ],
];

const equipmentTypeSchema = z.preprocess((v) => {
  if (v === undefined || v === null) return "general";
  if (typeof v === "string") {
    const lower = v.trim().toLowerCase();
    if (!lower) return "general";
    if ((NAMEPLATE_EQUIPMENT_TYPES as readonly string[]).includes(lower)) {
      return lower;
    }
    for (const [pattern, mapped] of EQUIPMENT_SYNONYM_RULES) {
      if (pattern.test(lower)) {
        return mapped;
      }
    }
    return "general";
  }
  return v;
}, z.enum(NAMEPLATE_EQUIPMENT_TYPES));

export const NameplateExtractionSchema = z.object({
  equipmentType: equipmentTypeSchema,
  tagNo: optionalCleanText,
  manufacturer: optionalCleanText,
  model: optionalCleanText,
  serialNo: optionalCleanText,
  standardCodes: standardCodesSchema,
  powerKw: optionalDecimalString,
  powerHp: optionalDecimalString,
  voltageV: optionalDecimalString,
  currentA: optionalDecimalString,
  frequencyHz: optionalDecimalString,
  powerFactor: optionalDecimalString,
  rpm: optionalDecimalString,
  ipRating: optionalCleanText,
  atexMarking: optionalCleanText,
  flowM3h: optionalDecimalString,
  flowGpm: optionalDecimalString,
  headM: optionalDecimalString,
  headFt: optionalDecimalString,
  pressureBar: optionalDecimalString,
  pressurePsi: optionalDecimalString,
  temperatureC: optionalDecimalString,
  temperatureF: optionalDecimalString,
  nps: optionalCleanText,
  pressureClass: optionalCleanText,
  materialGrade: optionalCleanText,
  notes: optionalCleanText,
});

export type NameplateExtraction = z.infer<typeof NameplateExtractionSchema>;

/**
 * Extracts the first balanced JSON object from raw LLM output, stripping
 * optional markdown code fences (```json ... ```) cleanly.
 */
export function extractJsonObjectFromText(raw: string): string | null {
  const withoutFences = raw
    .replace(/```(?:json|JSON)?\s*\r?\n?/g, "")
    .replace(/```/g, "")
    .trim();
  const start = withoutFences.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < withoutFences.length; i++) {
    const ch = withoutFences[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return withoutFences.slice(start, i + 1);
      }
    }
  }
  return null;
}

export type ParseNameplateResult =
  | { readonly ok: true; readonly data: NameplateExtraction }
  | { readonly ok: false; readonly error: string };

export function parseNameplateExtractionJson(raw: string): ParseNameplateResult {
  const jsonSlice = extractJsonObjectFromText(raw);
  if (!jsonSlice) {
    return { ok: false, error: "No JSON object found in AI response." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonSlice);
  } catch {
    return { ok: false, error: "AI returned malformed JSON." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Nameplate payload must be a JSON object." };
  }

  const result = NameplateExtractionSchema.safeParse(parsed);
  if (!result.success) {
    const issue = result.error.issues[0];
    const pathLabel = issue?.path.length ? issue.path.join(".") : "root";
    return {
      ok: false,
      error: issue ? `${pathLabel}: ${issue.message}` : "Nameplate schema validation failed.",
    };
  }
  return { ok: true, data: result.data };
}
