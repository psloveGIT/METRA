import Decimal from "decimal.js";
import { normalizeNumericInput } from "../text/normalize.js";

export const EngineeringDecimal = Decimal.clone({
  precision: 40,
  rounding: Decimal.ROUND_HALF_EVEN,
});

export type DecimalInput = Decimal.Value;
export type RoundingMode = Decimal.Rounding;

export interface FormatEngineeringOptions {
  readonly sigFigs?: number;
  readonly decimalPlaces?: number;
  readonly trimTrailingZeros?: boolean;
  readonly notation?: "auto" | "fixed" | "scientific";
  readonly expThresholdHigh?: number;
  readonly expThresholdLow?: number;
  readonly rounding?: RoundingMode;
}

export interface ApproxEqualOptions {
  readonly relTol?: DecimalInput;
  readonly absTol?: DecimalInput;
}

export function normalizeZero(d: Decimal): Decimal {
  return d.isZero() ? new EngineeringDecimal(0) : d;
}

export function dec(value: DecimalInput): Decimal {
  if (typeof value === "string") {
    const normalized = normalizeNumericInput(value);
    if (normalized.length === 0) {
      throw new RangeError("Empty numeric string cannot be converted to Decimal");
    }
    const parsed = new EngineeringDecimal(normalized);
    if (!parsed.isFinite()) {
      throw new RangeError(`Non-finite numeric value: ${value}`);
    }
    return normalizeZero(parsed);
  }

  const parsed = new EngineeringDecimal(value);
  if (!parsed.isFinite()) {
    throw new RangeError(`Non-finite numeric value: ${String(value)}`);
  }
  return normalizeZero(parsed);
}

export function tryDec(value: DecimalInput): Decimal | null {
  try {
    return dec(value);
  } catch {
    return null;
  }
}

export function add(a: DecimalInput, b: DecimalInput): Decimal {
  return normalizeZero(dec(a).plus(dec(b)));
}

export function sub(a: DecimalInput, b: DecimalInput): Decimal {
  return normalizeZero(dec(a).minus(dec(b)));
}

export function mul(a: DecimalInput, b: DecimalInput): Decimal {
  return normalizeZero(dec(a).times(dec(b)));
}

export function div(a: DecimalInput, b: DecimalInput): Decimal {
  const divisor = dec(b);
  if (divisor.isZero()) {
    throw new RangeError("Division by zero");
  }
  return normalizeZero(dec(a).div(divisor));
}

export function pow(base: DecimalInput, exponent: DecimalInput): Decimal {
  const result = dec(base).pow(dec(exponent));
  if (!result.isFinite()) {
    throw new RangeError("Non-finite power result");
  }
  return normalizeZero(result);
}

export function sqrt(value: DecimalInput): Decimal {
  const d = dec(value);
  if (d.isNegative()) {
    throw new RangeError("Square root of negative number");
  }
  return normalizeZero(d.sqrt());
}

export function abs(value: DecimalInput): Decimal {
  return normalizeZero(dec(value).abs());
}

export function neg(value: DecimalInput): Decimal {
  return normalizeZero(dec(value).neg());
}

export function clamp(value: DecimalInput, min: DecimalInput, max: DecimalInput): Decimal {
  const v = dec(value);
  const minD = dec(min);
  const maxD = dec(max);
  if (minD.gt(maxD)) {
    throw new RangeError("clamp min cannot exceed max");
  }
  if (v.lt(minD)) return minD;
  if (v.gt(maxD)) return maxD;
  return v;
}

export function sum(values: readonly DecimalInput[]): Decimal {
  let acc = new EngineeringDecimal(0);
  for (const v of values) {
    acc = acc.plus(dec(v));
  }
  return normalizeZero(acc);
}

export function compare(a: DecimalInput, b: DecimalInput): -1 | 0 | 1 {
  const cmp = dec(a).comparedTo(dec(b));
  if (cmp < 0) return -1;
  if (cmp > 0) return 1;
  return 0;
}

export function isZero(value: DecimalInput): boolean {
  return dec(value).isZero();
}

function isApproxEqualOptions(
  value: DecimalInput | ApproxEqualOptions,
): value is ApproxEqualOptions {
  return typeof value === "object" && value !== null && !Decimal.isDecimal(value);
}

export function approxEqual(
  a: DecimalInput,
  b: DecimalInput,
  tolerance?: DecimalInput | ApproxEqualOptions,
): boolean {
  let relTol: Decimal;
  let absTol: Decimal;

  if (tolerance === undefined) {
    relTol = dec("1e-12");
    absTol = dec(0);
  } else if (isApproxEqualOptions(tolerance)) {
    relTol = dec(tolerance.relTol ?? "1e-12");
    absTol = dec(tolerance.absTol ?? 0);
  } else {
    relTol = dec(0);
    absTol = dec(tolerance);
  }

  if (relTol.isNegative() || absTol.isNegative()) {
    throw new RangeError("Tolerance cannot be negative");
  }

  const da = dec(a);
  const db = dec(b);
  const diff = da.minus(db).abs();
  const scale = Decimal.max(da.abs(), db.abs());
  const threshold = Decimal.max(relTol.times(scale), absTol);
  return diff.lte(threshold);
}

export function roundDecimal(
  value: DecimalInput,
  decimalPlaces: number,
  mode: RoundingMode = Decimal.ROUND_HALF_EVEN,
): Decimal {
  return normalizeZero(dec(value).toDecimalPlaces(decimalPlaces, mode));
}

