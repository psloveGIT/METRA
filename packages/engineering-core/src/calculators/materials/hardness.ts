import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import { normalizeNumericInput, normalizePersian, toLatinDigits } from "../../text/normalize.js";
import type { HardnessScale, HardnessTableId } from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ASTM E140",
  edition: "2012b (R2019)",
  publisher: "ASTM",
  clause: "Tables 1, 1B, 2 & 3",
  clauseFa: "جداول 1، 1B، 2 و 3",
  notes:
    "Standard Hardness Conversion Tables for Non-Austenitic Steels (Table 1: HRC 20–68; Table 1B: HRB 41–100) and Austenitic Stainless Steel (Table 2 Sheet: HV/HRB/HRC; Table 3 Plate: HBW 60–100 HRB only) with exact piecewise-linear Decimal.js interpolation.",
  notesFa:
    "جداول استاندارد تبدیل سختی برای فولادهای غیرآستنیتی (جدول 1: HRC 20–68؛ جدول 1B: HRB 41–100) و فولاد زنگ‌نزن آستنیتی (جدول 2 ورق نازک: HV/HRB/HRC؛ جدول 3 ورق ضخیم: HBW فقط 60–100 HRB) با درونیابی خطی تکه‌ای دقیق Decimal.js.",
  verifiedByTest: true,
});

export interface HardnessAnchorRow {
  readonly hv: string;
  readonly hrc?: string;
  readonly hrb?: string;
  readonly hbw?: string;
  readonly utsMpa?: string;
  readonly utsKsi?: string;
}

export type HardnessColumnKey = "hrc" | "hrb" | "hbw" | "hv" | "utsMpa" | "utsKsi";

export interface HardnessScaleDomain {
  readonly min: string;
  readonly max: string;
}

export interface HardnessConvertedValue {
  readonly value: Decimal;
  readonly formatted: string;
}

export type HardnessConversionError =
  "invalid-number" | "below-min" | "above-max" | "unsupported-scale";

export interface HardnessConversionResult {
  readonly ok: true;
  readonly tableId: HardnessTableId;
  readonly fromScale: HardnessScale;
  readonly inputValue: Decimal;
  readonly hrc: HardnessConvertedValue | null;
  readonly hrb: HardnessConvertedValue | null;
  readonly hbw: HardnessConvertedValue | null;
  readonly hv: HardnessConvertedValue;
  readonly utsMpa: HardnessConvertedValue | null;
  readonly utsKsi: HardnessConvertedValue | null;
}

export interface HardnessConversionFailure {
  readonly ok: false;
  readonly tableId: HardnessTableId;
  readonly fromScale: HardnessScale;
  readonly error: HardnessConversionError;
  readonly domain: HardnessScaleDomain | null;
}

export type HardnessConversionOutput = HardnessConversionResult | HardnessConversionFailure;

/**
 * ASTM E140 Table 1 — Non-Austenitic Steels (HRC 20–68).
 * Brinell (10 mm tungsten-carbide ball, 3000 kgf) is omitted above 60 HRC (654 HBW).
 * Approximate tensile strength (UTS) is omitted above 55 HRC per standard table scope.
 */
