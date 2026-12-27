import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "NACE MR0175 / ISO 15156-3",
  edition: "2020",
  publisher: "NACE",
  clause: "Section A.2 / Table A.2 (PREN)",
  clauseFa: "بخش A.2 / جدول A.2 (PREN)",
  notes:
    "Pitting Resistance Equivalent Number (PREN = %Cr + 3.3×%Mo + 16×%N and PREN_W with tungsten 0.5×%W) for stainless steels and CRAs.",
  notesFa:
    "عدد معادل مقاومت به خوردگی حفره‌ای (PREN = %Cr + 3.3×%Mo + 16×%N و PREN_W با تنگستن 0.5×%W) برای فولادهای زنگ‌نزن و آلیاژهای مقاوم به خوردگی.",
  verifiedByTest: true,
});

export interface PrenInput {
  readonly cr: DecimalInput;
  readonly mo: DecimalInput;
  readonly n: DecimalInput;
  readonly w?: DecimalInput;
}

export type PrenTier = "basic" | "standard-austenitic" | "duplex-marine" | "super-duplex-severe";

export interface PrenResult {
  readonly ok: true;
  readonly pren: Decimal;
  readonly prenFormatted: string;
  readonly prenW: Decimal;
  readonly prenWFormatted: string;
  readonly hasTungsten: boolean;
  readonly effectiveValue: Decimal;
  readonly tier: PrenTier;
}

export interface PrenFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "negative-value" | "exceeds-100";
}

export type PrenOutput = PrenResult | PrenFailure;

export function calculatePren(input: PrenInput): PrenOutput {
  const cr = tryDec(input.cr);
  const mo = tryDec(input.mo);
  const n = tryDec(input.n);
  const w =
    input.w === undefined || (typeof input.w === "string" && input.w.trim() === "")
      ? dec("0")
      : tryDec(input.w);

  if (!cr || !mo || !n || !w) {
    return { ok: false, error: "invalid-number" };
  }
  if (cr.isNegative() || mo.isNegative() || n.isNegative() || w.isNegative()) {
    return { ok: false, error: "negative-value" };
  }
  const total = cr.plus(mo).plus(n).plus(w);
  if (total.gt(100)) {
    return { ok: false, error: "exceeds-100" };
  }

  const pren = cr.plus(mo.times("3.3")).plus(n.times("16"));
  const prenW = cr.plus(mo.plus(w.times("0.5")).times("3.3")).plus(n.times("16"));
  const hasTungsten = w.gt(0);
  const effectiveValue = hasTungsten ? prenW : pren;

  const tier: PrenTier = effectiveValue.lt(20)
    ? "basic"
    : effectiveValue.lt(32)
      ? "standard-austenitic"
      : effectiveValue.lt(40)
        ? "duplex-marine"
        : "super-duplex-severe";

  return {
    ok: true,
    pren,
    prenFormatted: formatEngineering(pren, { decimalPlaces: 2, trimTrailingZeros: false }),
    prenW,
    prenWFormatted: formatEngineering(prenW, { decimalPlaces: 2, trimTrailingZeros: false }),
    hasTungsten,
    effectiveValue,
    tier,
  };
}