export function roundSigFigs(
  value: DecimalInput,
  sigFigs: number,
  mode: RoundingMode = Decimal.ROUND_HALF_EVEN,
): Decimal {
  if (sigFigs < 1 || !Number.isInteger(sigFigs)) {
    throw new RangeError(`sigFigs must be a positive integer, received ${sigFigs}`);
  }
  return normalizeZero(dec(value).toSignificantDigits(sigFigs, mode));
}

function trimDecimalString(raw: string): string {
  const expIdx = raw.search(/[eE]/);
  if (expIdx !== -1) {
    const mantissa = raw.slice(0, expIdx);
    const exponent = raw.slice(expIdx);
    const trimmedMantissa = mantissa.includes(".") ? mantissa.replace(/\.?0+$/, "") : mantissa;
    return `${trimmedMantissa}${exponent}`;
  }
  if (!raw.includes(".")) {
    return raw === "-0" ? "0" : raw;
  }
  const trimmed = raw.replace(/\.?0+$/, "");
  return trimmed === "-0" || trimmed === "" ? "0" : trimmed;
}

const MAX_FIXED_EXPONENT = 120;

function formatFixedValue(
  d: Decimal,
  decimalPlaces: number | undefined,
  sigFigs: number | undefined,
  shouldTrim: boolean,
  rounding: RoundingMode,
): string {
  if (d.e > MAX_FIXED_EXPONENT) {
    if (decimalPlaces !== undefined) {
      return d.toExponential(decimalPlaces, rounding);
    }
    if (sigFigs !== undefined) {
      return d.toExponential(Math.max(0, sigFigs - 1), rounding);
    }
    return d.toExponential();
  }
  if (decimalPlaces !== undefined) {
    return d.toFixed(decimalPlaces, rounding);
  }
  if (sigFigs !== undefined && !shouldTrim) {
    if (d.e < -MAX_FIXED_EXPONENT) {
      return d.toExponential(Math.max(0, sigFigs - 1), rounding);
    }
    const dp = Math.max(0, sigFigs - 1 - d.e);
    return d.toFixed(dp, rounding);
  }
  if (d.e < -MAX_FIXED_EXPONENT) {
    return d.toExponential();
  }
  return d.toFixed();
}

export function formatEngineering(
  value: DecimalInput,
  options: FormatEngineeringOptions = {},
): string {
  const {
    sigFigs,
    decimalPlaces,
    trimTrailingZeros,
    notation = "auto",
    expThresholdHigh = 1e9,
    expThresholdLow = 1e-4,
    rounding = Decimal.ROUND_HALF_EVEN,
  } = options;

  const raw = dec(value);
  let d = raw;
  if (decimalPlaces !== undefined) {
    d = roundDecimal(raw, decimalPlaces, rounding);
  } else if (sigFigs !== undefined) {
    d = roundSigFigs(raw, sigFigs, rounding);
  }

  const isInexact = !d.equals(raw);
  const shouldTrim =
    trimTrailingZeros !== undefined
      ? trimTrailingZeros
      : decimalPlaces !== undefined
        ? true
        : sigFigs !== undefined
          ? notation === "auto"
            ? !isInexact
            : false
          : true;

  if (d.isZero()) {
    if (!shouldTrim) {
      if (decimalPlaces !== undefined && decimalPlaces > 0) {
        return `0.${"0".repeat(decimalPlaces)}`;
      }
      if (sigFigs !== undefined && sigFigs > 1 && notation === "fixed") {
        return `0.${"0".repeat(sigFigs - 1)}`;
      }
    }
    return "0";
  }

  let formatted: string;
  if (notation === "scientific") {
    if (decimalPlaces !== undefined) {
      formatted = d.toExponential(decimalPlaces, rounding);
    } else if (sigFigs !== undefined) {
      formatted = d.toExponential(Math.max(0, sigFigs - 1), rounding);
    } else {
      formatted = d.toExponential();
    }
  } else if (notation === "fixed") {
    formatted = formatFixedValue(d, decimalPlaces, sigFigs, shouldTrim, rounding);
  } else {
    const absD = d.abs();
    const useExp = absD.gte(expThresholdHigh) || absD.lt(expThresholdLow);
    if (useExp) {
      if (decimalPlaces !== undefined) {
        formatted = d.toExponential(decimalPlaces, rounding);
      } else if (sigFigs !== undefined) {
        formatted = d.toExponential(Math.max(0, sigFigs - 1), rounding);
      } else {
        formatted = d.toExponential();
      }
    } else {
      formatted = formatFixedValue(d, decimalPlaces, sigFigs, shouldTrim, rounding);
    }
  }

  const normalizedZero = formatted === "-0" ? "0" : formatted;
  return shouldTrim ? trimDecimalString(normalizedZero) : normalizedZero;
}

export function formatPercent(value: DecimalInput, decimalPlaces = 2, isRatio = false): string {
  const pct = isRatio ? mul(value, 100) : dec(value);
  return `${formatEngineering(pct, { decimalPlaces, notation: "fixed", trimTrailingZeros: true })}%`;
}

export function linearScale(
  value: DecimalInput,
  inMin: DecimalInput,
  inMax: DecimalInput,
  outMin: DecimalInput,
  outMax: DecimalInput,
): Decimal {
  const spanIn = sub(inMax, inMin);
  if (spanIn.isZero()) {
    throw new RangeError("Input span cannot be zero in linearScale");
  }
  const ratio = div(sub(value, inMin), spanIn);
  return add(outMin, mul(ratio, sub(outMax, outMin)));
}

export function affineConvert(
  value: DecimalInput,
  factor: DecimalInput,
  offsetBefore: DecimalInput = 0,
  offsetAfter: DecimalInput = 0,
): Decimal {
  return add(mul(add(value, offsetBefore), factor), offsetAfter);
}

export type { Decimal };