export const ASTM_E140_TABLE_1_HRC: readonly HardnessAnchorRow[] = Object.freeze([
  { hv: "238", hrc: "20", hbw: "226", utsMpa: "760", utsKsi: "110" },
  { hv: "248", hrc: "22", hbw: "237", utsMpa: "795", utsKsi: "115" },
  { hv: "266", hrc: "25", hbw: "253", utsMpa: "850", utsKsi: "123" },
  { hv: "286", hrc: "28", hbw: "271", utsMpa: "905", utsKsi: "131" },
  { hv: "302", hrc: "30", hbw: "286", utsMpa: "950", utsKsi: "138" },
  { hv: "318", hrc: "32", hbw: "301", utsMpa: "1005", utsKsi: "146" },
  { hv: "345", hrc: "35", hbw: "327", utsMpa: "1075", utsKsi: "156" },
  { hv: "354", hrc: "36", hbw: "336", utsMpa: "1110", utsKsi: "161" },
  { hv: "372", hrc: "38", hbw: "353", utsMpa: "1180", utsKsi: "171" },
  { hv: "392", hrc: "40", hbw: "371", utsMpa: "1250", utsKsi: "181" },
  { hv: "412", hrc: "42", hbw: "390", utsMpa: "1340", utsKsi: "194" },
  { hv: "446", hrc: "45", hbw: "421", utsMpa: "1480", utsKsi: "215" },
  { hv: "484", hrc: "48", hbw: "455", utsMpa: "1640", utsKsi: "238" },
  { hv: "513", hrc: "50", hbw: "481", utsMpa: "1760", utsKsi: "255" },
  { hv: "544", hrc: "52", hbw: "512", utsMpa: "1880", utsKsi: "273" },
  { hv: "595", hrc: "55", hbw: "560", utsMpa: "2075", utsKsi: "301" },
  { hv: "653", hrc: "58", hbw: "615" },
  { hv: "697", hrc: "60", hbw: "654" },
  { hv: "772", hrc: "63" },
  { hv: "832", hrc: "65" },
  { hv: "865", hrc: "66" },
  { hv: "900", hrc: "67" },
  { hv: "940", hrc: "68" },
]);

/**
 * ASTM E140 Table 1B — Non-Austenitic Steels (HRB 41–100).
 * Kept cleanly separated from Table 1 (HRC) without synthetic blending anchors.
 */
export const ASTM_E140_TABLE_1B_HRB: readonly HardnessAnchorRow[] = Object.freeze([
  { hv: "85", hrb: "41", hbw: "85", utsMpa: "285", utsKsi: "41" },
  { hv: "93", hrb: "50", hbw: "93", utsMpa: "315", utsKsi: "46" },
  { hv: "100", hrb: "55", hbw: "100", utsMpa: "340", utsKsi: "49" },
  { hv: "107", hrb: "60", hbw: "107", utsMpa: "365", utsKsi: "53" },
  { hv: "116", hrb: "65", hbw: "116", utsMpa: "385", utsKsi: "56" },
  { hv: "125", hrb: "70", hbw: "125", utsMpa: "420", utsKsi: "61" },
  { hv: "137", hrb: "75", hbw: "137", utsMpa: "455", utsKsi: "66" },
  { hv: "150", hrb: "80", hbw: "150", utsMpa: "495", utsKsi: "72" },
  { hv: "165", hrb: "85", hbw: "165", utsMpa: "565", utsKsi: "82" },
  { hv: "176", hrb: "88", hbw: "176", utsMpa: "595", utsKsi: "86" },
  { hv: "185", hrb: "90", hbw: "185", utsMpa: "615", utsKsi: "89" },
  { hv: "195", hrb: "92", hbw: "195", utsMpa: "640", utsKsi: "93" },
  { hv: "205", hrb: "94", hbw: "205", utsMpa: "675", utsKsi: "98" },
  { hv: "216", hrb: "96", hbw: "216", utsMpa: "705", utsKsi: "102" },
  { hv: "228", hrb: "98", hbw: "228", utsMpa: "750", utsKsi: "109" },
  { hv: "234", hrb: "99", hbw: "234", utsMpa: "785", utsKsi: "114" },
  { hv: "240", hrb: "100", hbw: "240", utsMpa: "800", utsKsi: "116" },
]);

/**
 * ASTM E140 Table 2 (Austenitic Stainless Sheet: HV/HRB/HRC)
 * combined with Table 3 (Austenitic Stainless Plate/Bar Brinell: 60–100 HRB ONLY).
 * No HBW values are defined above 100 HRB.
 */
