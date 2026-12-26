import type Decimal from "decimal.js";
import { EngineeringDecimal, normalizeZero, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const PUMP_STANDARD_REF = defineStandardRef({
  standard: "API 610 / HI 9.6.1",
  edition: "12th Ed. (2021) / 2017",
  publisher: "API",
  clause: "Table 1 (Pump Types), Centrifugal Affinity Laws, Power & NPSHa",
  notes:
    "Deterministic centrifugal pump hydraulic power, affinity laws (speed and impeller trim), and NPSHa/cavitation margin calculators using 40-digit Decimal.js arithmetic.",
  verifiedByTest: true,
});

export const STANDARD_REF = PUMP_STANDARD_REF;

const STANDARD_GRAVITY = new EngineeringDecimal("9.80665");

function parseDec(raw: string): Decimal | null {
  return tryDec(raw);
}

export interface PumpAffinityInput {
  q1: string;
  h1: string;
  p1: string;
  n1: string;
  n2: string;
  d1?: string;
  d2?: string;
}

export type PumpErrorCode =
  "invalid-number" | "must-be-positive" | "must-be-non-negative" | "invalid-efficiency";

export interface PumpFailure {
  ok: false;
  error: PumpErrorCode;
  field?: string;
}

export interface PumpAffinityResult {
  ok: true;
  speedRatio: string;
  impellerRatio: string;
  q2: string;
  h2: string;
  p2: string;
  impellerTrimWarning: boolean;
}

export function calculatePumpAffinity(input: PumpAffinityInput): PumpAffinityResult | PumpFailure {
  const q1 = parseDec(input.q1);
  if (!q1) return { ok: false, error: "invalid-number", field: "q1" };
  if (q1.lte("0")) return { ok: false, error: "must-be-positive", field: "q1" };

  const h1 = parseDec(input.h1);
  if (!h1) return { ok: false, error: "invalid-number", field: "h1" };
  if (h1.lte("0")) return { ok: false, error: "must-be-positive", field: "h1" };

  const p1 = parseDec(input.p1);
  if (!p1) return { ok: false, error: "invalid-number", field: "p1" };
  if (p1.lte("0")) return { ok: false, error: "must-be-positive", field: "p1" };

  const n1 = parseDec(input.n1);
  if (!n1) return { ok: false, error: "invalid-number", field: "n1" };
  if (n1.lte("0")) return { ok: false, error: "must-be-positive", field: "n1" };

  const n2 = parseDec(input.n2);
  if (!n2) return { ok: false, error: "invalid-number", field: "n2" };
  if (n2.lte("0")) return { ok: false, error: "must-be-positive", field: "n2" };

  let impellerRatio = new EngineeringDecimal("1");
  let hasTrim = false;
  if (
    input.d1 !== undefined &&
    input.d1.trim() !== "" &&
    input.d2 !== undefined &&
    input.d2.trim() !== ""
  ) {
    const d1 = parseDec(input.d1);
    if (!d1) return { ok: false, error: "invalid-number", field: "d1" };
    if (d1.lte("0")) return { ok: false, error: "must-be-positive", field: "d1" };
    const d2 = parseDec(input.d2);
    if (!d2) return { ok: false, error: "invalid-number", field: "d2" };
    if (d2.lte("0")) return { ok: false, error: "must-be-positive", field: "d2" };
    impellerRatio = d2.div(d1);
    hasTrim = !d1.eq(d2);
  } else if (input.d1 !== undefined && input.d1.trim() !== "") {
    const d1 = parseDec(input.d1);
    if (!d1) return { ok: false, error: "invalid-number", field: "d1" };
    if (d1.lte("0")) return { ok: false, error: "must-be-positive", field: "d1" };
  } else if (input.d2 !== undefined && input.d2.trim() !== "") {
    const d2 = parseDec(input.d2);
    if (!d2) return { ok: false, error: "invalid-number", field: "d2" };
    if (d2.lte("0")) return { ok: false, error: "must-be-positive", field: "d2" };
  }

  const sr = n2.div(n1);
  const ratio = sr.times(impellerRatio);
  const q2 = q1.times(ratio);
  const h2 = h1.times(ratio.pow(2));
  const p2 = p1.times(ratio.pow(3));
  const impellerTrimWarning = hasTrim && (impellerRatio.lt("0.85") || impellerRatio.gt("1.05"));

  return {
    ok: true,
    speedRatio: normalizeZero(sr).toDecimalPlaces(4).toString(),
    impellerRatio: normalizeZero(impellerRatio).toDecimalPlaces(4).toString(),
    q2: normalizeZero(q2).toDecimalPlaces(2).toString(),
    h2: normalizeZero(h2).toDecimalPlaces(2).toString(),
    p2: normalizeZero(p2).toDecimalPlaces(2).toString(),
    impellerTrimWarning,
  };
}

export interface PumpPowerInput {
  flowM3h: string;
  headM: string;
  densityKgM3: string;
  pumpEffPct: string;
  motorEffPct?: string;
}

export interface PumpPowerResult {
  ok: true;
  hydraulicPowerKw: string;
  shaftPowerKw: string;
  electricalPowerKw: string | null;
}

export function calculatePumpPower(input: PumpPowerInput): PumpPowerResult | PumpFailure {
  const q = parseDec(input.flowM3h);
  if (!q) return { ok: false, error: "invalid-number", field: "flowM3h" };
  if (q.lte("0")) return { ok: false, error: "must-be-positive", field: "flowM3h" };

  const h = parseDec(input.headM);
  if (!h) return { ok: false, error: "invalid-number", field: "headM" };
  if (h.lte("0")) return { ok: false, error: "must-be-positive", field: "headM" };

  const rho = parseDec(input.densityKgM3);
  if (!rho) return { ok: false, error: "invalid-number", field: "densityKgM3" };
  if (rho.lte("0")) return { ok: false, error: "must-be-positive", field: "densityKgM3" };

  const etaP = parseDec(input.pumpEffPct);
  if (!etaP) return { ok: false, error: "invalid-number", field: "pumpEffPct" };
  if (etaP.lte("0") || etaP.gt("100")) {
    return { ok: false, error: "invalid-efficiency", field: "pumpEffPct" };
  }

  let etaM: Decimal | null = null;
  if (input.motorEffPct !== undefined && input.motorEffPct.trim() !== "") {
    const parsedEtaM = parseDec(input.motorEffPct);
    if (!parsedEtaM) return { ok: false, error: "invalid-number", field: "motorEffPct" };
    if (parsedEtaM.lte("0") || parsedEtaM.gt("100")) {
      return { ok: false, error: "invalid-efficiency", field: "motorEffPct" };
    }
    etaM = parsedEtaM;
  }

  const pHyd = rho.times(STANDARD_GRAVITY).times(q).times(h).div("3600000");
  const pShaft = pHyd.div(etaP.div("100"));
  const pElec = etaM ? pShaft.div(etaM.div("100")) : null;

  return {
    ok: true,
    hydraulicPowerKw: normalizeZero(pHyd).toDecimalPlaces(2).toString(),
    shaftPowerKw: normalizeZero(pShaft).toDecimalPlaces(2).toString(),
    electricalPowerKw: pElec ? normalizeZero(pElec).toDecimalPlaces(2).toString() : null,
  };
}

export interface NpshaInput {
  surfacePressureBar: string;
  vaporPressureBar: string;
  staticHeadM: string;
  frictionLossM: string;
  densityKgM3: string;
  npshrM?: string;
  safetyMarginM?: string;
}

export interface NpshaResult {
  ok: true;
  surfaceHeadM: string;
  vaporHeadM: string;
  npshaM: string;
  marginM: string | null;
  status: "safe" | "low-margin" | "cavitation";
}

export function calculateNpsha(input: NpshaInput): NpshaResult | PumpFailure {
  const ps = parseDec(input.surfacePressureBar);
  if (!ps) return { ok: false, error: "invalid-number", field: "surfacePressureBar" };
  if (ps.lt("0")) return { ok: false, error: "must-be-non-negative", field: "surfacePressureBar" };

  const pv = parseDec(input.vaporPressureBar);
  if (!pv) return { ok: false, error: "invalid-number", field: "vaporPressureBar" };
  if (pv.lt("0")) return { ok: false, error: "must-be-non-negative", field: "vaporPressureBar" };

  // staticHeadM MAY be negative for suction lift conditions
  const hz = parseDec(input.staticHeadM);
  if (!hz) return { ok: false, error: "invalid-number", field: "staticHeadM" };

  const hf = parseDec(input.frictionLossM);
  if (!hf) return { ok: false, error: "invalid-number", field: "frictionLossM" };
  if (hf.lt("0")) return { ok: false, error: "must-be-non-negative", field: "frictionLossM" };

  const rho = parseDec(input.densityKgM3);
  if (!rho) return { ok: false, error: "invalid-number", field: "densityKgM3" };
  if (rho.lte("0")) return { ok: false, error: "must-be-positive", field: "densityKgM3" };

  const denom = rho.times(STANDARD_GRAVITY);
  const psHead = ps.times("100000").div(denom);
  const pvHead = pv.times("100000").div(denom);
  const npsha = psHead.minus(pvHead).plus(hz).minus(hf);

  let marginM: string | null = null;
  let status: NpshaResult["status"] = npsha.lte("0") ? "cavitation" : "safe";

  if (input.npshrM !== undefined && input.npshrM.trim() !== "") {
    const npshr = parseDec(input.npshrM);
    if (!npshr) return { ok: false, error: "invalid-number", field: "npshrM" };
    if (npshr.lt("0")) return { ok: false, error: "must-be-non-negative", field: "npshrM" };

    const safetyMargin =
      input.safetyMarginM !== undefined && input.safetyMarginM.trim() !== ""
        ? parseDec(input.safetyMarginM)
        : new EngineeringDecimal("0.6");
    if (!safetyMargin || safetyMargin.lt("0")) {
      return { ok: false, error: "must-be-non-negative", field: "safetyMarginM" };
    }

    const margin = npsha.minus(npshr);
    marginM = normalizeZero(margin).toDecimalPlaces(2).toString();
    if (npsha.lt(npshr)) {
      status = "cavitation";
    } else if (margin.lt(safetyMargin)) {
      status = "low-margin";
    } else {
      status = "safe";
    }
  }

  return {
    ok: true,
    surfaceHeadM: normalizeZero(psHead).toDecimalPlaces(2).toString(),
    vaporHeadM: normalizeZero(pvHead).toDecimalPlaces(2).toString(),
    npshaM: normalizeZero(npsha).toDecimalPlaces(2).toString(),
    marginM,
    status,
  };
}
