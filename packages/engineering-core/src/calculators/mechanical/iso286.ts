import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 286-1 / ISO 286-2",
  edition: "2010",
  publisher: "ISO",
  clause: "Tables 1, 2 & 3 (IT5–IT11, Holes & Shafts)",
  notes:
    "Official ISO 286-1:2010 standard tolerance grades and fundamental deviations for nominal sizes > 1 mm up to 500 mm. Zero extrapolation outside published range.",
  verifiedByTest: true,
});

export interface DiameterStep {
  readonly minExclusive: number;
  readonly maxInclusive: number;
}

export const ISO286_STEPS: readonly DiameterStep[] = Object.freeze([
  { minExclusive: 1, maxInclusive: 3 },
  { minExclusive: 3, maxInclusive: 6 },
  { minExclusive: 6, maxInclusive: 10 },
  { minExclusive: 10, maxInclusive: 18 },
  { minExclusive: 18, maxInclusive: 30 },
  { minExclusive: 30, maxInclusive: 50 },
  { minExclusive: 50, maxInclusive: 80 },
  { minExclusive: 80, maxInclusive: 120 },
  { minExclusive: 120, maxInclusive: 180 },
  { minExclusive: 180, maxInclusive: 250 },
  { minExclusive: 250, maxInclusive: 315 },
  { minExclusive: 315, maxInclusive: 400 },
  { minExclusive: 400, maxInclusive: 500 },
]);

export type ItGrade = 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** ISO 286-1:2010 Table 1 — Standard tolerance grades in micrometers (µm). */
const IT_TABLE_UM: Readonly<Record<ItGrade, readonly string[]>> = Object.freeze({
  5: ["4", "5", "6", "8", "9", "11", "13", "15", "18", "20", "23", "25", "27"],
  6: ["6", "8", "9", "11", "13", "16", "19", "22", "25", "29", "32", "36", "40"],
  7: ["10", "12", "15", "18", "21", "25", "30", "35", "40", "46", "52", "57", "63"],
  8: ["14", "18", "22", "27", "33", "39", "46", "54", "63", "72", "81", "89", "97"],
  9: ["25", "30", "36", "43", "52", "62", "74", "87", "100", "115", "130", "140", "155"],
  10: ["40", "48", "58", "70", "84", "100", "120", "140", "160", "185", "210", "230", "250"],
  11: ["60", "75", "90", "110", "130", "160", "190", "220", "250", "290", "320", "360", "400"],
});

/** ISO 286-1:2010 Table 2 — Shaft upper deviation es (µm) for d, e, f, g. */
const SHAFT_ES_UM = Object.freeze({
  d: [
    "-20",
    "-30",
    "-40",
    "-50",
    "-65",
    "-80",
    "-100",
    "-120",
    "-145",
    "-170",
    "-190",
    "-210",
    "-230",
  ],
  e: [
    "-14",
    "-20",
    "-25",
    "-32",
    "-40",
    "-50",
    "-60",
    "-72",
    "-85",
    "-100",
    "-110",
    "-125",
    "-135",
  ],
  f: ["-6", "-10", "-13", "-16", "-20", "-25", "-30", "-36", "-43", "-50", "-56", "-62", "-68"],
  g: ["-2", "-4", "-5", "-6", "-7", "-9", "-10", "-12", "-14", "-15", "-17", "-18", "-20"],
});

/** ISO 286-1:2010 Table 2 — Shaft lower deviation ei (µm) for k (IT4–IT7), m, n, p. */
const SHAFT_EI_UM = Object.freeze({
  k: ["0", "1", "1", "1", "2", "2", "2", "3", "3", "4", "4", "4", "5"],
  m: ["2", "4", "6", "7", "8", "9", "11", "13", "15", "17", "20", "21", "23"],
  n: ["4", "8", "10", "12", "15", "17", "20", "23", "27", "31", "34", "37", "40"],
  p: ["6", "12", "15", "18", "22", "26", "32", "37", "43", "50", "56", "62", "68"],
});

interface SubStepDeviation {
  readonly maxInclusive: number;
  readonly eiUm: string;
}

