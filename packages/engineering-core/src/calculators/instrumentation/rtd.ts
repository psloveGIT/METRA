import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { RtdToleranceClass, RtdType } from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60751",
  edition: "2022 (Ed. 3.0)",
  publisher: "IEC",
  clause: "Section 5.1 & Table 1 (Callendar–Van Dusen & Tolerance Classes)",
  notes:
    "Exact platinum RTD resistance-temperature equations (alpha = 0.00385 K⁻¹) for PT100, PT500, and PT1000 with Class AA, A, B, and C tolerance bands.",
  verifiedByTest: true,
});

export const RTD_A = dec("3.9083e-3");
export const RTD_B = dec("-5.775e-7");
export const RTD_C = dec("-4.183e-12");

export const RTD_MIN_C = dec("-200");
export const RTD_MAX_C = dec("850");

const RTD_R0_MAP: Readonly<Record<RtdType, Decimal>> = Object.freeze({
  PT100: dec("100"),
  PT500: dec("500"),
  PT1000: dec("1000"),
});

export interface RtdToleranceBand {
  readonly classId: RtdToleranceClass;
  readonly tolC: Decimal;
  readonly tolOhm: Decimal;
  readonly tolCFormatted: string;
  readonly tolOhmFormatted: string;
  readonly inWireWoundRange: boolean;
  readonly inThinFilmRange: boolean;
}

const TOLERANCE_RULES: readonly {
  readonly classId: RtdToleranceClass;
  readonly baseC: string;
  readonly slope: string;
  readonly wwMin: string;
  readonly wwMax: string;
  readonly tfMin: string;
  readonly tfMax: string;
}[] = [
  {
    classId: "AA",
    baseC: "0.10",
    slope: "0.0017",
    wwMin: "-50",
    wwMax: "250",
    tfMin: "0",
    tfMax: "150",
  },
  {
    classId: "A",
    baseC: "0.15",
    slope: "0.002",
    wwMin: "-100",
    wwMax: "450",
    tfMin: "-30",
    tfMax: "300",
  },
  {
    classId: "B",
    baseC: "0.30",
    slope: "0.005",
    wwMin: "-196",
    wwMax: "600",
    tfMin: "-50",
    tfMax: "500",
  },
  {
    classId: "C",
    baseC: "0.60",
    slope: "0.010",
    wwMin: "-196",
    wwMax: "600",
    tfMin: "-50",
    tfMax: "600",
  },
];

function evalRtdOhm(type: RtdType, t: Decimal): Decimal {
  const r0 = RTD_R0_MAP[type];
  const poly = dec("1")
    .plus(RTD_A.times(t))
    .plus(RTD_B.times(t.pow(2)));
  if (t.lt(0)) {
    const cTerm = RTD_C.times(t.minus("100")).times(t.pow(3));
    return r0.times(poly.plus(cTerm));
  }
  return r0.times(poly);
}

function evalRtdDerivOhmPerC(type: RtdType, t: Decimal): Decimal {
  const r0 = RTD_R0_MAP[type];
  const polyDeriv = RTD_A.plus(RTD_B.times("2").times(t));
  if (t.lt(0)) {
    const cDeriv = RTD_C.times(
      dec("4")
        .times(t.pow(3))
        .minus(dec("300").times(t.pow(2))),
    );
    return r0.times(polyDeriv.plus(cDeriv));
  }
  return r0.times(polyDeriv);
}

function buildToleranceBands(tempC: Decimal, dRdt: Decimal): readonly RtdToleranceBand[] {
  const absT = tempC.abs();
  return TOLERANCE_RULES.map((rule) => {
    const tolC = dec(rule.baseC).plus(dec(rule.slope).times(absT));
    const tolOhm = tolC.times(dRdt.abs());
    return {
      classId: rule.classId,
      tolC,
      tolOhm,
      tolCFormatted: formatEngineering(tolC, { decimalPlaces: 2, trimTrailingZeros: false }),
      tolOhmFormatted: formatEngineering(tolOhm, { decimalPlaces: 3, trimTrailingZeros: false }),
      inWireWoundRange: tempC.gte(rule.wwMin) && tempC.lte(rule.wwMax),
      inThinFilmRange: tempC.gte(rule.tfMin) && tempC.lte(rule.tfMax),
    };
  });
}

