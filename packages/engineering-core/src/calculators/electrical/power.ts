import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60034-1",
  edition: "2022",
  publisher: "IEC",
  clause: "Rotating Electrical Machines — Rating & Performance",
  clauseFa: "ماشین‌های الکتریکی دوار — مقادیر نامی، توان و راندمان",
  notes:
    "Exact 3-phase, 1-phase, and DC power/current calculations with motor efficiency (P_shaft = P_in × η) and power triangle.",
  notesFa:
    "محاسبات دقیق توان و جریان سه‌فاز، تک‌فاز و DC همراه با مثلث توان و توان شفت خروجی (P_shaft = P_in × η).",
  verifiedByTest: true,
});

export const PF_CORRECTION_STANDARD_REF = defineStandardRef({
  standard: "IEEE Std 141",
  edition: "1993",
  publisher: "IEEE",
  clause: "Power Factor Correction & Shunt Capacitor Bank Sizing",
  clauseFa: "اصلاح ضریب قدرت و سایزینگ بانک خازنی موازی",
  notes:
    "Shunt capacitor reactive power sizing Q_c = P × (tanφ_1 − tanφ_2) per IEEE Std 141 (Red Book).",
  notesFa:
    "محاسبه ظرفیت راکتیو بانک خازنی Q_c = P × (tanφ_1 − tanφ_2) مطابق IEEE Std 141 (کتاب قرمز).",
  verifiedByTest: true,
});

export const CAPACITOR_IEC_REF = defineStandardRef({
  standard: "IEC 60831-1",
  edition: "2014",
  publisher: "IEC",
  clause: "Shunt Power Capacitors for AC Systems ≤ 1000 V",
  clauseFa: "خازن‌های قدرت موازی برای سیستم‌های AC تا 1000 V",
  notes:
    "Safety, testing, and performance requirements for self-healing shunt power capacitor banks used in LV PF correction.",
  notesFa:
    "الزامات ایمنی، آزمون و عملکرد خازن‌های قدرت موازی خودترمیم در بانک‌های اصلاح ضریب قدرت فشار ضعیف.",
  verifiedByTest: true,
});

const SQRT3 = dec("3").sqrt();

export type ElectricalSystemType = "3ph" | "1ph" | "dc";
export type PowerSolveFor = "current" | "power";

export interface ElectricalPowerInput {
  readonly system: ElectricalSystemType;
  readonly solveFor: PowerSolveFor;
  readonly voltageV: DecimalInput;
  readonly powerKw?: DecimalInput;
  readonly currentA?: DecimalInput;
  readonly powerFactor?: DecimalInput;
  readonly efficiencyPct?: DecimalInput;
}

export interface ElectricalPowerResult {
  readonly ok: true;
  readonly currentA: Decimal;
  readonly activePowerKw: Decimal;
  readonly shaftPowerKw: Decimal;
  readonly apparentPowerKva: Decimal;
  readonly reactivePowerKvar: Decimal;
  readonly powerFactor: Decimal;
  readonly efficiencyPct: Decimal;
  readonly currentFormatted: string;
  readonly activePowerFormatted: string;
  readonly shaftPowerFormatted: string;
  readonly apparentPowerFormatted: string;
  readonly reactivePowerFormatted: string;
}

export interface ElectricalPowerFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "invalid-pf" | "invalid-efficiency";
  readonly field?: "voltage" | "power" | "current" | "pf" | "efficiency";
}

export type ElectricalPowerOutput = ElectricalPowerResult | ElectricalPowerFailure;