/** ISO 286-1:2010 Table 2 sub-steps for shaft r and s lower deviation ei (µm). */
const SHAFT_R_EI: readonly SubStepDeviation[] = Object.freeze([
  { maxInclusive: 3, eiUm: "10" },
  { maxInclusive: 6, eiUm: "15" },
  { maxInclusive: 10, eiUm: "19" },
  { maxInclusive: 18, eiUm: "23" },
  { maxInclusive: 30, eiUm: "28" },
  { maxInclusive: 50, eiUm: "34" },
  { maxInclusive: 65, eiUm: "41" },
  { maxInclusive: 80, eiUm: "43" },
  { maxInclusive: 100, eiUm: "51" },
  { maxInclusive: 120, eiUm: "54" },
  { maxInclusive: 140, eiUm: "63" },
  { maxInclusive: 160, eiUm: "65" },
  { maxInclusive: 180, eiUm: "68" },
  { maxInclusive: 200, eiUm: "77" },
  { maxInclusive: 225, eiUm: "80" },
  { maxInclusive: 250, eiUm: "84" },
  { maxInclusive: 280, eiUm: "94" },
  { maxInclusive: 315, eiUm: "98" },
  { maxInclusive: 355, eiUm: "108" },
  { maxInclusive: 400, eiUm: "114" },
  { maxInclusive: 450, eiUm: "126" },
  { maxInclusive: 500, eiUm: "132" },
]);

const SHAFT_S_EI: readonly SubStepDeviation[] = Object.freeze([
  { maxInclusive: 3, eiUm: "14" },
  { maxInclusive: 6, eiUm: "19" },
  { maxInclusive: 10, eiUm: "23" },
  { maxInclusive: 18, eiUm: "28" },
  { maxInclusive: 30, eiUm: "35" },
  { maxInclusive: 50, eiUm: "43" },
  { maxInclusive: 65, eiUm: "53" },
  { maxInclusive: 80, eiUm: "59" },
  { maxInclusive: 100, eiUm: "71" },
  { maxInclusive: 120, eiUm: "79" },
  { maxInclusive: 140, eiUm: "92" },
  { maxInclusive: 160, eiUm: "100" },
  { maxInclusive: 180, eiUm: "108" },
  { maxInclusive: 200, eiUm: "122" },
  { maxInclusive: 225, eiUm: "130" },
  { maxInclusive: 250, eiUm: "140" },
  { maxInclusive: 280, eiUm: "158" },
  { maxInclusive: 315, eiUm: "170" },
  { maxInclusive: 355, eiUm: "190" },
  { maxInclusive: 400, eiUm: "208" },
  { maxInclusive: 450, eiUm: "232" },
  { maxInclusive: 500, eiUm: "252" },
]);

/** ISO 286-1:2010 Table 3 delta rule Δ = IT7 - IT6 (µm) for K, M, N, P holes (> 3 mm). */
const HOLE_DELTA_IT7_IT6_UM: readonly string[] = Object.freeze([
  "0",
  "4",
  "6",
  "7",
  "8",
  "9",
  "11",
  "13",
  "15",
  "17",
  "20",
  "21",
  "23",
]);

export const HOLE_ZONES = [
  "H6",
  "H7",
  "H8",
  "H9",
  "H11",
  "G7",
  "F7",
  "JS7",
  "K7",
  "M7",
  "N7",
  "P7",
] as const;
export type HoleZone = (typeof HOLE_ZONES)[number];

export const SHAFT_ZONES = [
  "h5",
  "h6",
  "h7",
  "h9",
  "g5",
  "g6",
  "f6",
  "f7",
  "e8",
  "d9",
  "js5",
  "js6",
  "k5",
  "k6",
  "m5",
  "m6",
  "n6",
  "p6",
  "r6",
  "s6",
] as const;
export type ShaftZone = (typeof SHAFT_ZONES)[number];

export interface ToleranceZonePreset {
  readonly id: string;
  readonly hole: HoleZone;
  readonly shaft: ShaftZone;
  readonly label: string;
  readonly fitEn: string;
  readonly fitFa: string;
}