export const ASTM_E140_TABLE_2_3_AUSTENITIC: readonly HardnessAnchorRow[] = Object.freeze([
  { hv: "110", hrb: "60", hbw: "107" },
  { hv: "120", hrb: "65", hbw: "116" },
  { hv: "130", hrb: "70", hbw: "125" },
  { hv: "142", hrb: "75", hbw: "137" },
  { hv: "155", hrb: "80", hbw: "150" },
  { hv: "170", hrb: "85", hbw: "165" },
  { hv: "188", hrb: "90", hbw: "185" },
  { hv: "205", hrb: "94", hbw: "205" },
  { hv: "218", hrb: "96", hbw: "216" },
  { hv: "232", hrb: "98", hbw: "228" },
  { hv: "246", hrc: "20", hrb: "100", hbw: "240" },
  { hv: "264", hrc: "23" },
  { hv: "278", hrc: "25" },
  { hv: "295", hrc: "28" },
  { hv: "311", hrc: "30" },
  { hv: "330", hrc: "33" },
  { hv: "345", hrc: "35" },
  { hv: "372", hrc: "38" },
  { hv: "392", hrc: "40" },
  { hv: "422", hrc: "43" },
  { hv: "446", hrc: "45" },
]);

export function getHardnessTableRows(tableId: HardnessTableId): readonly HardnessAnchorRow[] {
  if (tableId === "austenitic-stainless") {
    return ASTM_E140_TABLE_2_3_AUSTENITIC;
  }
  if (tableId === "non-austenitic-hrb") {
    return ASTM_E140_TABLE_1B_HRB;
  }
  return ASTM_E140_TABLE_1_HRC;
}

export function getHardnessTableScales(tableId: HardnessTableId): readonly HardnessScale[] {
  if (tableId === "non-austenitic-hrc") {
    return ["HRC", "HBW", "HV"];
  }
  if (tableId === "non-austenitic-hrb") {
    return ["HRB", "HBW", "HV"];
  }
  return ["HRC", "HRB", "HBW", "HV"];
}

function scaleToColumnKey(scale: HardnessScale): HardnessColumnKey {
  if (scale === "HRC") return "hrc";
  if (scale === "HRB") return "hrb";
  if (scale === "HBW") return "hbw";
  return "hv";
}

function extractPoints(
  rows: readonly HardnessAnchorRow[],
  key: HardnessColumnKey,
): Array<{ readonly hv: Decimal; readonly val: Decimal }> {
  const pts: Array<{ readonly hv: Decimal; readonly val: Decimal }> = [];
  for (const row of rows) {
    const raw = row[key];
    if (raw !== undefined) {
      pts.push({ hv: dec(row.hv), val: dec(raw) });
    }
  }
  return pts;
}

export function getHardnessScaleDomain(
  tableId: HardnessTableId,
  scale: HardnessScale,
): HardnessScaleDomain | null {
  const rows = getHardnessTableRows(tableId);
  const key = scaleToColumnKey(scale);
  const pts = extractPoints(rows, key);
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last) {
    return null;
  }
  return {
    min: first.val.toString(),
    max: last.val.toString(),
  };
}

function interpolateFromHv(
  hvTarget: Decimal,
  rows: readonly HardnessAnchorRow[],
  key: HardnessColumnKey,
  decimalPlaces: number,
): HardnessConvertedValue | null {
  const pts = extractPoints(rows, key);
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last) return null;
  if (hvTarget.lt(first.hv) || hvTarget.gt(last.hv)) return null;

  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    if (!curr) continue;
    if (hvTarget.equals(curr.hv)) {
      return {
        value: curr.val,
        formatted: formatEngineering(curr.val, { decimalPlaces, trimTrailingZeros: true }),
      };
    }
    const next = pts[i + 1];
    if (next && hvTarget.gt(curr.hv) && hvTarget.lt(next.hv)) {
      const spanHv = next.hv.minus(curr.hv);
      const t = hvTarget.minus(curr.hv).div(spanHv);
      const value = curr.val.plus(next.val.minus(curr.val).times(t));
      return {
        value,
        formatted: formatEngineering(value, { decimalPlaces, trimTrailingZeros: true }),
      };
    }
  }
  return null;
}

