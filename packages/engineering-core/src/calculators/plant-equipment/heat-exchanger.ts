import type Decimal from "decimal.js";
import { EngineeringDecimal, normalizeZero, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const TEMA_STANDARD_REF = defineStandardRef({
  standard: "TEMA Standards",
  edition: "10th Ed. (2019)",
  publisher: "TEMA",
  clause: "Section 1 (Nomenclature) & RGP-T-2.4 (Fouling Resistances)",
  notes:
    "Deterministic TEMA 3-letter designation parser and LMTD shell-and-tube heat-exchanger sizing helper using 40-digit Decimal.js arithmetic.",
  verifiedByTest: true,
});

export const STANDARD_REF = TEMA_STANDARD_REF;

export type LmtdFlowArrangement = "counter" | "parallel";

export interface LmtdInput {
  tHotIn: string;
  tHotOut: string;
  tColdIn: string;
  tColdOut: string;
  flowArrangement: LmtdFlowArrangement;
  ftFactor?: string;
  heatDutyKw?: string;
  overallU?: string;
}

export type LmtdErrorCode =
  | "invalid-number"
  | "must-be-positive"
  | "hot-must-cool"
  | "cold-must-heat"
  | "invalid-temperature-cross"
  | "invalid-ft-factor";

export interface LmtdResult {
  ok: true;
  dt1C: string;
  dt2C: string;
  lmtdC: string;
  ftFactor: string;
  correctedLmtdC: string;
  lowFtWarning: boolean;
  requiredAreaM2: string | null;
  isEqualApproachLimit: boolean;
  hasTemperatureCross: boolean;
}

export interface LmtdFailure {
  ok: false;
  error: LmtdErrorCode;
  field?: "tHotIn" | "tHotOut" | "tColdIn" | "tColdOut" | "ftFactor" | "heatDutyKw" | "overallU";
}

function parseFiniteDecimal(raw: string): Decimal | null {
  return tryDec(raw);
}

export function calculateLmtd(input: LmtdInput): LmtdResult | LmtdFailure {
  const tHotIn = parseFiniteDecimal(input.tHotIn);
  if (!tHotIn) return { ok: false, error: "invalid-number", field: "tHotIn" };
  const tHotOut = parseFiniteDecimal(input.tHotOut);
  if (!tHotOut) return { ok: false, error: "invalid-number", field: "tHotOut" };
  const tColdIn = parseFiniteDecimal(input.tColdIn);
  if (!tColdIn) return { ok: false, error: "invalid-number", field: "tColdIn" };
  const tColdOut = parseFiniteDecimal(input.tColdOut);
  if (!tColdOut) return { ok: false, error: "invalid-number", field: "tColdOut" };

  let ft = new EngineeringDecimal("1");
  if (input.ftFactor !== undefined && input.ftFactor.trim() !== "") {
    const parsedFt = parseFiniteDecimal(input.ftFactor);
    if (!parsedFt) return { ok: false, error: "invalid-number", field: "ftFactor" };
    if (parsedFt.lt("0.5") || parsedFt.gt("1")) {
      return { ok: false, error: "invalid-ft-factor", field: "ftFactor" };
    }
    ft = parsedFt;
  }

  let heatDutyKw: Decimal | null = null;
  if (input.heatDutyKw !== undefined && input.heatDutyKw.trim() !== "") {
    const parsedQ = parseFiniteDecimal(input.heatDutyKw);
    if (!parsedQ) return { ok: false, error: "invalid-number", field: "heatDutyKw" };
    if (parsedQ.lte("0")) return { ok: false, error: "must-be-positive", field: "heatDutyKw" };
    heatDutyKw = parsedQ;
  }

  let overallU: Decimal | null = null;
  if (input.overallU !== undefined && input.overallU.trim() !== "") {
    const parsedU = parseFiniteDecimal(input.overallU);
    if (!parsedU) return { ok: false, error: "invalid-number", field: "overallU" };
    if (parsedU.lte("0")) return { ok: false, error: "must-be-positive", field: "overallU" };
    overallU = parsedU;
  }

  if (tHotIn.lte(tHotOut)) {
    return { ok: false, error: "hot-must-cool", field: "tHotOut" };
  }
  if (tColdOut.lte(tColdIn)) {
    return { ok: false, error: "cold-must-heat", field: "tColdOut" };
  }

  const dt1 = input.flowArrangement === "counter" ? tHotIn.minus(tColdOut) : tHotIn.minus(tColdIn);
  const dt2 =
    input.flowArrangement === "counter" ? tHotOut.minus(tColdIn) : tHotOut.minus(tColdOut);

  if (dt1.lte("0") || dt2.lte("0")) {
    return { ok: false, error: "invalid-temperature-cross" };
  }

  const maxDt = EngineeringDecimal.max(dt1, dt2);
  const isEqualApproachLimit =
    dt1.eq(dt2) || dt1.minus(dt2).abs().div(maxDt).lt(new EngineeringDecimal("1e-9"));

  const lmtd = isEqualApproachLimit
    ? dt1.plus(dt2).div("2")
    : dt1.minus(dt2).div(dt1.div(dt2).ln());

  const corrected = lmtd.times(ft);
  const lowFtWarning = ft.lt("0.75");
  const requiredAreaM2 =
    heatDutyKw && overallU
      ? normalizeZero(heatDutyKw.times("1000").div(overallU.times(corrected)))
          .toDecimalPlaces(2)
          .toString()
      : null;
  const hasTemperatureCross = input.flowArrangement === "counter" && tColdOut.gt(tHotOut);

  return {
    ok: true,
    dt1C: normalizeZero(dt1).toDecimalPlaces(2).toString(),
    dt2C: normalizeZero(dt2).toDecimalPlaces(2).toString(),
    lmtdC: normalizeZero(lmtd).toDecimalPlaces(2).toString(),
    ftFactor: normalizeZero(ft).toDecimalPlaces(3).toString(),
    correctedLmtdC: normalizeZero(corrected).toDecimalPlaces(2).toString(),
    lowFtWarning,
    requiredAreaM2,
    isEqualApproachLimit,
    hasTemperatureCross,
  };
}

export type TemaFrontCode = "A" | "B" | "C" | "N" | "D";
export type TemaShellCode = "E" | "F" | "G" | "H" | "J" | "K" | "X";
export type TemaRearCode = "L" | "M" | "N" | "P" | "S" | "T" | "U" | "W";

const VALID_FRONT = new Set<string>(["A", "B", "C", "N", "D"]);
const VALID_SHELL = new Set<string>(["E", "F", "G", "H", "J", "K", "X"]);
const VALID_REAR = new Set<string>(["L", "M", "N", "P", "S", "T", "U", "W"]);

export interface DecodedTemaCode {
  ok: true;
  code: string;
  front: TemaFrontCode;
  shell: TemaShellCode;
  rear: TemaRearCode;
  removableBundle: boolean;
  warnings: (
    | "c-with-fixed-rear"
    | "n-with-removable-rear"
    | "kettle-fixed-rear"
    | "f-with-leakage"
  )[];
}

export interface DecodedTemaFailure {
  ok: false;
  error: "invalid-tema-code";
}

export function decodeTemaCode(raw: string): DecodedTemaCode | DecodedTemaFailure {
  const code = raw.trim().toUpperCase();
  if (code.length !== 3) {
    return { ok: false, error: "invalid-tema-code" };
  }
  const f = code[0] ?? "";
  const s = code[1] ?? "";
  const r = code[2] ?? "";
  if (!VALID_FRONT.has(f) || !VALID_SHELL.has(s) || !VALID_REAR.has(r)) {
    return { ok: false, error: "invalid-tema-code" };
  }

  const front = f as TemaFrontCode;
  const shell = s as TemaShellCode;
  const rear = r as TemaRearCode;
  const fixedRear = rear === "L" || rear === "M" || rear === "N";
  const removableBundle = !fixedRear && front !== "N";

  const warnings: DecodedTemaCode["warnings"] = [];
  if (front === "C" && fixedRear) {
    warnings.push("c-with-fixed-rear");
  }
  if (front === "N" && !fixedRear) {
    warnings.push("n-with-removable-rear");
  }
  if (shell === "K" && fixedRear) {
    warnings.push("kettle-fixed-rear");
  }
  if (shell === "F" && (rear === "S" || rear === "T" || rear === "U" || rear === "W")) {
    warnings.push("f-with-leakage");
  }

  return {
    ok: true,
    code,
    front,
    shell,
    rear,
    removableBundle,
    warnings,
  };
}