export const ISO286_FIT_PRESETS: readonly ToleranceZonePreset[] = Object.freeze([
  {
    id: "H7-g6",
    hole: "H7",
    shaft: "g6",
    label: "H7/g6",
    fitEn: "Sliding / location clearance fit",
    fitFa: "انطباق لقی لغزشی دقیق",
  },
  {
    id: "H7-h6",
    hole: "H7",
    shaft: "h6",
    label: "H7/h6",
    fitEn: "Close sliding / locating fit",
    fitFa: "انطباق لغزشی نزدیک (پایه صفر)",
  },
  {
    id: "H8-f7",
    hole: "H8",
    shaft: "f7",
    label: "H8/f7",
    fitEn: "Close running clearance fit",
    fitFa: "انطباق لقی دوار استاندارد",
  },
  {
    id: "H7-k6",
    hole: "H7",
    shaft: "k6",
    label: "H7/k6",
    fitEn: "Transition locating fit",
    fitFa: "انطباق انتقالی (ثابت‌کننده)",
  },
  {
    id: "H7-p6",
    hole: "H7",
    shaft: "p6",
    label: "H7/p6",
    fitEn: "Light press interference fit",
    fitFa: "انطباق تداخلی پرسی سبک",
  },
]);

export type FitClassification = "clearance" | "transition" | "interference";

export interface Iso286ZoneResult {
  readonly zone: string;
  readonly upperUm: Decimal;
  readonly lowerUm: Decimal;
  readonly toleranceUm: Decimal;
  readonly maxMm: Decimal;
  readonly minMm: Decimal;
  readonly upperUmFormatted: string;
  readonly lowerUmFormatted: string;
  readonly toleranceUmFormatted: string;
  readonly maxMmFormatted: string;
  readonly minMmFormatted: string;
}

export interface Iso286FitResult {
  readonly ok: true;
  readonly nominalMm: Decimal;
  readonly nominalFormatted: string;
  readonly stepLabel: string;
  readonly hole: Iso286ZoneResult;
  readonly shaft: Iso286ZoneResult;
  readonly maxClearanceUm: Decimal;
  readonly minClearanceUm: Decimal;
  readonly maxClearanceFormatted: string;
  readonly minClearanceFormatted: string;
  readonly classification: FitClassification;
}

export interface Iso286FitFailure {
  readonly ok: false;
  readonly error: "invalid-diameter" | "out-of-range" | "unsupported-zone";
  readonly validRangeLabel: string;
}

export type Iso286FitOutput = Iso286FitResult | Iso286FitFailure;

function findStepIndex(nominalMm: Decimal): number {
  for (let i = 0; i < ISO286_STEPS.length; i++) {
    const step = ISO286_STEPS[i];
    if (step && nominalMm.gt(step.minExclusive) && nominalMm.lte(step.maxInclusive)) {
      return i;
    }
  }
  return -1;
}

function findSubStepEi(nominalMm: Decimal, table: readonly SubStepDeviation[]): Decimal {
  for (const row of table) {
    if (nominalMm.lte(row.maxInclusive)) return dec(row.eiUm);
  }
  return dec(table[table.length - 1]?.eiUm ?? "0");
}

function parseZoneGrade(zone: string): { letter: string; grade: ItGrade } | null {
  const match = /^(JS|js|[A-Za-z])(\d+)$/.exec(zone);
  if (!match) return null;
  const letter = match[1] ?? "";
  const grade = Number(match[2]);
  if (![5, 6, 7, 8, 9, 10, 11].includes(grade)) return null;
  return { letter, grade: grade as ItGrade };
}

