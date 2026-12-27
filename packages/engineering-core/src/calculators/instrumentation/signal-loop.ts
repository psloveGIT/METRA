import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const IEC_60381_STANDARD_REF = defineStandardRef({
  standard: "IEC 60381-1",
  edition: "1982",
  publisher: "IEC",
  clause: "Analogue Signals for Process Control Systems — Direct Current Signals",
  clauseFa: "سیگنال‌های جریان مستقیم آنالوگ در سیستم‌های کنترل فرآیند",
  notes:
    "Defines standard 4–20 mA and 0–20 mA analogue signal ranges, linear and square-root (DP flow) scaling, and 2-wire loop load resistance budgets.",
  notesFa:
    "بازه استاندارد سیگنال‌های آنالوگ 4–20 mA و 0–20 mA، مقیاس‌بندی خطی/جذرگیری (DP Flow) و محاسبه بودجه مقاومت حلقه دو سیمه.",
  verifiedByTest: true,
});

export const NAMUR_NE43_STANDARD_REF = defineStandardRef({
  standard: "NAMUR NE 43",
  edition: "2003",
  publisher: "NAMUR",
  clause: "Standardization of the Signal Level for the Failure Information of Digital Transmitters",
  clauseFa: "استانداردسازی سطوح سیگنال خطا و تشخیصی برای ترانسمیترهای دیجیتال",
  notes:
    "Defines 4–20 mA normal range (3.8–20.5 mA), warning bands, low fault (≤ 3.6 mA), and high fault (≥ 21.0 mA) diagnostic thresholds.",
  notesFa:
    "تعریف محدوده اندازه‌گیری عادی (3.8–20.5 mA)، بازه‌های هشدار و آستانه‌های خطای پایین (≤ 3.6 mA) و بالا (≥ 21.0 mA) در حلقه‌های 4–20 mA.",
  verifiedByTest: true,
});

export const STANDARD_REF = IEC_60381_STANDARD_REF;

export type AnalogSignalType = "4-20mA" | "0-20mA" | "0-10V" | "1-5V";
export type SignalScalingMode = "linear" | "sqrt";

export interface AnalogSignalRange {
  readonly id: AnalogSignalType;
  readonly label: string;
  readonly min: string;
  readonly max: string;
  readonly unit: "mA" | "V";
  readonly hasNamur: boolean;
}

export const ANALOG_SIGNAL_RANGES: readonly AnalogSignalRange[] = Object.freeze([
  { id: "4-20mA", label: "4–20 mA", min: "4", max: "20", unit: "mA", hasNamur: true },
  { id: "0-20mA", label: "0–20 mA", min: "0", max: "20", unit: "mA", hasNamur: false },
  { id: "0-10V", label: "0–10 V", min: "0", max: "10", unit: "V", hasNamur: false },
  { id: "1-5V", label: "1–5 V", min: "1", max: "5", unit: "V", hasNamur: false },
]);

export type NamurStatus = "under-fault" | "low-warning" | "normal" | "high-warning" | "over-fault";

export function evaluateNamurNe43(currentMa: Decimal): NamurStatus {
  if (currentMa.lte("3.6")) return "under-fault";
  if (currentMa.lt("3.8")) return "low-warning";
  if (currentMa.lte("20.5")) return "normal";
  if (currentMa.lt("21.0")) return "high-warning";
  return "over-fault";
}

export interface CalibrationPoint {
  readonly pctFlow: number;
  readonly pvFormatted: string;
  readonly signalFormatted: string;
  readonly pctSignalFormatted: string;
}

export interface SignalScalingResult {
  readonly ok: true;
  readonly signalType: AnalogSignalType;
  readonly signalUnit: "mA" | "V";
  readonly signalValue: Decimal;
  readonly processValue: Decimal;
  readonly pctSpan: Decimal;
  readonly pctSignal: Decimal;
  readonly signalFormatted: string;
  readonly processFormatted: string;
  readonly pctSpanFormatted: string;
  readonly pctSignalFormatted: string;
  readonly namurStatus: NamurStatus | null;
  readonly calibrationPoints: readonly CalibrationPoint[];
}

export interface SignalScalingFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "zero-span" | "negative-sqrt";
  readonly field?: "signal" | "pv" | "lrv" | "urv";
}

export type SignalScalingOutput = SignalScalingResult | SignalScalingFailure;

function buildCalibrationTable(
  sigRange: AnalogSignalRange,
  lrv: Decimal,
  urv: Decimal,
  mode: SignalScalingMode,
): readonly CalibrationPoint[] {
  const sMin = dec(sigRange.min);
  const sSpan = dec(sigRange.max).minus(sMin);
  const pvSpan = urv.minus(lrv);

  return [0, 25, 50, 75, 100].map((pct) => {
    const fracFlow = dec(pct).div("100");
    const fracSig = mode === "sqrt" ? fracFlow.pow(2) : fracFlow;
    const pv = lrv.plus(fracFlow.times(pvSpan));
    const sig = sMin.plus(fracSig.times(sSpan));
    return {
      pctFlow: pct,
      pvFormatted: formatEngineering(pv, { decimalPlaces: 3, trimTrailingZeros: true }),
      signalFormatted: formatEngineering(sig, { decimalPlaces: 3, trimTrailingZeros: false }),
      pctSignalFormatted: formatEngineering(fracSig.times("100"), {
        decimalPlaces: 2,
        trimTrailingZeros: true,
      }),
    };
  });
}

