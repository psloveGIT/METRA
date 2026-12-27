import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type {
  CableSizeEntry,
  ConductorMaterial,
  GroupingFactorRow,
  InstallationMethod,
  InsulationType,
  TempCorrectionRow,
} from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60364-5-52 / IEC 60228",
  edition: "2009 / 2004",
  publisher: "IEC",
  clause: "Ampacity Derating, Conductor Resistance & Voltage Drop",
  clauseFa: "ضرایب تصحیح جریان مجاز، مقاومت هادی و افت ولتاژ",
  notes:
    "Temperature-corrected conductor resistance, ambient/grouping ampacity derating (including dedicated aluminum tables and buried grouping), voltage drop, and minimum cable size selection.",
  notesFa:
    "تصحیح دمایی مقاومت هادی، ضرایب تصحیح دمای محیط و هم‌گروهی (شامل جداول مستقل آلومینیوم و کابل دفنی)، محاسبه افت ولتاژ و انتخاب حداقل مقطع کابل.",
  verifiedByTest: true,
});

export const EARTHING_STANDARD_REF = defineStandardRef({
  standard: "IEC 60364-5-54",
  edition: "2011 (Ed. 3.0)",
  publisher: "IEC",
  clause: "Clause 543.1.1, Table 54.2 & Annex A (Tables A.54.2–A.54.3)",
  clauseFa: "بند 543.1.1، جدول 54.2 و پیوست A (جداول A.54.2–A.54.3)",
  notes:
    "Minimum protective earthing (PE) conductor cross-sectional area including dissimilar-material k1/k2 scaling and adiabatic short-circuit verification.",
  notesFa:
    "حداقل سطح مقطع هادی حفاظتی ارت (PE) شامل ضریب k_1/k_2 برای فلزات غیرهم‌جنس و بررسی حرارتی آدیاباتیک اتصال کوتاه.",
  verifiedByTest: true,
});

const SQRT3 = dec("3").sqrt();
const ALPHA_CU = dec("0.00393");
const ALPHA_AL = dec("0.00403");

function interpTempFactor(
  tempC: Decimal,
  rows: readonly TempCorrectionRow[],
  insulation: InsulationType,
): Decimal | null {
  const first = rows[0];
  const last = rows[rows.length - 1];
  if (!first || !last) return null;
  if (tempC.lt(first.tempC) || tempC.gt(last.tempC)) return null;

  const getF = (row: TempCorrectionRow) =>
    dec(insulation === "PVC" ? row.pvcFactor : row.xlpeFactor);

  for (let i = 0; i < rows.length - 1; i++) {
    const r0 = rows[i];
    const r1 = rows[i + 1];
    if (!r0 || !r1) continue;
    if (tempC.eq(r0.tempC)) return getF(r0);
    if (tempC.eq(r1.tempC)) return getF(r1);
    if (tempC.gt(r0.tempC) && tempC.lt(r1.tempC)) {
      const f0 = getF(r0);
      const f1 = getF(r1);
      return f0.plus(
        f1
          .minus(f0)
          .times(tempC.minus(r0.tempC))
          .div(dec(r1.tempC - r0.tempC)),
      );
    }
  }
  return getF(last);
}

function lookupGroupingFactor(
  circuits: Decimal,
  rows: readonly GroupingFactorRow[],
  method: InstallationMethod,
): Decimal | null {
  const first = rows[0];
  const last = rows[rows.length - 1];
  if (!first || !last) return null;
  if (!circuits.isInteger() || circuits.lt(first.circuits) || circuits.gt(last.circuits)) {
    return null;
  }
  const pickFactor = (row: GroupingFactorRow) =>
    dec(method === "E" ? row.trayFactor : method === "D1" ? row.buriedFactor : row.bunchedFactor);
  const n = circuits.toNumber();
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    if (row.circuits === n) return pickFactor(row);
    const next = rows[i + 1];
    if (next && n > row.circuits && n < next.circuits) {
      const f0 = pickFactor(row);
      const f1 = pickFactor(next);
      return f0.plus(
        f1
          .minus(f0)
          .times(n - row.circuits)
          .div(next.circuits - row.circuits),
      );
    }
  }
  return pickFactor(last);
}