export function calculateElectricalPower(input: ElectricalPowerInput): ElectricalPowerOutput {
  const v = tryDec(input.voltageV);
  if (!v) return { ok: false, error: "invalid-number", field: "voltage" };
  if (v.lte(0)) return { ok: false, error: "must-be-positive", field: "voltage" };

  const pfRaw =
    input.system === "dc"
      ? "1"
      : input.powerFactor === undefined ||
          (typeof input.powerFactor === "string" && input.powerFactor.trim() === "")
        ? "1"
        : input.powerFactor;
  const pf = tryDec(pfRaw);
  if (!pf) return { ok: false, error: "invalid-number", field: "pf" };
  if (pf.lte(0) || pf.gt(1)) return { ok: false, error: "invalid-pf", field: "pf" };

  const effRaw =
    input.efficiencyPct === undefined ||
    (typeof input.efficiencyPct === "string" && input.efficiencyPct.trim() === "")
      ? "100"
      : input.efficiencyPct;
  const effPct = tryDec(effRaw);
  if (!effPct) return { ok: false, error: "invalid-number", field: "efficiency" };
  if (effPct.lte(0) || effPct.gt(100)) {
    return { ok: false, error: "invalid-efficiency", field: "efficiency" };
  }

  const eta = effPct.div("100");
  const factor = input.system === "3ph" ? SQRT3 : dec("1");
  const sinPhi = input.system === "dc" ? dec("0") : dec("1").minus(pf.pow(2)).sqrt();

  let currentA: Decimal;
  let activePowerKw: Decimal;
  let shaftPowerKw: Decimal;
  let apparentPowerKva: Decimal;

  if (input.solveFor === "current") {
    const pShaft = tryDec(input.powerKw ?? "");
    if (!pShaft) return { ok: false, error: "invalid-number", field: "power" };
    if (pShaft.lte(0)) return { ok: false, error: "must-be-positive", field: "power" };
    shaftPowerKw = pShaft;
    activePowerKw = pShaft.div(eta);
    apparentPowerKva = activePowerKw.div(pf);
    currentA = activePowerKw.times("1000").div(factor.times(v).times(pf));
  } else {
    const amps = tryDec(input.currentA ?? "");
    if (!amps) return { ok: false, error: "invalid-number", field: "current" };
    if (amps.lte(0)) return { ok: false, error: "must-be-positive", field: "current" };
    currentA = amps;
    apparentPowerKva = factor.times(v).times(amps).div("1000");
    activePowerKw = apparentPowerKva.times(pf);
    shaftPowerKw = activePowerKw.times(eta);
  }

  const reactivePowerKvar = apparentPowerKva.times(sinPhi);

  return {
    ok: true,
    currentA,
    activePowerKw,
    shaftPowerKw,
    apparentPowerKva,
    reactivePowerKvar,
    powerFactor: pf,
    efficiencyPct: effPct,
    currentFormatted: formatEngineering(currentA, { decimalPlaces: 2, trimTrailingZeros: false }),
    activePowerFormatted: formatEngineering(activePowerKw, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    shaftPowerFormatted: formatEngineering(shaftPowerKw, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    apparentPowerFormatted: formatEngineering(apparentPowerKva, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    reactivePowerFormatted: formatEngineering(reactivePowerKvar, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
  };
}

export interface PfCorrectionResult {
  readonly ok: true;
  readonly qcKvar: Decimal;
  readonly sBeforeKva: Decimal;
  readonly sAfterKva: Decimal;
  readonly kvaReduction: Decimal;
  readonly currentReductionPct: Decimal;
  readonly qcKvarFormatted: string;
  readonly sBeforeFormatted: string;
  readonly sAfterFormatted: string;
  readonly kvaReductionFormatted: string;
  readonly currentReductionPctFormatted: string;
}

export interface PfCorrectionFailure {
  readonly ok: false;
  readonly error:
    | "invalid-number"
    | "must-be-positive"
    | "invalid-pf"
    | "target-must-exceed-current";
  readonly field?: "power" | "currentPf" | "targetPf";
}

export function calculatePfCorrection(input: {
  readonly activePowerKw: DecimalInput;
  readonly currentPf: DecimalInput;
  readonly targetPf: DecimalInput;
}): PfCorrectionResult | PfCorrectionFailure {
  const p = tryDec(input.activePowerKw);
  if (!p) return { ok: false, error: "invalid-number", field: "power" };
  if (p.lte(0)) return { ok: false, error: "must-be-positive", field: "power" };

  const pf1 = tryDec(input.currentPf);
  if (!pf1) return { ok: false, error: "invalid-number", field: "currentPf" };
  if (pf1.lte(0) || pf1.gt(1)) return { ok: false, error: "invalid-pf", field: "currentPf" };

  const pf2 = tryDec(input.targetPf);
  if (!pf2) return { ok: false, error: "invalid-number", field: "targetPf" };
  if (pf2.lte(0) || pf2.gt(1)) return { ok: false, error: "invalid-pf", field: "targetPf" };
  if (pf2.lte(pf1)) {
    return { ok: false, error: "target-must-exceed-current", field: "targetPf" };
  }

  const tan1 = dec("1").minus(pf1.pow(2)).sqrt().div(pf1);
  const tan2 = dec("1").minus(pf2.pow(2)).sqrt().div(pf2);
  const qc = p.times(tan1.minus(tan2));
  const sBefore = p.div(pf1);
  const sAfter = p.div(pf2);
  const kvaRed = sBefore.minus(sAfter);
  const iRedPct = kvaRed.div(sBefore).times("100");

  return {
    ok: true,
    qcKvar: qc,
    sBeforeKva: sBefore,
    sAfterKva: sAfter,
    kvaReduction: kvaRed,
    currentReductionPct: iRedPct,
    qcKvarFormatted: formatEngineering(qc, { decimalPlaces: 2, trimTrailingZeros: false }),
    sBeforeFormatted: formatEngineering(sBefore, { decimalPlaces: 2, trimTrailingZeros: false }),
    sAfterFormatted: formatEngineering(sAfter, { decimalPlaces: 2, trimTrailingZeros: false }),
    kvaReductionFormatted: formatEngineering(kvaRed, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    currentReductionPctFormatted: formatEngineering(iRedPct, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
  };
}

export type TransformerParallelVerdict =
  "direct" | "conditional-cyclic" | "conditional-swap" | "incompatible";

export interface TransformerParallelEvaluation {
  readonly verdict: TransformerParallelVerdict;
  readonly tone: "nominal" | "warning" | "limit";
  readonly angleDiffDeg: number;
  readonly directAllowed: boolean;
}

/**
 * Evaluates IEC 60076-1 parallel operation compatibility between two 3-phase vector groups.
 * Only identical clock numbers (0° displacement) may be connected terminal-to-terminal directly.
 */
export function evaluateTransformerParallel(
  a: { readonly clockNumber: number; readonly code: string; readonly parallelGroup: string },
  b: { readonly clockNumber: number; readonly code: string; readonly parallelGroup: string },
): TransformerParallelEvaluation {
  const clockA = ((a.clockNumber % 12) + 12) % 12;
  const clockB = ((b.clockNumber % 12) + 12) % 12;
  const angleDiffDeg = ((clockB - clockA + 12) % 12) * 30;

  if (clockA === clockB) {
    return { verdict: "direct", tone: "nominal", angleDiffDeg: 0, directAllowed: true };
  }
  if (Math.abs(clockA - clockB) % 4 === 0) {
    return {
      verdict: "conditional-cyclic",
      tone: "warning",
      angleDiffDeg,
      directAllowed: false,
    };
  }
  if (clockA % 2 === 1 && clockB % 2 === 1) {
    return {
      verdict: "conditional-swap",
      tone: "warning",
      angleDiffDeg,
      directAllowed: false,
    };
  }
  return { verdict: "incompatible", tone: "limit", angleDiffDeg, directAllowed: false };
}
