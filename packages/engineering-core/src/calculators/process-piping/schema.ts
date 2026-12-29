import { z } from "zod";
import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef, StandardReferenceSchema } from "../../standards.js";
import { BilingualTextSchema } from "../../types.js";

export const STANDARD_REF = /*#__PURE__*/ defineStandardRef({
  standard: "ASME B31.3 / ASTM C680 / ASTM C1055",
  edition: "2022 / 2019 / 2020",
  publisher: "ASME",
  clause: "Process Piping Schemas, Stress Interpolation & Thermal Properties",
  clauseFa: "اسکیماهای لوله‌کشی فرآیندی، درون‌یابی تنش مجاز و خواص حرارتی عایق",
  notes:
    "Zod validation schemas and 40-digit EngineeringDecimal linear interpolation helpers for ASME B31.3 Table A-1 allowable stresses, Table 304.1.1 Y coefficients, and ASTM C680 thermal conductivity curves.",
  notesFa:
    "اسکیماهای اعتبارسنجی Zod و توابع درون‌یابی خطی ۴۰ رقمی برای تنش مجاز جدول A-1، ضریب Y جدول 304.1.1 و ضریب هدایت حرارتی ASTM C680.",
  verifiedByTest: true,
});

export const B313_DecimalStringSchema = /*#__PURE__*/ z
  .string()
  .regex(/^-?\d+(?:\.\d+)?$/, "Expected pure decimal string without scientific notation");

export const B313StressPointSchema = /*#__PURE__*/ z.object({
  tempC: B313_DecimalStringSchema,
  stressMpa: B313_DecimalStringSchema,
});
export type B313StressPoint = z.infer<typeof B313StressPointSchema>;

export const B313SteelClassSchema = /*#__PURE__*/ z.enum(["ferritic", "austenitic", "duplex"]);
export type B313SteelClass = z.infer<typeof B313SteelClassSchema>;

export const B313MaterialEntrySchema = /*#__PURE__*/ z.object({
  id: /*#__PURE__*/ z.string().min(1),
  designation: /*#__PURE__*/ z.string().min(1),
  spec: /*#__PURE__*/ z.string().min(1),
  grade: /*#__PURE__*/ z.string().min(1),
  steelClass: B313SteelClassSchema,
  title: BilingualTextSchema,
  smysMpa: B313_DecimalStringSchema,
  utsMpa: B313_DecimalStringSchema,
  minTempC: B313_DecimalStringSchema,
  maxTempC: B313_DecimalStringSchema,
  defaultQualityFactorE: B313_DecimalStringSchema,
  defaultMillTolerancePct: B313_DecimalStringSchema,
  allowableStressCurve: /*#__PURE__*/ z.array(B313StressPointSchema).min(2),
  notes: BilingualTextSchema,
  standardRef: StandardReferenceSchema,
});
export type B313MaterialEntry = z.infer<typeof B313MaterialEntrySchema>;

export const B313QualityFactorPresetSchema = /*#__PURE__*/ z.object({
  id: /*#__PURE__*/ z.string().min(1),
  factorE: B313_DecimalStringSchema,
  type: /*#__PURE__*/ z.string().min(1),
  label: BilingualTextSchema,
});
export type B313QualityFactorPreset = z.infer<typeof B313QualityFactorPresetSchema>;

export const B313YCoefficientRowSchema = /*#__PURE__*/ z.object({
  tempC: B313_DecimalStringSchema,
  ferritic: B313_DecimalStringSchema,
  austenitic: B313_DecimalStringSchema,
});
export type B313YCoefficientRow = z.infer<typeof B313YCoefficientRowSchema>;

export const ThermalConductivityPointSchema = /*#__PURE__*/ z.object({
  meanTempC: B313_DecimalStringSchema,
  kWmK: B313_DecimalStringSchema,
});
export type ThermalConductivityPoint = z.infer<typeof ThermalConductivityPointSchema>;

export const InsulationServiceSchema = /*#__PURE__*/ z.enum(["hot", "cold", "dual"]);
export type InsulationService = z.infer<typeof InsulationServiceSchema>;

export const InsulationMaterialEntrySchema = /*#__PURE__*/ z.object({
  id: /*#__PURE__*/ z.string().min(1),
  designation: /*#__PURE__*/ z.string().min(1),
  astmSpec: /*#__PURE__*/ z.string().min(1),
  title: BilingualTextSchema,
  service: InsulationServiceSchema,
  minTempC: B313_DecimalStringSchema,
  maxTempC: B313_DecimalStringSchema,
  kCurve: /*#__PURE__*/ z.array(ThermalConductivityPointSchema).min(2),
  standardThicknessesMm: /*#__PURE__*/ z.array(B313_DecimalStringSchema).min(1),
  notes: BilingualTextSchema,
  standardRef: StandardReferenceSchema,
});
export type InsulationMaterialEntry = z.infer<typeof InsulationMaterialEntrySchema>;

export const JacketingEmissivityEntrySchema = /*#__PURE__*/ z.object({
  id: /*#__PURE__*/ z.string().min(1),
  emissivity: B313_DecimalStringSchema,
  title: BilingualTextSchema,
  standardRef: StandardReferenceSchema,
});
export type JacketingEmissivityEntry = z.infer<typeof JacketingEmissivityEntrySchema>;

export type StressInterpolationResult =
  | {
      readonly ok: true;
      readonly stressMpa: Decimal;
      readonly formatted: string;
    }
  | {
      readonly ok: false;
      readonly error: "invalid-number" | "temp-below-min" | "temp-above-max";
      readonly minTempC?: string;
      readonly maxTempC?: string;
    };