export interface CableSizingInput {
  readonly system: "3ph" | "1ph" | "dc";
  readonly material: ConductorMaterial;
  readonly insulation: InsulationType;
  readonly method: InstallationMethod;
  readonly currentA: DecimalInput;
  readonly lengthM: DecimalInput;
  readonly voltageV: DecimalInput;
  readonly powerFactor?: DecimalInput;
  readonly ambientC?: DecimalInput;
  readonly circuitsCount?: DecimalInput;
  readonly maxDropPct?: DecimalInput;
}

export interface EvaluatedCableRow {
  readonly sizeMm2: string;
  readonly baseAmpacityA: Decimal;
  readonly deratedAmpacityIz: Decimal;
  readonly rOpOhmKm: Decimal;
  readonly voltageDropV: Decimal;
  readonly voltageDropPct: Decimal;
  readonly passesCurrent: boolean;
  readonly passesDrop: boolean;
  readonly passesBoth: boolean;
  readonly izFormatted: string;
  readonly dropVFormatted: string;
  readonly dropPctFormatted: string;
  readonly rOpFormatted: string;
}

export interface CableSizingResult {
  readonly ok: true;
  readonly k1Ambient: Decimal;
  readonly k2Grouping: Decimal;
  readonly k1Formatted: string;
  readonly k2Formatted: string;
  readonly opTempC: number;
  readonly recommended: EvaluatedCableRow | null;
  readonly parallelRunsRequired: boolean;
  readonly candidates: readonly EvaluatedCableRow[];
}

export type CableSizingField =
  | "loadCurrentA"
  | "lengthM"
  | "voltageV"
  | "powerFactor"
  | "ambientC"
  | "circuitsCount"
  | "maxDropPct";

export interface CableSizingFailure {
  readonly ok: false;
  readonly error:
    | "invalid-number"
    | "must-be-positive"
    | "invalid-pf"
    | "ambient-out-of-range"
    | "circuits-out-of-range";
  readonly field: CableSizingField;
  readonly validRangeLabel?: string;
}

