import type Decimal from "decimal.js";
import { EngineeringDecimal, normalizeZero, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { Api526OrificeEntry } from "./schema.js";

export const PSV_STANDARD_REF = defineStandardRef({
  standard: "API 520 Part I / API 526",
  edition: "10th Ed. (2020) / 7th Ed. (2017)",
  publisher: "API",
  clause: "Section 5.6 (Gas/Vapor Eq. 8 & 11) & Section 5.8 (Liquid Eq. 27)",
  notes:
    "Deterministic SI pressure-relief valve sizing equations with critical/subcritical flow regime check and API 526 standard effective orifice selection.",
  verifiedByTest: true,
});

export const STANDARD_REF = PSV_STANDARD_REF;

const IN2_TO_MM2 = new EngineeringDecimal("645.16");
const DEFAULT_ATM_KPA = new EngineeringDecimal("101.325");

function parseDec(raw: string): Decimal | null {
  return tryDec(raw);
}

export interface PsvOrificeSelection {
  letter: string;
  areaMm2: string;
  areaIn2: string;
  typicalInletOutlet: string;
  utilizationPct: string;
}

export function selectApi526Orifice(
  requiredAreaMm2: Decimal,
  orifices: readonly Api526OrificeEntry[],
): PsvOrificeSelection | null {
  const sorted = [...orifices].sort((a, b) =>
    new EngineeringDecimal(a.areaMm2).cmp(new EngineeringDecimal(b.areaMm2)),
  );
  for (const row of sorted) {
    const cap = new EngineeringDecimal(row.areaMm2);
    if (cap.gte(requiredAreaMm2)) {
      const util = requiredAreaMm2.div(cap).times("100");
      return {
        letter: row.letter,
        areaMm2: row.areaMm2,
        areaIn2: row.areaIn2,
        typicalInletOutlet: row.typicalInletOutlet,
        utilizationPct: normalizeZero(util).toDecimalPlaces(1).toString(),
      };
    }
  }
  return null;
}

export interface PsvLiquidInput {
  flowLpm: string;
  setPressureBarg: string;
  overpressurePct?: string;
  backPressureBarg?: string;
  specificGravity: string;
  kd?: string;
  kw?: string;
  kc?: string;
  kv?: string;
}

export type PsvErrorCode =
  | "invalid-number"
  | "must-be-positive"
  | "must-be-non-negative"
  | "invalid-pressure-drop"
  | "invalid-k-ratio"
  | "invalid-correction-factor";

export type PsvBackpressureAdvisory = "none" | "conventional-limit" | "bellows-derating";

export interface PsvLiquidResult {
  ok: true;
  relievingPressureKpaG: string;
  backPressureKpaG: string;
  deltaPKpa: string;
  backpressurePctOfSet: string;
  highBackpressureAdvisory: PsvBackpressureAdvisory;
  requiredAreaMm2: string;
  requiredAreaIn2: string;
  selectedOrifice: PsvOrificeSelection | null;
  exceedsMaxOrifice: boolean;
}

export interface PsvFailure {
  ok: false;
  error: PsvErrorCode;
  field?: string;
}

export function calculatePsvLiquid(
  input: PsvLiquidInput,
  orifices: readonly Api526OrificeEntry[] = [],
): PsvLiquidResult | PsvFailure {
  const q = parseDec(input.flowLpm);
  if (!q) return { ok: false, error: "invalid-number", field: "flowLpm" };
  if (q.lte("0")) return { ok: false, error: "must-be-positive", field: "flowLpm" };

  const pSet = parseDec(input.setPressureBarg);
  if (!pSet) return { ok: false, error: "invalid-number", field: "setPressureBarg" };
  if (pSet.lte("0")) return { ok: false, error: "must-be-positive", field: "setPressureBarg" };

  const opPct =
    input.overpressurePct !== undefined && input.overpressurePct.trim() !== ""
      ? parseDec(input.overpressurePct)
      : new EngineeringDecimal("10");
  if (!opPct) return { ok: false, error: "invalid-number", field: "overpressurePct" };
  if (opPct.lt("0")) return { ok: false, error: "must-be-non-negative", field: "overpressurePct" };

  const pBack =
    input.backPressureBarg !== undefined && input.backPressureBarg.trim() !== ""
      ? parseDec(input.backPressureBarg)
      : new EngineeringDecimal("0");
  if (!pBack) return { ok: false, error: "invalid-number", field: "backPressureBarg" };
  if (pBack.lt("0")) return { ok: false, error: "must-be-non-negative", field: "backPressureBarg" };

  const sg = parseDec(input.specificGravity);
  if (!sg) return { ok: false, error: "invalid-number", field: "specificGravity" };
  if (sg.lte("0")) return { ok: false, error: "must-be-positive", field: "specificGravity" };

  const kd =
    input.kd !== undefined && input.kd.trim() !== ""
      ? parseDec(input.kd)
      : new EngineeringDecimal("0.65");
  if (!kd || kd.lte("0") || kd.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kd" };
  }
  const kw =
    input.kw !== undefined && input.kw.trim() !== ""
      ? parseDec(input.kw)
      : new EngineeringDecimal("1");
  if (!kw || kw.lte("0") || kw.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kw" };
  }
  const kc =
    input.kc !== undefined && input.kc.trim() !== ""
      ? parseDec(input.kc)
      : new EngineeringDecimal("1");
  if (!kc || kc.lte("0") || kc.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kc" };
  }
  const kv =
    input.kv !== undefined && input.kv.trim() !== ""
      ? parseDec(input.kv)
      : new EngineeringDecimal("1");
  if (!kv || kv.lte("0") || kv.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kv" };
  }

  const p1Kpa = pSet.times("100").times(new EngineeringDecimal("1").plus(opPct.div("100")));
  const p2Kpa = pBack.times("100");
  const dpKpa = p1Kpa.minus(p2Kpa);
  if (dpKpa.lte("0")) {
    return { ok: false, error: "invalid-pressure-drop", field: "backPressureBarg" };
  }

  // API 520 Part I, 10th Ed. Eq. 27 (SI): A_mm2 = (11.78 * Q_Lpm) / (Kd * Kw * Kc * Kv) * sqrt(G / ΔP_kPa)
  const coeff = new EngineeringDecimal("11.78");
  const denom = kd.times(kw).times(kc).times(kv);
  const areaMm2 = coeff.times(q).div(denom).times(sg.div(dpKpa).sqrt());
  const areaIn2 = areaMm2.div(IN2_TO_MM2);

  const selectedOrifice = orifices.length > 0 ? selectApi526Orifice(areaMm2, orifices) : null;
  const bpPct = pBack.div(pSet).times("100");
  let highBackpressureAdvisory: PsvBackpressureAdvisory = "none";
  if (kw.eq("1")) {
    if (bpPct.gt("30")) {
      highBackpressureAdvisory = "bellows-derating";
    } else if (bpPct.gt("10")) {
      highBackpressureAdvisory = "conventional-limit";
    }
  }

  return {
    ok: true,
    relievingPressureKpaG: normalizeZero(p1Kpa).toDecimalPlaces(2).toString(),
    backPressureKpaG: normalizeZero(p2Kpa).toDecimalPlaces(2).toString(),
    deltaPKpa: normalizeZero(dpKpa).toDecimalPlaces(2).toString(),
    backpressurePctOfSet: normalizeZero(bpPct).toDecimalPlaces(1).toString(),
    highBackpressureAdvisory,
    requiredAreaMm2: normalizeZero(areaMm2).toDecimalPlaces(2).toString(),
    requiredAreaIn2: normalizeZero(areaIn2).toDecimalPlaces(4).toString(),
    selectedOrifice,
    exceedsMaxOrifice: orifices.length > 0 && selectedOrifice === null,
  };
}

export interface PsvGasInput {
  massFlowKgH: string;
  setPressureBarg: string;
  overpressurePct?: string;
  backPressureBarg?: string;
  temperatureC: string;
  molarMass: string;
  kRatio: string;
  compressibilityZ?: string;
  kd?: string;
  kb?: string;
  kc?: string;
  atmPressureKpa?: string;
}

export interface PsvGasResult {
  ok: true;
  flowRegime: "critical" | "subcritical";
  criticalPressureRatio: string;
  actualPressureRatio: string;
  relievingPressureKpaAbs: string;
  backPressureKpaAbs: string;
  backpressurePctOfSet: string;
  highBackpressureAdvisory: PsvBackpressureAdvisory;
  cCoefficientSi: string;
  cCoefficientUs: string;
  f2Factor: string | null;
  requiredAreaMm2: string;
  requiredAreaIn2: string;
  selectedOrifice: PsvOrificeSelection | null;
  exceedsMaxOrifice: boolean;
}

export function calculatePsvGas(
  input: PsvGasInput,
  orifices: readonly Api526OrificeEntry[] = [],
): PsvGasResult | PsvFailure {
  const w = parseDec(input.massFlowKgH);
  if (!w) return { ok: false, error: "invalid-number", field: "massFlowKgH" };
  if (w.lte("0")) return { ok: false, error: "must-be-positive", field: "massFlowKgH" };

  const pSet = parseDec(input.setPressureBarg);
  if (!pSet) return { ok: false, error: "invalid-number", field: "setPressureBarg" };
  if (pSet.lte("0")) return { ok: false, error: "must-be-positive", field: "setPressureBarg" };

  const opPct =
    input.overpressurePct !== undefined && input.overpressurePct.trim() !== ""
      ? parseDec(input.overpressurePct)
      : new EngineeringDecimal("10");
  if (!opPct) return { ok: false, error: "invalid-number", field: "overpressurePct" };
  if (opPct.lt("0")) return { ok: false, error: "must-be-non-negative", field: "overpressurePct" };

  const pBack =
    input.backPressureBarg !== undefined && input.backPressureBarg.trim() !== ""
      ? parseDec(input.backPressureBarg)
      : new EngineeringDecimal("0");
  if (!pBack) return { ok: false, error: "invalid-number", field: "backPressureBarg" };
  if (pBack.lt("0")) return { ok: false, error: "must-be-non-negative", field: "backPressureBarg" };

  const tC = parseDec(input.temperatureC);
  if (!tC) return { ok: false, error: "invalid-number", field: "temperatureC" };
  const tK = tC.plus("273.15");
  if (tK.lte("0")) return { ok: false, error: "must-be-positive", field: "temperatureC" };

  const molarMass = parseDec(input.molarMass);
  if (!molarMass) return { ok: false, error: "invalid-number", field: "molarMass" };
  if (molarMass.lte("0")) return { ok: false, error: "must-be-positive", field: "molarMass" };

  const k = parseDec(input.kRatio);
  if (!k) return { ok: false, error: "invalid-number", field: "kRatio" };
  if (k.lte("1") || k.gt("2")) {
    return { ok: false, error: "invalid-k-ratio", field: "kRatio" };
  }

  const z =
    input.compressibilityZ !== undefined && input.compressibilityZ.trim() !== ""
      ? parseDec(input.compressibilityZ)
      : new EngineeringDecimal("1");
  if (!z || z.lte("0")) {
    return { ok: false, error: "must-be-positive", field: "compressibilityZ" };
  }

  const kd =
    input.kd !== undefined && input.kd.trim() !== ""
      ? parseDec(input.kd)
      : new EngineeringDecimal("0.975");
  if (!kd || kd.lte("0") || kd.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kd" };
  }
  const kb =
    input.kb !== undefined && input.kb.trim() !== ""
      ? parseDec(input.kb)
      : new EngineeringDecimal("1");
  if (!kb || kb.lte("0") || kb.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kb" };
  }
  const kc =
    input.kc !== undefined && input.kc.trim() !== ""
      ? parseDec(input.kc)
      : new EngineeringDecimal("1");
  if (!kc || kc.lte("0") || kc.gt("1")) {
    return { ok: false, error: "invalid-correction-factor", field: "kc" };
  }

  const atmKpa =
    input.atmPressureKpa !== undefined && input.atmPressureKpa.trim() !== ""
      ? parseDec(input.atmPressureKpa)
      : DEFAULT_ATM_KPA;
  if (!atmKpa || atmKpa.lte("0")) {
    return { ok: false, error: "must-be-positive", field: "atmPressureKpa" };
  }

  const p1KpaAbs = pSet
    .times("100")
    .times(new EngineeringDecimal("1").plus(opPct.div("100")))
    .plus(atmKpa);
  const p2KpaAbs = pBack.times("100").plus(atmKpa);
  if (p2KpaAbs.gte(p1KpaAbs)) {
    return { ok: false, error: "invalid-pressure-drop", field: "backPressureBarg" };
  }

  const one = new EngineeringDecimal("1");
  const two = new EngineeringDecimal("2");
  const rCrit = two.div(k.plus(one)).pow(k.div(k.minus(one)));
  const rActual = p2KpaAbs.div(p1KpaAbs);

  // API 520 Part I gas constant C
  const cCore = k.times(two.div(k.plus(one)).pow(k.plus(one).div(k.minus(one)))).sqrt();
  const cSi = new EngineeringDecimal("0.03948").times(cCore);
  const cUs = new EngineeringDecimal("520").times(cCore);

  let areaMm2: Decimal;
  let flowRegime: "critical" | "subcritical" = "critical";
  let f2Factor: string | null = null;

  if (rActual.lte(rCrit)) {
    // Critical flow: API 520 Part I, 10th Ed. Eq. 8 (SI)
    areaMm2 = w
      .div(cSi.times(kd).times(p1KpaAbs).times(kb).times(kc))
      .times(tK.times(z).div(molarMass).sqrt());
  } else {
    // Subcritical flow: API 520 Part I, 10th Ed. Eq. 11 (SI)
    flowRegime = "subcritical";
    const term1 = k.div(k.minus(one));
    const term2 = rActual.pow(two.div(k));
    const term3 = one.minus(rActual.pow(k.minus(one).div(k))).div(one.minus(rActual));
    const f2 = term1.times(term2).times(term3).sqrt();
    f2Factor = normalizeZero(f2).toDecimalPlaces(4).toString();

    const radical = z
      .times(tK)
      .div(molarMass.times(p1KpaAbs).times(p1KpaAbs.minus(p2KpaAbs)))
      .sqrt();
    areaMm2 = new EngineeringDecimal("17.9").times(w).div(f2.times(kd).times(kc)).times(radical);
  }

  const areaIn2 = areaMm2.div(IN2_TO_MM2);
  const selectedOrifice = orifices.length > 0 ? selectApi526Orifice(areaMm2, orifices) : null;
  const bpPct = pBack.div(pSet).times("100");
  // In subcritical flow (API 520 Part I Eq. 11), F_2 replaces K_b (do not double-count).
  let highBackpressureAdvisory: PsvBackpressureAdvisory = "none";
  if (flowRegime === "critical" && kb.eq("1")) {
    if (bpPct.gt("30")) {
      highBackpressureAdvisory = "bellows-derating";
    } else if (bpPct.gt("10")) {
      highBackpressureAdvisory = "conventional-limit";
    }
  }

  return {
    ok: true,
    flowRegime,
    criticalPressureRatio: normalizeZero(rCrit).toDecimalPlaces(4).toString(),
    actualPressureRatio: normalizeZero(rActual).toDecimalPlaces(4).toString(),
    relievingPressureKpaAbs: normalizeZero(p1KpaAbs).toDecimalPlaces(2).toString(),
    backPressureKpaAbs: normalizeZero(p2KpaAbs).toDecimalPlaces(2).toString(),
    backpressurePctOfSet: normalizeZero(bpPct).toDecimalPlaces(1).toString(),
    highBackpressureAdvisory,
    cCoefficientSi: normalizeZero(cSi).toDecimalPlaces(5).toString(),
    cCoefficientUs: normalizeZero(cUs).toDecimalPlaces(2).toString(),
    f2Factor,
    requiredAreaMm2: normalizeZero(areaMm2).toDecimalPlaces(2).toString(),
    requiredAreaIn2: normalizeZero(areaIn2).toDecimalPlaces(4).toString(),
    selectedOrifice,
    exceedsMaxOrifice: orifices.length > 0 && selectedOrifice === null,
  };
}
