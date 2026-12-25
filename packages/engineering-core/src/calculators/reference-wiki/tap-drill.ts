import type Decimal from "decimal.js";
import { type DecimalInput, dec, formatEngineering, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 261 / ASME B1.1",
  edition: "1998 / 2019",
  publisher: "ISO",
  clause: "Unified & Metric Thread Tap Drill Calculation",
  notes:
    "Exact thread-percentage formula D_drill = D_major - (%Thread / 100) × (0.75·√3) × P using 40-digit EngineeringDecimal.",
  verifiedByTest: true,
});

const THREAD_CONST = dec("0.75").times(dec("3").sqrt());
const HUNDRED = dec("100");
const TEN = dec("10");

export type TapDrillField = "majorDia" | "pitch" | "threadPct";

export interface TapDrillInput {
  readonly majorDiaMm: DecimalInput;
  readonly pitchMm: DecimalInput;
  readonly threadPct?: DecimalInput;
}

export interface TapDrillResult {
  readonly ok: true;
  readonly exactDrillMm: Decimal;
  readonly isoStandardDrillMm: Decimal;
  readonly nearestTenthMm: Decimal;
  readonly exactDrillFormatted: string;
  readonly isoStandardDrillFormatted: string;
  readonly nearestTenthFormatted: string;
  readonly effectiveThreadPct: string;
}

export interface TapDrillFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "pitch-exceeds-dia" | "out-of-range";
  readonly field: TapDrillField;
  readonly validRangeLabel?: string;
}

export function calculateTapDrill(input: TapDrillInput): TapDrillResult | TapDrillFailure {
  const major = tryDec(input.majorDiaMm);
  if (!major) return { ok: false, error: "invalid-number", field: "majorDia" };
  if (major.lte(0)) return { ok: false, error: "must-be-positive", field: "majorDia" };

  const pitch = tryDec(input.pitchMm);
  if (!pitch) return { ok: false, error: "invalid-number", field: "pitch" };
  if (pitch.lte(0)) return { ok: false, error: "must-be-positive", field: "pitch" };
  if (pitch.gte(major)) return { ok: false, error: "pitch-exceeds-dia", field: "pitch" };

  const pctRaw =
    input.threadPct === undefined ||
    (typeof input.threadPct === "string" && input.threadPct.trim() === "")
      ? "75"
      : input.threadPct;
  const pct = tryDec(pctRaw);
  if (!pct) return { ok: false, error: "invalid-number", field: "threadPct" };
  if (pct.lt("50") || pct.gt("85")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "threadPct",
      validRangeLabel: "50–85%",
    };
  }

  const exactDrillMm = major.minus(pct.div(HUNDRED).times(THREAD_CONST).times(pitch));
  if (exactDrillMm.lte(0)) {
    return { ok: false, error: "pitch-exceeds-dia", field: "pitch" };
  }
  const isoStandardDrillMm = major.minus(pitch);
  const nearestTenthMm = exactDrillMm.times(TEN).toDecimalPlaces(0).div(TEN);

  return {
    ok: true,
    exactDrillMm,
    isoStandardDrillMm,
    nearestTenthMm,
    exactDrillFormatted: formatEngineering(exactDrillMm, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    isoStandardDrillFormatted: formatEngineering(isoStandardDrillMm, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    nearestTenthFormatted: formatEngineering(nearestTenthMm, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    effectiveThreadPct: formatEngineering(pct, { decimalPlaces: 1, trimTrailingZeros: true }),
  };
}