export function calculateCableSizing(
  input: CableSizingInput,
  cables: readonly CableSizeEntry[],
  airTempRows: readonly TempCorrectionRow[],
  groundTempRows: readonly TempCorrectionRow[],
  groupingRows: readonly GroupingFactorRow[],
): CableSizingResult | CableSizingFailure {
  const amps = tryDec(input.currentA);
  if (!amps) return { ok: false, error: "invalid-number", field: "loadCurrentA" };
  if (amps.lte(0)) return { ok: false, error: "must-be-positive", field: "loadCurrentA" };

  const lenM = tryDec(input.lengthM);
  if (!lenM) return { ok: false, error: "invalid-number", field: "lengthM" };
  if (lenM.lte(0)) return { ok: false, error: "must-be-positive", field: "lengthM" };

  const v = tryDec(input.voltageV);
  if (!v) return { ok: false, error: "invalid-number", field: "voltageV" };
  if (v.lte(0)) return { ok: false, error: "must-be-positive", field: "voltageV" };

  const pfRaw =
    input.system === "dc"
      ? "1"
      : input.powerFactor === undefined ||
          (typeof input.powerFactor === "string" && input.powerFactor.trim() === "")
        ? "0.85"
        : input.powerFactor;
  const pf = tryDec(pfRaw);
  if (!pf) return { ok: false, error: "invalid-number", field: "powerFactor" };
  if (pf.lte(0) || pf.gt(1)) return { ok: false, error: "invalid-pf", field: "powerFactor" };

  const ambDefault = input.method === "D1" ? "20" : "30";
  const ambRaw =
    input.ambientC === undefined ||
    (typeof input.ambientC === "string" && input.ambientC.trim() === "")
      ? ambDefault
      : input.ambientC;
  const ambC = tryDec(ambRaw);
  if (!ambC) return { ok: false, error: "invalid-number", field: "ambientC" };

  const tempRows = input.method === "D1" ? groundTempRows : airTempRows;
  const k1 = interpTempFactor(ambC, tempRows, input.insulation);
  if (!k1) {
    return {
      ok: false,
      error: "ambient-out-of-range",
      field: "ambientC",
      validRangeLabel: "10–60 °C",
    };
  }

  const grpRaw =
    input.circuitsCount === undefined ||
    (typeof input.circuitsCount === "string" && input.circuitsCount.trim() === "")
      ? "1"
      : input.circuitsCount;
  const grp = tryDec(grpRaw);
  if (!grp) return { ok: false, error: "invalid-number", field: "circuitsCount" };
  const k2 = lookupGroupingFactor(grp, groupingRows, input.method);
  if (!k2) {
    return {
      ok: false,
      error: "circuits-out-of-range",
      field: "circuitsCount",
      validRangeLabel: "1–12",
    };
  }

  const dropRaw =
    input.maxDropPct === undefined ||
    (typeof input.maxDropPct === "string" && input.maxDropPct.trim() === "")
      ? "3"
      : input.maxDropPct;
  const maxDropPct = tryDec(dropRaw);
  if (!maxDropPct) return { ok: false, error: "invalid-number", field: "maxDropPct" };
  if (maxDropPct.lte(0)) return { ok: false, error: "must-be-positive", field: "maxDropPct" };

  const opTempC = input.insulation === "PVC" ? 70 : 90;
  const alpha = input.material === "cu" ? ALPHA_CU : ALPHA_AL;
  const tempMult = dec("1").plus(alpha.times(dec(opTempC - 20)));
  const bFactor = input.system === "3ph" ? SQRT3 : dec("2");
  const sinPhi = input.system === "dc" ? dec("0") : dec("1").minus(pf.pow(2)).sqrt();
  const lenKm = lenM.div("1000");

  const candidates: EvaluatedCableRow[] = [];
  let recommended: EvaluatedCableRow | null = null;

  for (const cable of cables) {
    const r20Str = input.material === "cu" ? cable.cuR20OhmKm : cable.alR20OhmKm;
    if (!r20Str) continue;

    const tableKey =
      input.material === "cu"
        ? input.insulation === "PVC"
          ? input.system === "3ph"
            ? cable.cuPvc3
            : cable.cuPvc2
          : input.system === "3ph"
            ? cable.cuXlpe3
            : cable.cuXlpe2
        : input.insulation === "PVC"
          ? input.system === "3ph"
            ? cable.alPvc3
            : cable.alPvc2
          : input.system === "3ph"
            ? cable.alXlpe3
            : cable.alXlpe2;
    if (!tableKey) continue;

    const baseAmpacityA = dec(tableKey[input.method]);
    const iz = baseAmpacityA.times(k1).times(k2);
    const rOp = dec(r20Str).times(tempMult);
    const x = input.system === "dc" ? dec("0") : dec(cable.reactanceOhmKm);
    const dropV = bFactor
      .times(rOp.times(pf).plus(x.times(sinPhi)))
      .times(lenKm)
      .times(amps);
    const dropPct = dropV.div(v).times("100");
    const passesCurrent = iz.gte(amps);
    const passesDrop = dropPct.lte(maxDropPct);
    const passesBoth = passesCurrent && passesDrop;

    const evaluated: EvaluatedCableRow = {
      sizeMm2: cable.sizeMm2,
      baseAmpacityA,
      deratedAmpacityIz: iz,
      rOpOhmKm: rOp,
      voltageDropV: dropV,
      voltageDropPct: dropPct,
      passesCurrent,
      passesDrop,
      passesBoth,
      izFormatted: formatEngineering(iz, { decimalPlaces: 1, trimTrailingZeros: true }),
      dropVFormatted: formatEngineering(dropV, { decimalPlaces: 2, trimTrailingZeros: false }),
      dropPctFormatted: formatEngineering(dropPct, { decimalPlaces: 2, trimTrailingZeros: false }),
      rOpFormatted: formatEngineering(rOp, { decimalPlaces: 4, trimTrailingZeros: false }),
    };
    candidates.push(evaluated);
    if (!recommended && passesBoth) {
      recommended = evaluated;
    }
  }

  return {
    ok: true,
    k1Ambient: k1,
    k2Grouping: k2,
    k1Formatted: formatEngineering(k1, { decimalPlaces: 2, trimTrailingZeros: false }),
    k2Formatted: formatEngineering(k2, { decimalPlaces: 2, trimTrailingZeros: false }),
    opTempC,
    recommended,
    parallelRunsRequired: recommended === null,
    candidates,
  };
}

const STD_IEC_SIZES = [
  "1.5",
  "2.5",
  "4",
  "6",
  "10",
  "16",
  "25",
  "35",
  "50",
  "70",
  "95",
  "120",
  "150",
  "185",
  "240",
  "300",
  "400",
] as const;