const DEFAULT_SIGNAL_RANGE: AnalogSignalRange = {
  id: "4-20mA",
  label: "4–20 mA",
  min: "4",
  max: "20",
  unit: "mA",
  hasNamur: true,
};

function getSignalRange(signalType: AnalogSignalType): AnalogSignalRange {
  return ANALOG_SIGNAL_RANGES.find((r) => r.id === signalType) ?? DEFAULT_SIGNAL_RANGE;
}

export function scaleSignalToProcess(input: {
  readonly signalType: AnalogSignalType;
  readonly signalValue: DecimalInput;
  readonly lrv: DecimalInput;
  readonly urv: DecimalInput;
  readonly mode: SignalScalingMode;
}): SignalScalingOutput {
  const sig = tryDec(input.signalValue);
  if (!sig) return { ok: false, error: "invalid-number", field: "signal" };
  const lrv = tryDec(input.lrv);
  if (!lrv) return { ok: false, error: "invalid-number", field: "lrv" };
  const urv = tryDec(input.urv);
  if (!urv) return { ok: false, error: "invalid-number", field: "urv" };
  if (urv.eq(lrv)) return { ok: false, error: "zero-span", field: "urv" };

  const range = getSignalRange(input.signalType);
  const sMin = dec(range.min);
  const sSpan = dec(range.max).minus(sMin);
  const fracSig = sig.minus(sMin).div(sSpan);

  if (input.mode === "sqrt" && fracSig.lt(0)) {
    return { ok: false, error: "negative-sqrt", field: "signal" };
  }

  const fracFlow = input.mode === "sqrt" ? fracSig.sqrt() : fracSig;
  const pv = lrv.plus(fracFlow.times(urv.minus(lrv)));

  return {
    ok: true,
    signalType: range.id,
    signalUnit: range.unit,
    signalValue: sig,
    processValue: pv,
    pctSpan: fracFlow.times("100"),
    pctSignal: fracSig.times("100"),
    signalFormatted: formatEngineering(sig, { decimalPlaces: 3, trimTrailingZeros: false }),
    processFormatted: formatEngineering(pv, { decimalPlaces: 3, trimTrailingZeros: true }),
    pctSpanFormatted: formatEngineering(fracFlow.times("100"), {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    pctSignalFormatted: formatEngineering(fracSig.times("100"), {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    namurStatus: range.hasNamur ? evaluateNamurNe43(sig) : null,
    calibrationPoints: buildCalibrationTable(range, lrv, urv, input.mode),
  };
}

export function scaleProcessToSignal(input: {
  readonly signalType: AnalogSignalType;
  readonly processValue: DecimalInput;
  readonly lrv: DecimalInput;
  readonly urv: DecimalInput;
  readonly mode: SignalScalingMode;
}): SignalScalingOutput {
  const pv = tryDec(input.processValue);
  if (!pv) return { ok: false, error: "invalid-number", field: "pv" };
  const lrv = tryDec(input.lrv);
  if (!lrv) return { ok: false, error: "invalid-number", field: "lrv" };
  const urv = tryDec(input.urv);
  if (!urv) return { ok: false, error: "invalid-number", field: "urv" };
  if (urv.eq(lrv)) return { ok: false, error: "zero-span", field: "urv" };

  const range = getSignalRange(input.signalType);
  const sMin = dec(range.min);
  const sSpan = dec(range.max).minus(sMin);
  const fracFlow = pv.minus(lrv).div(urv.minus(lrv));

  if (input.mode === "sqrt" && fracFlow.lt(0)) {
    return { ok: false, error: "negative-sqrt", field: "pv" };
  }

  const fracSig = input.mode === "sqrt" ? fracFlow.pow(2) : fracFlow;
  const sig = sMin.plus(fracSig.times(sSpan));

  return {
    ok: true,
    signalType: range.id,
    signalUnit: range.unit,
    signalValue: sig,
    processValue: pv,
    pctSpan: fracFlow.times("100"),
    pctSignal: fracSig.times("100"),
    signalFormatted: formatEngineering(sig, { decimalPlaces: 3, trimTrailingZeros: false }),
    processFormatted: formatEngineering(pv, { decimalPlaces: 3, trimTrailingZeros: true }),
    pctSpanFormatted: formatEngineering(fracFlow.times("100"), {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    pctSignalFormatted: formatEngineering(fracSig.times("100"), {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    namurStatus: range.hasNamur ? evaluateNamurNe43(sig) : null,
    calibrationPoints: buildCalibrationTable(range, lrv, urv, input.mode),
  };
}

export interface LoopLoadBudgetResult {
  readonly ok: true;
  readonly totalResistanceOhm: Decimal;
  readonly totalResistanceFormatted: string;
  readonly rMax20MaOhm: Decimal;
  readonly rMaxFault215MaOhm: Decimal;
  readonly vAtTx20Ma: Decimal;
  readonly vAtTx215Ma: Decimal;
  readonly headroom20MaV: Decimal;
  readonly pass20Ma: boolean;
  readonly passFault215Ma: boolean;
  readonly rMax20MaFormatted: string;
  readonly rMaxFault215MaFormatted: string;
  readonly vAtTx20MaFormatted: string;
  readonly headroom20MaFormatted: string;
}

export interface LoopLoadBudgetFailure {
  readonly ok: false;
  readonly error:
    | "invalid-number"
    | "supply-must-be-positive"
    | "must-be-non-negative"
    | "insufficient-supply";
  readonly field?: "supply" | "minTx" | "cable" | "load";
}

export function calculateLoopLoadBudget(input: {
  readonly supplyV: DecimalInput;
  readonly minTxV: DecimalInput;
  readonly loopResistanceOhm?: DecimalInput;
  readonly cableResistanceOhm?: DecimalInput;
  readonly loadResistanceOhm?: DecimalInput;
}): LoopLoadBudgetResult | LoopLoadBudgetFailure {
  const supply = tryDec(input.supplyV);
  if (!supply) return { ok: false, error: "invalid-number", field: "supply" };
  if (supply.lte(0)) return { ok: false, error: "supply-must-be-positive", field: "supply" };

  const minTx = tryDec(input.minTxV);
  if (!minTx) return { ok: false, error: "invalid-number", field: "minTx" };
  if (minTx.lt(0)) return { ok: false, error: "must-be-non-negative", field: "minTx" };
  if (supply.lte(minTx)) {
    return { ok: false, error: "insufficient-supply", field: "supply" };
  }

  let rLoop: Decimal;
  if (input.cableResistanceOhm !== undefined || input.loadResistanceOhm !== undefined) {
    const cableRaw =
      input.cableResistanceOhm === undefined ||
      (typeof input.cableResistanceOhm === "string" && input.cableResistanceOhm.trim() === "")
        ? "0"
        : input.cableResistanceOhm;
    const rCable = tryDec(cableRaw);
    if (!rCable) return { ok: false, error: "invalid-number", field: "cable" };
    if (rCable.lt(0)) return { ok: false, error: "must-be-non-negative", field: "cable" };

    const loadRaw =
      input.loadResistanceOhm === undefined ||
      (typeof input.loadResistanceOhm === "string" && input.loadResistanceOhm.trim() === "")
        ? "0"
        : input.loadResistanceOhm;
    const rLoad = tryDec(loadRaw);
    if (!rLoad) return { ok: false, error: "invalid-number", field: "load" };
    if (rLoad.lt(0)) return { ok: false, error: "must-be-non-negative", field: "load" };

    rLoop = rCable.plus(rLoad);
  } else {
    const rRaw =
      input.loopResistanceOhm === undefined ||
      (typeof input.loopResistanceOhm === "string" && input.loopResistanceOhm.trim() === "")
        ? "0"
        : input.loopResistanceOhm;
    const parsedLoop = tryDec(rRaw);
    if (!parsedLoop) return { ok: false, error: "invalid-number", field: "load" };
    if (parsedLoop.lt(0)) return { ok: false, error: "must-be-non-negative", field: "load" };
    rLoop = parsedLoop;
  }

  const diffV = supply.minus(minTx);
  const rMax20 = diffV.div("0.020");
  const rMax215 = diffV.div("0.0215");
  const vAtTx20 = supply.minus(rLoop.times("0.020"));
  const vAtTx215 = supply.minus(rLoop.times("0.0215"));
  const headroom20 = vAtTx20.minus(minTx);

  return {
    ok: true,
    totalResistanceOhm: rLoop,
    totalResistanceFormatted: formatEngineering(rLoop, {
      decimalPlaces: 1,
      trimTrailingZeros: true,
    }),
    rMax20MaOhm: rMax20,
    rMaxFault215MaOhm: rMax215,
    vAtTx20Ma: vAtTx20,
    vAtTx215Ma: vAtTx215,
    headroom20MaV: headroom20,
    pass20Ma: headroom20.gte(0),
    passFault215Ma: vAtTx215.gte(minTx),
    rMax20MaFormatted: formatEngineering(rMax20, { decimalPlaces: 1, trimTrailingZeros: true }),
    rMaxFault215MaFormatted: formatEngineering(rMax215, {
      decimalPlaces: 1,
      trimTrailingZeros: true,
    }),
    vAtTx20MaFormatted: formatEngineering(vAtTx20, { decimalPlaces: 2, trimTrailingZeros: false }),
    headroom20MaFormatted: formatEngineering(headroom20, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
  };
}
