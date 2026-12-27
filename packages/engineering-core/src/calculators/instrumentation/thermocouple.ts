import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { ThermocoupleRangePoly, ThermocoupleSpec, ThermocoupleType } from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "NIST ITS-90",
  edition: "Monograph 175 (1993)",
  publisher: "NIST",
  clause: "Thermocouple Reference Functions (Types K, J, T, E, N, S, R, B)",
  clauseFa: "توابع مرجع ترموکوپل (تیپ‌های K, J, T, E, N, S, R, B)",
  notes:
    "Official ITS-90 forward polynomials in EngineeringDecimal (40-digit) with Type K exponential term and safeguarded Newton–Raphson / bisection inversion.",
  notesFa:
    "چندجمله‌ای‌های رسمی ITS-90 با دقت ۴۰ رقم (Decimal.js)، جمله نمایی تیپ K و معکوس‌سازی عددی با جبران‌سازی اتصال سرد (CJC).",
  verifiedByTest: true,
});

function pickRange(spec: ThermocoupleSpec, tempC: Decimal): ThermocoupleRangePoly {
  for (let i = 0; i < spec.ranges.length; i++) {
    const r = spec.ranges[i];
    if (!r) continue;
    const isLast = i === spec.ranges.length - 1;
    if (tempC.gte(r.minC) && (isLast ? tempC.lte(r.maxC) : tempC.lt(r.maxC))) {
      return r;
    }
  }
  return spec.ranges[spec.ranges.length - 1] as ThermocoupleRangePoly;
}

export function evalIts90ForwardMv(spec: ThermocoupleSpec, tempC: Decimal): Decimal {
  const range = pickRange(spec, tempC);
  const cs = range.coeffs;
  let acc = dec("0");
  for (let i = cs.length - 1; i >= 0; i--) {
    acc = acc.times(tempC).plus(dec(cs[i] ?? "0"));
  }
  if (spec.exponential && tempC.gte(0)) {
    const a0 = dec(spec.exponential.a0);
    const a1 = dec(spec.exponential.a1);
    const a2 = dec(spec.exponential.a2);
    const dt = tempC.minus(a2);
    acc = acc.plus(a0.times(a1.times(dt.pow(2)).exp()));
  }
  return acc;
}

export function evalIts90DerivMvPerC(spec: ThermocoupleSpec, tempC: Decimal): Decimal {
  const range = pickRange(spec, tempC);
  const cs = range.coeffs;
  let acc = dec("0");
  for (let i = cs.length - 1; i >= 1; i--) {
    acc = acc.times(tempC).plus(dec(cs[i] ?? "0").times(i));
  }
  if (spec.exponential && tempC.gte(0)) {
    const a0 = dec(spec.exponential.a0);
    const a1 = dec(spec.exponential.a1);
    const a2 = dec(spec.exponential.a2);
    const dt = tempC.minus(a2);
    acc = acc.plus(a0.times(a1.times(dt.pow(2)).exp()).times(dec("2").times(a1).times(dt)));
  }
  return acc;
}

export interface ThermocoupleResult {
  readonly ok: true;
  readonly type: ThermocoupleType;
  readonly hotTempC: Decimal;
  readonly cjcTempC: Decimal;
  readonly hotMv: Decimal;
  readonly cjcMv: Decimal;
  readonly measuredMv: Decimal;
  readonly seebeckUvPerC: Decimal;
  readonly hotTempCFormatted: string;
  readonly cjcTempCFormatted: string;
  readonly hotMvFormatted: string;
  readonly cjcMvFormatted: string;
  readonly measuredMvFormatted: string;
  readonly seebeckFormatted: string;
}

export interface ThermocoupleFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "out-of-range" | "cjc-out-of-range" | "type-b-low-temp";
  readonly validRangeLabel: string;
}

export type ThermocoupleOutput = ThermocoupleResult | ThermocoupleFailure;