export interface EarthingPeResult {
  readonly ok: true;
  readonly table542MinMm2: Decimal;
  readonly baseTable542MinMm2: Decimal;
  readonly kRatio: Decimal;
  readonly dissimilarMaterial: boolean;
  readonly adiabaticMinMm2: Decimal | null;
  readonly governingMinMm2: Decimal;
  readonly recommendedStandardMm2: string | null;
  readonly table542Formatted: string;
  readonly kRatioFormatted: string;
  readonly adiabaticFormatted: string | null;
  readonly governingFormatted: string;
}

export interface EarthingPeFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive";
  readonly field?: "phase" | "fault" | "time" | "k";
}

export function calculateEarthingPe(input: {
  readonly phaseSizeMm2: DecimalInput;
  readonly faultCurrentKa?: DecimalInput;
  readonly clearingTimeS?: DecimalInput;
  readonly kFactor?: DecimalInput;
  readonly phaseKFactor?: DecimalInput;
}): EarthingPeResult | EarthingPeFailure {
  const sPhase = tryDec(input.phaseSizeMm2);
  if (!sPhase) return { ok: false, error: "invalid-number", field: "phase" };
  if (sPhase.lte(0)) return { ok: false, error: "must-be-positive", field: "phase" };

  const k2 = tryDec(input.kFactor ?? "115");
  if (!k2) return { ok: false, error: "invalid-number", field: "k" };
  if (k2.lte(0)) return { ok: false, error: "must-be-positive", field: "k" };

  const phaseKRaw =
    input.phaseKFactor === undefined || String(input.phaseKFactor).trim() === ""
      ? null
      : input.phaseKFactor;
  const k1 = phaseKRaw === null ? k2 : tryDec(phaseKRaw);
  if (!k1) return { ok: false, error: "invalid-number", field: "k" };
  if (k1.lte(0)) return { ok: false, error: "must-be-positive", field: "k" };

  // IEC 60364-5-54 Clause 543.1.1 & Table 54.2 (with k1/k2 scaling for dissimilar materials)
  const baseTable542 = sPhase.lte("16") ? sPhase : sPhase.lte("35") ? dec("16") : sPhase.div("2");
  const kRatio = k1.div(k2);
  const table542 = baseTable542.times(kRatio);

  const hasFaultStr =
    input.faultCurrentKa !== undefined && String(input.faultCurrentKa).trim() !== "";
  const hasTimeStr = input.clearingTimeS !== undefined && String(input.clearingTimeS).trim() !== "";

  let iF: Decimal | null = null;
  if (hasFaultStr) {
    iF = tryDec(input.faultCurrentKa ?? "");
    if (!iF) return { ok: false, error: "invalid-number", field: "fault" };
    if (iF.lte(0)) return { ok: false, error: "must-be-positive", field: "fault" };
  }

  let tS: Decimal | null = null;
  if (hasTimeStr) {
    tS = tryDec(input.clearingTimeS ?? "");
    if (!tS) return { ok: false, error: "invalid-number", field: "time" };
    if (tS.lte(0)) return { ok: false, error: "must-be-positive", field: "time" };
  }

  const adiabatic = iF && tS ? iF.times("1000").times(tS.sqrt()).div(k2) : null;

  const governing = adiabatic?.gt(table542) ? adiabatic : table542;
  const recommended = STD_IEC_SIZES.find((sz) => dec(sz).gte(governing)) ?? null;

  return {
    ok: true,
    table542MinMm2: table542,
    baseTable542MinMm2: baseTable542,
    kRatio,
    dissimilarMaterial: !kRatio.eq(1),
    adiabaticMinMm2: adiabatic,
    governingMinMm2: governing,
    recommendedStandardMm2: recommended,
    table542Formatted: formatEngineering(table542, { decimalPlaces: 2, trimTrailingZeros: true }),
    kRatioFormatted: formatEngineering(kRatio, { decimalPlaces: 2, trimTrailingZeros: false }),
    adiabaticFormatted: adiabatic
      ? formatEngineering(adiabatic, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
    governingFormatted: formatEngineering(governing, {
      decimalPlaces: 2,
      trimTrailingZeros: true,
    }),
  };
}
