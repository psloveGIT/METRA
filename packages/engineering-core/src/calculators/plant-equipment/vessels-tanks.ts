import type Decimal from "decimal.js";
import { EngineeringDecimal, normalizeZero, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const VESSEL_TANK_STANDARD_REF = defineStandardRef({
  standard: "ASME BPVC Sec. VIII Div. 1 / API 650",
  edition: "2023 / 13th Ed. (2020)",
  publisher: "ASME",
  clause: "UG-27(c)(1), UG-32(d)/(f) & API 650 Section 5.6.3 (1-Foot Method)",
  notes:
    "Deterministic pressure-vessel shell/head minimum thickness, MAWP, and atmospheric storage tank 1-Foot method calculations using 40-digit Decimal.js arithmetic.",
  verifiedByTest: true,
});

export const STANDARD_REF = VESSEL_TANK_STANDARD_REF;

const PI = new EngineeringDecimal("-1").acos();
const GRAVITY = new EngineeringDecimal("9.80665");
const M3_PER_BBL = new EngineeringDecimal("0.158987294928");

function parseDec(raw: string): Decimal | null {
  return tryDec(raw);
}

export type VesselComponentType = "cylindrical-shell" | "ellipsoidal-head" | "hemispherical-head";

export interface AsmeVesselInput {
  designPressureMpa: string;
  insideRadiusMm: string;
  allowableStressMpa: string;
  jointEfficiency: string;
  corrosionAllowanceMm?: string;
  componentType: VesselComponentType;
  nominalThicknessMm?: string;
}

export type VesselTankErrorCode =
  | "invalid-number"
  | "must-be-positive"
  | "must-be-non-negative"
  | "invalid-efficiency"
  | "pressure-exceeds-stress-limit"
  | "diameter-exceeds-1ft-limit"
  | "height-too-low";

export interface VesselTankFailure {
  ok: false;
  error: VesselTankErrorCode;
  field?: string;
}

export interface AsmeVesselResult {
  ok: true;
  codeClause: "UG-27(c)(1)" | "UG-32(d)" | "UG-32(f)";
  minCorrodedThicknessMm: string;
  requiredThicknessMm: string;
  nominalThicknessMm: string;
  mawpMpa: string;
  thickWallWarning: boolean;
  thinHeadBucklingWarning: boolean;
}

export function calculateAsmeVesselThickness(
  input: AsmeVesselInput,
): AsmeVesselResult | VesselTankFailure {
  const p = parseDec(input.designPressureMpa);
  if (!p) return { ok: false, error: "invalid-number", field: "designPressureMpa" };
  if (p.lte("0")) return { ok: false, error: "must-be-positive", field: "designPressureMpa" };

  const r = parseDec(input.insideRadiusMm);
  if (!r) return { ok: false, error: "invalid-number", field: "insideRadiusMm" };
  if (r.lte("0")) return { ok: false, error: "must-be-positive", field: "insideRadiusMm" };

  const s = parseDec(input.allowableStressMpa);
  if (!s) return { ok: false, error: "invalid-number", field: "allowableStressMpa" };
  if (s.lte("0")) return { ok: false, error: "must-be-positive", field: "allowableStressMpa" };

  const e = parseDec(input.jointEfficiency);
  if (!e) return { ok: false, error: "invalid-number", field: "jointEfficiency" };
  if (e.lte("0") || e.gt("1")) {
    return { ok: false, error: "invalid-efficiency", field: "jointEfficiency" };
  }

  const ca =
    input.corrosionAllowanceMm !== undefined && input.corrosionAllowanceMm.trim() !== ""
      ? parseDec(input.corrosionAllowanceMm)
      : new EngineeringDecimal("0");
  if (!ca) return { ok: false, error: "invalid-number", field: "corrosionAllowanceMm" };
  if (ca.lt("0")) {
    return { ok: false, error: "must-be-non-negative", field: "corrosionAllowanceMm" };
  }

  const se = s.times(e);
  const d = r.times("2");
  let tMin: Decimal;
  let codeClause: AsmeVesselResult["codeClause"];
  let thickWallWarning = false;
  let thinHeadBucklingWarning = false;

  if (input.componentType === "cylindrical-shell") {
    codeClause = "UG-27(c)(1)";
    const denom = se.minus(p.times("0.6"));
    if (denom.lte("0")) {
      return { ok: false, error: "pressure-exceeds-stress-limit", field: "designPressureMpa" };
    }
    tMin = p.times(r).div(denom);
    thickWallWarning = p.gt(se.times("0.385")) || tMin.gt(r.times("0.5"));
  } else if (input.componentType === "ellipsoidal-head") {
    codeClause = "UG-32(d)";
    const denom = se.times("2").minus(p.times("0.2"));
    if (denom.lte("0")) {
      return { ok: false, error: "pressure-exceeds-stress-limit", field: "designPressureMpa" };
    }
    tMin = p.times(d).div(denom);
    // ASME VIII Div. 1 UG-32(d) / Mandatory Appendix 1-4(f):
    // 2:1 ellipsoidal head crown radius L ≈ 0.90·D
    thickWallWarning = tMin.gt(d.times("0.08")) || p.gt(se.times("0.16"));
    thinHeadBucklingWarning = tMin.div(d.times("0.9")).lt("0.002");
  } else {
    codeClause = "UG-32(f)";
    const denom = se.times("2").minus(p.times("0.2"));
    if (denom.lte("0")) {
      return { ok: false, error: "pressure-exceeds-stress-limit", field: "designPressureMpa" };
    }
    tMin = p.times(r).div(denom);
    thickWallWarning = p.gt(se.times("0.665")) || tMin.gt(r.times("0.356"));
  }

  const tReq = tMin.plus(ca);
  let tNominal = tReq.ceil();
  if (input.nominalThicknessMm !== undefined && input.nominalThicknessMm.trim() !== "") {
    const parsedNom = parseDec(input.nominalThicknessMm);
    if (!parsedNom) return { ok: false, error: "invalid-number", field: "nominalThicknessMm" };
    if (parsedNom.lte("0")) {
      return { ok: false, error: "must-be-positive", field: "nominalThicknessMm" };
    }
    tNominal = parsedNom;
  }

  const tEff = EngineeringDecimal.max(new EngineeringDecimal("0"), tNominal.minus(ca));
  let mawp: Decimal;
  if (input.componentType === "cylindrical-shell") {
    mawp = se.times(tEff).div(r.plus(tEff.times("0.6")));
  } else if (input.componentType === "ellipsoidal-head") {
    mawp = se
      .times("2")
      .times(tEff)
      .div(d.plus(tEff.times("0.2")));
  } else {
    mawp = se
      .times("2")
      .times(tEff)
      .div(r.plus(tEff.times("0.2")));
  }

  return {
    ok: true,
    codeClause,
    minCorrodedThicknessMm: normalizeZero(tMin).toDecimalPlaces(2).toString(),
    requiredThicknessMm: normalizeZero(tReq).toDecimalPlaces(2).toString(),
    nominalThicknessMm: normalizeZero(tNominal).toDecimalPlaces(2).toString(),
    mawpMpa: normalizeZero(mawp).toDecimalPlaces(3).toString(),
    thickWallWarning,
    thinHeadBucklingWarning,
  };
}

export interface Api650TankInput {
  diameterM: string;
  liquidHeightM: string;
  specificGravity: string;
  sdMpa: string;
  stMpa: string;
  corrosionAllowanceMm?: string;
}

export interface Api650TankResult {
  ok: true;
  tdDesignMm: string;
  ttHydrotestMm: string;
  minPlateThicknessMm: string;
  requiredThicknessMm: string;
  governingCriterion: "design" | "hydrotest" | "minimum-plate";
  nominalVolumeM3: string;
  nominalVolumeBbl: string;
  baseDesignPressureKpa: string;
  baseHydroPressureKpa: string;
}

export function calculateApi650Tank(input: Api650TankInput): Api650TankResult | VesselTankFailure {
  const d = parseDec(input.diameterM);
  if (!d) return { ok: false, error: "invalid-number", field: "diameterM" };
  if (d.lte("0")) return { ok: false, error: "must-be-positive", field: "diameterM" };
  if (d.gt("61")) return { ok: false, error: "diameter-exceeds-1ft-limit", field: "diameterM" };

  const h = parseDec(input.liquidHeightM);
  if (!h) return { ok: false, error: "invalid-number", field: "liquidHeightM" };
  if (h.lte("0.3")) return { ok: false, error: "height-too-low", field: "liquidHeightM" };

  const sg = parseDec(input.specificGravity);
  if (!sg) return { ok: false, error: "invalid-number", field: "specificGravity" };
  if (sg.lte("0")) return { ok: false, error: "must-be-positive", field: "specificGravity" };

  const sd = parseDec(input.sdMpa);
  if (!sd) return { ok: false, error: "invalid-number", field: "sdMpa" };
  if (sd.lte("0")) return { ok: false, error: "must-be-positive", field: "sdMpa" };

  const st = parseDec(input.stMpa);
  if (!st) return { ok: false, error: "invalid-number", field: "stMpa" };
  if (st.lte("0")) return { ok: false, error: "must-be-positive", field: "stMpa" };

  const ca =
    input.corrosionAllowanceMm !== undefined && input.corrosionAllowanceMm.trim() !== ""
      ? parseDec(input.corrosionAllowanceMm)
      : new EngineeringDecimal("0");
  if (!ca) return { ok: false, error: "invalid-number", field: "corrosionAllowanceMm" };
  if (ca.lt("0")) {
    return { ok: false, error: "must-be-non-negative", field: "corrosionAllowanceMm" };
  }

  // API 650, 13th Ed. Section 5.6.3 (1-Foot Method, SI)
  const hEff = h.minus("0.3");
  const td = new EngineeringDecimal("4.9").times(d).times(hEff).times(sg).div(sd).plus(ca);
  const tt = new EngineeringDecimal("4.9").times(d).times(hEff).div(st);

  // API 650 Table 5.6.1.1 nominal minimum plate thickness
  let minPlate = new EngineeringDecimal("5");
  if (d.gt("60")) {
    minPlate = new EngineeringDecimal("10");
  } else if (d.gte("36")) {
    minPlate = new EngineeringDecimal("8");
  } else if (d.gte("15")) {
    minPlate = new EngineeringDecimal("6");
  }

  let required = td;
  let governing: Api650TankResult["governingCriterion"] = "design";
  if (tt.gt(required)) {
    required = tt;
    governing = "hydrotest";
  }
  if (minPlate.gt(required)) {
    required = minPlate;
    governing = "minimum-plate";
  }

  const volumeM3 = PI.div("4").times(d.pow(2)).times(h);
  const volumeBbl = volumeM3.div(M3_PER_BBL);
  const baseDesignKpa = sg.times(GRAVITY).times(h);
  const baseHydroKpa = GRAVITY.times(h);

  return {
    ok: true,
    tdDesignMm: normalizeZero(td).toDecimalPlaces(2).toString(),
    ttHydrotestMm: normalizeZero(tt).toDecimalPlaces(2).toString(),
    minPlateThicknessMm: minPlate.toString(),
    requiredThicknessMm: normalizeZero(required).toDecimalPlaces(2).toString(),
    governingCriterion: governing,
    nominalVolumeM3: normalizeZero(volumeM3).toDecimalPlaces(1).toString(),
    nominalVolumeBbl: normalizeZero(volumeBbl).toDecimalPlaces(0).toString(),
    baseDesignPressureKpa: normalizeZero(baseDesignKpa).toDecimalPlaces(2).toString(),
    baseHydroPressureKpa: normalizeZero(baseHydroKpa).toDecimalPlaces(2).toString(),
  };
}