export function thermocoupleTempToMv(
  spec: ThermocoupleSpec,
  hotTempCInput: DecimalInput,
  cjcTempCInput: DecimalInput = "0",
): ThermocoupleOutput {
  const rangeLabel = `${spec.minC} to ${spec.maxC} °C`;
  const hot = tryDec(hotTempCInput);
  const cjcRaw =
    typeof cjcTempCInput === "string" && cjcTempCInput.trim() === "" ? "0" : cjcTempCInput;
  const cjc = tryDec(cjcRaw);
  if (!hot || !cjc) {
    return { ok: false, error: "invalid-number", validRangeLabel: rangeLabel };
  }
  if (hot.lt(spec.minC) || hot.gt(spec.maxC)) {
    return { ok: false, error: "out-of-range", validRangeLabel: rangeLabel };
  }
  if (cjc.lt(spec.minC) || cjc.gt(spec.maxC)) {
    return { ok: false, error: "cjc-out-of-range", validRangeLabel: rangeLabel };
  }

  const hotMv = evalIts90ForwardMv(spec, hot);
  const cjcMv = evalIts90ForwardMv(spec, cjc);
  const measuredMv = hotMv.minus(cjcMv);
  const seebeckUv = evalIts90DerivMvPerC(spec, hot).times("1000");

  return {
    ok: true,
    type: spec.type,
    hotTempC: hot,
    cjcTempC: cjc,
    hotMv,
    cjcMv,
    measuredMv,
    seebeckUvPerC: seebeckUv,
    hotTempCFormatted: formatEngineering(hot, { decimalPlaces: 3, trimTrailingZeros: true }),
    cjcTempCFormatted: formatEngineering(cjc, { decimalPlaces: 2, trimTrailingZeros: true }),
    hotMvFormatted: formatEngineering(hotMv, { decimalPlaces: 3, trimTrailingZeros: false }),
    cjcMvFormatted: formatEngineering(cjcMv, { decimalPlaces: 3, trimTrailingZeros: false }),
    measuredMvFormatted: formatEngineering(measuredMv, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
    seebeckFormatted: formatEngineering(seebeckUv, { decimalPlaces: 2, trimTrailingZeros: false }),
  };
}

export function thermocoupleMvToTemp(
  spec: ThermocoupleSpec,
  measuredMvInput: DecimalInput,
  cjcTempCInput: DecimalInput = "0",
): ThermocoupleOutput {
  const cjcRaw =
    typeof cjcTempCInput === "string" && cjcTempCInput.trim() === "" ? "0" : cjcTempCInput;
  const measuredMv = tryDec(measuredMvInput);
  const cjc = tryDec(cjcRaw);
  const mvRangeLabel = `${spec.minMv} to ${spec.maxMv} mV`;
  if (!measuredMv || !cjc) {
    return { ok: false, error: "invalid-number", validRangeLabel: mvRangeLabel };
  }
  if (cjc.lt(spec.minC) || cjc.gt(spec.maxC)) {
    return {
      ok: false,
      error: "cjc-out-of-range",
      validRangeLabel: `${spec.minC} to ${spec.maxC} °C`,
    };
  }

  const cjcMv = evalIts90ForwardMv(spec, cjc);
  const hotMv = measuredMv.plus(cjcMv);

  const invMinC = spec.type === "B" ? dec("50") : dec(spec.minC);
  const maxC = dec(spec.maxC);
  const eMinInv = evalIts90ForwardMv(spec, invMinC);
  const eMaxInv = evalIts90ForwardMv(spec, maxC);

  if (spec.type === "B" && hotMv.lt(eMinInv)) {
    return {
      ok: false,
      error: "type-b-low-temp",
      validRangeLabel: "50 to 1820 °C (≥ 0.002 mV)",
    };
  }
  if (hotMv.lt(eMinInv) || hotMv.gt(eMaxInv)) {
    return {
      ok: false,
      error: "out-of-range",
      validRangeLabel: `${formatEngineering(eMinInv, { decimalPlaces: 3, trimTrailingZeros: false })} to ${formatEngineering(eMaxInv, { decimalPlaces: 3, trimTrailingZeros: false })} mV`,
    };
  }

  // Safeguarded Newton–Raphson with bracketed bisection to < 1e-10 °C
  let lo = invMinC;
  let hi = maxC;
  let t = lo.plus(hi).div("2");

  for (let i = 0; i < 80; i++) {
    const f = evalIts90ForwardMv(spec, t).minus(hotMv);
    if (f.abs().lt("1e-13")) break;
    if (f.lt(0)) {
      lo = t;
    } else {
      hi = t;
    }
    const df = evalIts90DerivMvPerC(spec, t);
    const next = df.abs().gt("1e-12") ? t.minus(f.div(df)) : lo.plus(hi).div("2");
    t = next.gt(lo) && next.lt(hi) ? next : lo.plus(hi).div("2");
    if (hi.minus(lo).lt("1e-10")) break;
  }

  const seebeckUv = evalIts90DerivMvPerC(spec, t).times("1000");

  return {
    ok: true,
    type: spec.type,
    hotTempC: t,
    cjcTempC: cjc,
    hotMv,
    cjcMv,
    measuredMv,
    seebeckUvPerC: seebeckUv,
    hotTempCFormatted: formatEngineering(t, { decimalPlaces: 3, trimTrailingZeros: false }),
    cjcTempCFormatted: formatEngineering(cjc, { decimalPlaces: 2, trimTrailingZeros: true }),
    hotMvFormatted: formatEngineering(hotMv, { decimalPlaces: 3, trimTrailingZeros: false }),
    cjcMvFormatted: formatEngineering(cjcMv, { decimalPlaces: 3, trimTrailingZeros: false }),
    measuredMvFormatted: formatEngineering(measuredMv, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
    seebeckFormatted: formatEngineering(seebeckUv, { decimalPlaces: 2, trimTrailingZeros: false }),
  };
}