export function convertHardness(
  input: DecimalInput,
  fromScale: HardnessScale,
  tableId: HardnessTableId = "non-austenitic-hrc",
): HardnessConversionOutput {
  const rows = getHardnessTableRows(tableId);
  const domain = getHardnessScaleDomain(tableId, fromScale);
  const srcKey = scaleToColumnKey(fromScale);
  const pts = extractPoints(rows, srcKey);
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last || !domain) {
    return { ok: false, tableId, fromScale, error: "unsupported-scale", domain: null };
  }

  const inputValue =
    typeof input === "string" ? tryDec(normalizeNumericInput(input)) : tryDec(input);
  if (!inputValue) {
    return { ok: false, tableId, fromScale, error: "invalid-number", domain };
  }
  if (inputValue.lt(first.val)) {
    return { ok: false, tableId, fromScale, error: "below-min", domain };
  }
  if (inputValue.gt(last.val)) {
    return { ok: false, tableId, fromScale, error: "above-max", domain };
  }

  let hvTarget: Decimal = first.hv;
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    if (!curr) continue;
    if (inputValue.equals(curr.val)) {
      hvTarget = curr.hv;
      break;
    }
    const next = pts[i + 1];
    if (next && inputValue.gt(curr.val) && inputValue.lt(next.val)) {
      const spanVal = next.val.minus(curr.val);
      const t = inputValue.minus(curr.val).div(spanVal);
      hvTarget = curr.hv.plus(next.hv.minus(curr.hv).times(t));
      break;
    }
  }

  const hvResult: HardnessConvertedValue = {
    value: hvTarget,
    formatted: formatEngineering(hvTarget, { decimalPlaces: 0, trimTrailingZeros: true }),
  };

  return {
    ok: true,
    tableId,
    fromScale,
    inputValue,
    hrc: interpolateFromHv(hvTarget, rows, "hrc", 1),
    hrb: interpolateFromHv(hvTarget, rows, "hrb", 1),
    hbw: interpolateFromHv(hvTarget, rows, "hbw", 0),
    hv: hvResult,
    utsMpa: interpolateFromHv(hvTarget, rows, "utsMpa", 0),
    utsKsi: interpolateFromHv(hvTarget, rows, "utsKsi", 0),
  };
}

export type HardnessTargetToken = HardnessScale | "UTS" | "MPa" | "ksi";

export interface ParsedHardnessQuery {
  readonly normalizedValue: string;
  readonly fromScale: HardnessScale;
  readonly toScale?: HardnessTargetToken;
}

const HARDNESS_QUERY_RE =
  /^([+-−]?\d+(?:[.,]\d+)?)\s*(HRC|HRB|HBW|HB|HV)(?:\s*(?:to|into|->|=>|→|به)\s*(HRC|HRB|HBW|HB|HV|UTS|MPa|ksi))?$/i;

function normalizeScaleToken(raw: string): HardnessScale | null {
  const up = raw.toUpperCase();
  if (up === "HRC") return "HRC";
  if (up === "HRB") return "HRB";
  if (up === "HBW" || up === "HB") return "HBW";
  if (up === "HV") return "HV";
  return null;
}

function normalizeTargetToken(raw: string): HardnessTargetToken | null {
  const scale = normalizeScaleToken(raw);
  if (scale) return scale;
  const up = raw.toUpperCase();
  if (up === "UTS") return "UTS";
  if (up === "MPA") return "MPa";
  if (up === "KSI") return "ksi";
  return null;
}

export function parseHardnessQuery(rawQuery: string): ParsedHardnessQuery | null {
  const cleaned = toLatinDigits(normalizePersian(rawQuery)).trim();
  const match = HARDNESS_QUERY_RE.exec(cleaned);
  if (!match) return null;
  const rawNum = match[1];
  const rawFrom = match[2];
  const rawTo = match[3];
  if (!rawNum || !rawFrom) return null;
  const normalizedValue = normalizeNumericInput(rawNum);
  if (!tryDec(normalizedValue)) return null;
  const fromScale = normalizeScaleToken(rawFrom);
  if (!fromScale) return null;
  const toScale = rawTo ? (normalizeTargetToken(rawTo) ?? undefined) : undefined;
  return {
    normalizedValue,
    fromScale,
    toScale,
  };
}