export interface RtdCalcResult {
  readonly ok: true;
  readonly type: RtdType;
  readonly tempC: Decimal;
  readonly resistanceOhm: Decimal;
  readonly sensitivityOhmPerC: Decimal;
  readonly leadErrorPerOhmC: Decimal;
  readonly tempCFormatted: string;
  readonly resistanceFormatted: string;
  readonly sensitivityFormatted: string;
  readonly leadErrorFormatted: string;
  readonly tolerances: readonly RtdToleranceBand[];
}

export interface RtdCalcFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "out-of-range";
  readonly validRangeLabel: string;
}

export type RtdCalcOutput = RtdCalcResult | RtdCalcFailure;

export function rtdTempToResistance(type: RtdType, tempCInput: DecimalInput): RtdCalcOutput {
  const t = tryDec(tempCInput);
  if (!t) {
    return { ok: false, error: "invalid-number", validRangeLabel: "-200 to +850 °C" };
  }
  if (t.lt(RTD_MIN_C) || t.gt(RTD_MAX_C)) {
    return { ok: false, error: "out-of-range", validRangeLabel: "-200 to +850 °C" };
  }

  const r = evalRtdOhm(type, t);
  const dRdt = evalRtdDerivOhmPerC(type, t);
  const leadErr = dec("1").div(dRdt);

  return {
    ok: true,
    type,
    tempC: t,
    resistanceOhm: r,
    sensitivityOhmPerC: dRdt,
    leadErrorPerOhmC: leadErr,
    tempCFormatted: formatEngineering(t, { decimalPlaces: 3, trimTrailingZeros: true }),
    resistanceFormatted: formatEngineering(r, { decimalPlaces: 3, trimTrailingZeros: false }),
    sensitivityFormatted: formatEngineering(dRdt, { decimalPlaces: 4, trimTrailingZeros: false }),
    leadErrorFormatted: formatEngineering(leadErr, { decimalPlaces: 2, trimTrailingZeros: false }),
    tolerances: buildToleranceBands(t, dRdt),
  };
}

export function rtdResistanceToTemp(type: RtdType, resistanceInput: DecimalInput): RtdCalcOutput {
  const r0 = RTD_R0_MAP[type];
  const rMin = evalRtdOhm(type, RTD_MIN_C);
  const rMax = evalRtdOhm(type, RTD_MAX_C);
  const rangeLabel = `${formatEngineering(rMin, { decimalPlaces: 3, trimTrailingZeros: false })}–${formatEngineering(rMax, { decimalPlaces: 3, trimTrailingZeros: false })} Ω`;

  const r = tryDec(resistanceInput);
  if (!r) {
    return { ok: false, error: "invalid-number", validRangeLabel: rangeLabel };
  }
  if (r.lt(rMin) || r.gt(rMax)) {
    return { ok: false, error: "out-of-range", validRangeLabel: rangeLabel };
  }

  let t: Decimal;
  if (r.gte(r0)) {
    // Exact quadratic inversion for t >= 0 °C
    const disc = RTD_A.pow(2).minus(
      dec("4")
        .times(RTD_B)
        .times(dec("1").minus(r.div(r0))),
    );
    t = RTD_A.neg().plus(disc.sqrt()).div(dec("2").times(RTD_B));
  } else {
    // Safeguarded Newton–Raphson + bisection for -200 <= t < 0 °C
    let lo = RTD_MIN_C;
    let hi = dec("0");
    t = dec("-100");
    for (let i = 0; i < 60; i++) {
      const f = evalRtdOhm(type, t).minus(r);
      if (f.abs().lt("1e-13")) break;
      if (f.lt(0)) {
        lo = t;
      } else {
        hi = t;
      }
      const df = evalRtdDerivOhmPerC(type, t);
      const next = t.minus(f.div(df));
      t = next.gt(lo) && next.lt(hi) ? next : lo.plus(hi).div("2");
      if (hi.minus(lo).lt("1e-12")) break;
    }
  }

  const dRdt = evalRtdDerivOhmPerC(type, t);
  const leadErr = dec("1").div(dRdt);

  return {
    ok: true,
    type,
    tempC: t,
    resistanceOhm: r,
    sensitivityOhmPerC: dRdt,
    leadErrorPerOhmC: leadErr,
    tempCFormatted: formatEngineering(t, { decimalPlaces: 3, trimTrailingZeros: false }),
    resistanceFormatted: formatEngineering(r, { decimalPlaces: 3, trimTrailingZeros: false }),
    sensitivityFormatted: formatEngineering(dRdt, { decimalPlaces: 4, trimTrailingZeros: false }),
    leadErrorFormatted: formatEngineering(leadErr, { decimalPlaces: 2, trimTrailingZeros: false }),
    tolerances: buildToleranceBands(t, dRdt),
  };
}