function computeHoleDeviationsUm(
  zone: HoleZone,
  stepIdx: number,
): { upper: Decimal; lower: Decimal } | null {
  const parsed = parseZoneGrade(zone);
  if (!parsed) return null;
  const it = dec(IT_TABLE_UM[parsed.grade][stepIdx] ?? "0");
  const delta = dec(HOLE_DELTA_IT7_IT6_UM[stepIdx] ?? "0");

  switch (parsed.letter) {
    case "H":
      return { lower: dec("0"), upper: it };
    case "G": {
      const ei = dec(SHAFT_ES_UM.g[stepIdx] ?? "0").neg();
      return { lower: ei, upper: ei.plus(it) };
    }
    case "F": {
      const ei = dec(SHAFT_ES_UM.f[stepIdx] ?? "0").neg();
      return { lower: ei, upper: ei.plus(it) };
    }
    case "JS": {
      // ISO 286-1:2010 / ISO 286-2:2010 defines JS/js as exact ±IT/2 (ES - EI === IT),
      // superseding the older 1988 ±floor(IT/2) rounding for odd IT grades.
      const half = it.div("2");
      return { lower: half.neg(), upper: half };
    }
    case "K": {
      const es =
        stepIdx === 0
          ? dec("0")
          : dec(SHAFT_EI_UM.k[stepIdx] ?? "0")
              .neg()
              .plus(delta);
      return { upper: es, lower: es.minus(it) };
    }
    case "M": {
      const es =
        stepIdx === 0
          ? dec(SHAFT_EI_UM.m[0] ?? "0").neg()
          : dec(SHAFT_EI_UM.m[stepIdx] ?? "0")
              .neg()
              .plus(delta);
      return { upper: es, lower: es.minus(it) };
    }
    case "N": {
      const es =
        stepIdx === 0
          ? dec(SHAFT_EI_UM.n[0] ?? "0").neg()
          : dec(SHAFT_EI_UM.n[stepIdx] ?? "0")
              .neg()
              .plus(delta);
      return { upper: es, lower: es.minus(it) };
    }
    case "P": {
      const es =
        stepIdx === 0
          ? dec(SHAFT_EI_UM.p[0] ?? "0").neg()
          : dec(SHAFT_EI_UM.p[stepIdx] ?? "0")
              .neg()
              .plus(delta);
      return { upper: es, lower: es.minus(it) };
    }
    default:
      return null;
  }
}

function computeShaftDeviationsUm(
  zone: ShaftZone,
  nominalMm: Decimal,
  stepIdx: number,
): { upper: Decimal; lower: Decimal } | null {
  const parsed = parseZoneGrade(zone);
  if (!parsed) return null;
  const it = dec(IT_TABLE_UM[parsed.grade][stepIdx] ?? "0");

  switch (parsed.letter) {
    case "h":
      return { upper: dec("0"), lower: it.neg() };
    case "g": {
      const es = dec(SHAFT_ES_UM.g[stepIdx] ?? "0");
      return { upper: es, lower: es.minus(it) };
    }
    case "f": {
      const es = dec(SHAFT_ES_UM.f[stepIdx] ?? "0");
      return { upper: es, lower: es.minus(it) };
    }
    case "e": {
      const es = dec(SHAFT_ES_UM.e[stepIdx] ?? "0");
      return { upper: es, lower: es.minus(it) };
    }
    case "d": {
      const es = dec(SHAFT_ES_UM.d[stepIdx] ?? "0");
      return { upper: es, lower: es.minus(it) };
    }
    case "js": {
      // Exact ±IT/2 per ISO 286-1:2010 (es - ei === IT).
      const half = it.div("2");
      return { upper: half, lower: half.neg() };
    }
    case "k": {
      const ei = dec(SHAFT_EI_UM.k[stepIdx] ?? "0");
      return { lower: ei, upper: ei.plus(it) };
    }
    case "m": {
      const ei = dec(SHAFT_EI_UM.m[stepIdx] ?? "0");
      return { lower: ei, upper: ei.plus(it) };
    }
    case "n": {
      const ei = dec(SHAFT_EI_UM.n[stepIdx] ?? "0");
      return { lower: ei, upper: ei.plus(it) };
    }
    case "p": {
      const ei = dec(SHAFT_EI_UM.p[stepIdx] ?? "0");
      return { lower: ei, upper: ei.plus(it) };
    }
    case "r": {
      const ei = findSubStepEi(nominalMm, SHAFT_R_EI);
      return { lower: ei, upper: ei.plus(it) };
    }
    case "s": {
      const ei = findSubStepEi(nominalMm, SHAFT_S_EI);
      return { lower: ei, upper: ei.plus(it) };
    }
    default:
      return null;
  }
}

function formatSignedUm(value: Decimal): string {
  const isInt = value.isInteger();
  const formatted = formatEngineering(value, {
    decimalPlaces: isInt ? 0 : 1,
    trimTrailingZeros: !isInt,
  });
  return value.gt(0) ? `+${formatted}` : formatted;
}