/**
 * Linearly interpolates allowable stress S (MPa) from ASME B31.3 Table A-1 curve points
 * using 40-digit EngineeringDecimal arithmetic. Strictly rejects temperatures outside [minTempC, maxTempC].
 */
export function interpolateB313AllowableStress(
  material: B313MaterialEntry,
  tempC: DecimalInput,
): StressInterpolationResult {
  const t = tryDec(tempC);
  if (!t) return { ok: false, error: "invalid-number" };

  const minT = dec(material.minTempC);
  const maxT = dec(material.maxTempC);
  if (t.lt(minT)) {
    return {
      ok: false,
      error: "temp-below-min",
      minTempC: material.minTempC,
      maxTempC: material.maxTempC,
    };
  }
  if (t.gt(maxT)) {
    return {
      ok: false,
      error: "temp-above-max",
      minTempC: material.minTempC,
      maxTempC: material.maxTempC,
    };
  }

  const curve = material.allowableStressCurve;
  const first = curve[0];
  const last = curve[curve.length - 1];
  if (!first || !last) return { ok: false, error: "invalid-number" };

  if (t.lte(dec(first.tempC))) {
    const s = dec(first.stressMpa);
    return {
      ok: true,
      stressMpa: s,
      formatted: formatEngineering(s, { decimalPlaces: 1, trimTrailingZeros: true }),
    };
  }
  if (t.gte(dec(last.tempC))) {
    const s = dec(last.stressMpa);
    return {
      ok: true,
      stressMpa: s,
      formatted: formatEngineering(s, { decimalPlaces: 1, trimTrailingZeros: true }),
    };
  }

  for (let i = 0; i < curve.length - 1; i++) {
    const p0 = curve[i];
    const p1 = curve[i + 1];
    if (!p0 || !p1) continue;
    const t0 = dec(p0.tempC);
    const t1 = dec(p1.tempC);
    if (t.gte(t0) && t.lte(t1)) {
      const s0 = dec(p0.stressMpa);
      const s1 = dec(p1.stressMpa);
      const span = t1.minus(t0);
      const frac = span.isZero() ? dec("0") : t.minus(t0).div(span);
      const s = s0.plus(s1.minus(s0).times(frac));
      return {
        ok: true,
        stressMpa: s,
        formatted: formatEngineering(s, { decimalPlaces: 1, trimTrailingZeros: true }),
      };
    }
  }

  const fallback = dec(last.stressMpa);
  return {
    ok: true,
    stressMpa: fallback,
    formatted: formatEngineering(fallback, { decimalPlaces: 1, trimTrailingZeros: true }),
  };
}

/**
 * ASME B31.3-2022 Table 304.1.1 — Values of Coefficient Y for t < D/6.
 * Ferritic & duplex steels: 0.4 (<= 482 °C), 0.5 (510 °C), 0.7 (>= 538 °C).
 * Austenitic steels: 0.4 (<= 566 °C), 0.5 (593 °C), 0.7 (>= 621 °C).
 */
export function getB313YCoefficient(steelClass: B313SteelClass, tempC: DecimalInput): Decimal {
  const t = tryDec(tempC);
  if (!t) return dec("0.4");

  const knots: readonly [string, string][] =
    steelClass === "austenitic"
      ? [
          ["566", "0.4"],
          ["593", "0.5"],
          ["621", "0.7"],
        ]
      : [
          ["482", "0.4"],
          ["510", "0.5"],
          ["538", "0.7"],
        ];

  const k0 = knots[0];
  const k1 = knots[1];
  const k2 = knots[2];
  if (!k0 || !k1 || !k2) return dec("0.4");

  if (t.lte(dec(k0[0]))) return dec(k0[1]);
  if (t.gte(dec(k2[0]))) return dec(k2[1]);

  if (t.lte(dec(k1[0]))) {
    const frac = t.minus(k0[0]).div(dec(k1[0]).minus(k0[0]));
    return dec(k0[1]).plus(dec(k1[1]).minus(k0[1]).times(frac));
  }
  const frac = t.minus(k1[0]).div(dec(k2[0]).minus(k1[0]));
  return dec(k1[1]).plus(dec(k2[1]).minus(k1[1]).times(frac));
}

/**
 * Linearly interpolates thermal conductivity k(T_m) in W/(m·K), clamping cleanly at endpoints
 * when internal iterative mean temperature extends slightly past table anchor bounds.
 */
export function interpolateThermalConductivity(
  material: InsulationMaterialEntry,
  meanTempC: DecimalInput,
): Decimal {
  const tm = tryDec(meanTempC) ?? dec("25");
  const curve = material.kCurve;
  const first = curve[0];
  const last = curve[curve.length - 1];
  if (!first || !last) return dec("0.04");

  if (tm.lte(dec(first.meanTempC))) return dec(first.kWmK);
  if (tm.gte(dec(last.meanTempC))) return dec(last.kWmK);

  for (let i = 0; i < curve.length - 1; i++) {
    const p0 = curve[i];
    const p1 = curve[i + 1];
    if (!p0 || !p1) continue;
    const t0 = dec(p0.meanTempC);
    const t1 = dec(p1.meanTempC);
    if (tm.gte(t0) && tm.lte(t1)) {
      const k0 = dec(p0.kWmK);
      const k1 = dec(p1.kWmK);
      const span = t1.minus(t0);
      const frac = span.isZero() ? dec("0") : tm.minus(t0).div(span);
      return k0.plus(k1.minus(k0).times(frac));
    }
  }
  return dec(last.kWmK);
}