function buildZoneResult(
  zone: string,
  nominalMm: Decimal,
  devUm: { upper: Decimal; lower: Decimal },
): Iso286ZoneResult {
  const toleranceUm = devUm.upper.minus(devUm.lower);
  const maxMm = nominalMm.plus(devUm.upper.div("1000"));
  const minMm = nominalMm.plus(devUm.lower.div("1000"));

  return {
    zone,
    upperUm: devUm.upper,
    lowerUm: devUm.lower,
    toleranceUm,
    maxMm,
    minMm,
    upperUmFormatted: formatSignedUm(devUm.upper),
    lowerUmFormatted: formatSignedUm(devUm.lower),
    toleranceUmFormatted: formatEngineering(toleranceUm, {
      decimalPlaces: toleranceUm.isInteger() ? 0 : 1,
      trimTrailingZeros: !toleranceUm.isInteger(),
    }),
    maxMmFormatted: formatEngineering(maxMm, { decimalPlaces: 4, trimTrailingZeros: false }),
    minMmFormatted: formatEngineering(minMm, { decimalPlaces: 4, trimTrailingZeros: false }),
  };
}

export function calculateIso286Fit(
  nominalInput: DecimalInput,
  holeZone: HoleZone,
  shaftZone: ShaftZone,
): Iso286FitOutput {
  const nominalMm = tryDec(nominalInput);
  if (!nominalMm || nominalMm.lte(0)) {
    return {
      ok: false,
      error: "invalid-diameter",
      validRangeLabel: "> 1 to 500 mm",
    };
  }
  const stepIdx = findStepIndex(nominalMm);
  if (stepIdx < 0) {
    return {
      ok: false,
      error: "out-of-range",
      validRangeLabel: "> 1 to 500 mm",
    };
  }
  const step = ISO286_STEPS[stepIdx];
  const holeDev = computeHoleDeviationsUm(holeZone, stepIdx);
  const shaftDev = computeShaftDeviationsUm(shaftZone, nominalMm, stepIdx);
  if (!step || !holeDev || !shaftDev) {
    return {
      ok: false,
      error: "unsupported-zone",
      validRangeLabel: "> 1 to 500 mm",
    };
  }

  const hole = buildZoneResult(holeZone, nominalMm, holeDev);
  const shaft = buildZoneResult(shaftZone, nominalMm, shaftDev);

  const maxClearanceUm = hole.upperUm.minus(shaft.lowerUm);
  const minClearanceUm = hole.lowerUm.minus(shaft.upperUm);

  const classification: FitClassification = minClearanceUm.gte(0)
    ? "clearance"
    : maxClearanceUm.lte(0)
      ? "interference"
      : "transition";

  return {
    ok: true,
    nominalMm,
    nominalFormatted: formatEngineering(nominalMm, { sigFigs: 6, trimTrailingZeros: true }),
    stepLabel: `>${step.minExclusive}–${step.maxInclusive} mm`,
    hole,
    shaft,
    maxClearanceUm,
    minClearanceUm,
    maxClearanceFormatted: formatSignedUm(maxClearanceUm),
    minClearanceFormatted: formatSignedUm(minClearanceUm),
    classification,
  };
}

export interface ParsedIso286Query {
  readonly nominal: string;
  readonly hole: HoleZone;
  readonly shaft: ShaftZone;
}

const PERSIAN_ARABIC_DIGITS: Readonly<Record<string, string>> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

function normalizeDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_ARABIC_DIGITS[ch] ?? ch);
}

/**
 * Parses bilingual quick queries such as "50 H7/g6", "Ø50 mm H7/p6", or "۵۰ H7/g6".
 */
export function parseIso286Query(raw: string): ParsedIso286Query | null {
  const normalized = normalizeDigits(raw).trim();
  const match =
    /^(?:[Øø]\s*)?(\d+(?:\.\d+)?)\s*(?:mm|میلی‌متر|میلیمتر)?\s+([A-Za-z]{1,2}\d{1,2})\s*\/\s*([A-Za-z]{1,2}\d{1,2})$/.exec(
      normalized,
    );
  if (!match) return null;
  const nominal = match[1] ?? "";
  const rawHole = (match[2] ?? "").toUpperCase();
  const rawShaft = (match[3] ?? "").toLowerCase();
  if (!(HOLE_ZONES as readonly string[]).includes(rawHole)) return null;
  if (!(SHAFT_ZONES as readonly string[]).includes(rawShaft)) return null;
  return {
    nominal,
    hole: rawHole as HoleZone,
    shaft: rawShaft as ShaftZone,
  };
}
