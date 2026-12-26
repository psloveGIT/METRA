import type Decimal from "decimal.js";
import { EngineeringDecimal, normalizeZero, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const VIB_BEARING_RIGGING_REF = defineStandardRef({
  standard: "ISO 20816-3 / ISO 15 / ASME B30.9",
  edition: "2022 / 2017 / 2021",
  publisher: "ISO",
  clause: "Tables 3–4 (Vibration Zones), Bearing Bore Codes & Sling Angle Factors",
  notes:
    "Deterministic vibration severity evaluator, ISO 15 rolling-bearing code decoder, and ASME B30.9 sling-rigging load calculator using 40-digit Decimal.js arithmetic.",
  verifiedByTest: true,
});

export const STANDARD_REF = VIB_BEARING_RIGGING_REF;

const PI = new EngineeringDecimal("-1").acos();
const GRAVITY = new EngineeringDecimal("9.80665");

function parseDec(raw: string): Decimal | null {
  return tryDec(raw);
}

export type Iso20816Group = "group1" | "group2";
export type Iso20816Foundation = "rigid" | "flexible";
export type Iso20816Zone = "A" | "B" | "C" | "D";

const VIBRATION_LIMITS: Record<
  `${Iso20816Group}-${Iso20816Foundation}`,
  { ab: string; bc: string; cd: string }
> = {
  "group1-rigid": { ab: "2.3", bc: "4.5", cd: "7.1" },
  "group1-flexible": { ab: "3.5", bc: "7.1", cd: "11.0" },
  "group2-rigid": { ab: "1.4", bc: "2.8", cd: "4.5" },
  "group2-flexible": { ab: "2.3", bc: "4.5", cd: "7.1" },
};

export interface Iso20816Result {
  ok: true;
  zone: Iso20816Zone;
  velocityRmsMmS: string;
  abLimitMmS: string;
  bcLimitMmS: string;
  cdLimitMmS: string;
}

export interface PlantSimpleFailure {
  ok: false;
  error:
    | "invalid-number"
    | "must-be-positive"
    | "must-be-non-negative"
    | "invalid-angle"
    | "invalid-bearing-code";
  field?: string;
}

export function evaluateIso20816Vibration(input: {
  velocityRmsMmS: string;
  group: Iso20816Group;
  foundation: Iso20816Foundation;
}): Iso20816Result | PlantSimpleFailure {
  const v = parseDec(input.velocityRmsMmS);
  if (!v) return { ok: false, error: "invalid-number", field: "velocityRmsMmS" };
  if (v.lt("0")) return { ok: false, error: "must-be-non-negative", field: "velocityRmsMmS" };

  const limits = VIBRATION_LIMITS[`${input.group}-${input.foundation}`];
  let zone: Iso20816Zone;
  if (v.lte(limits.ab)) {
    zone = "A";
  } else if (v.lte(limits.bc)) {
    zone = "B";
  } else if (v.lte(limits.cd)) {
    zone = "C";
  } else {
    zone = "D";
  }

  return {
    ok: true,
    zone,
    velocityRmsMmS: normalizeZero(v).toDecimalPlaces(2).toString(),
    abLimitMmS: limits.ab,
    bcLimitMmS: limits.bc,
    cdLimitMmS: limits.cd,
  };
}

export interface DecodedBearingResult {
  ok: true;
  rawCode: string;
  prefix: string;
  seriesCode: string;
  boreCode: string;
  boreDiameterMm: string;
  bearingFamilyKey:
    | "deep-groove-ball"
    | "angular-contact-ball"
    | "self-aligning-ball"
    | "spherical-roller"
    | "cylindrical-roller"
    | "tapered-roller"
    | "thrust-ball"
    | "needle-roller"
    | "unknown";
  suffixTokens: string[];
  hasUnknownSuffix: boolean;
}

const KNOWN_SUFFIXES: readonly string[] = [
  "2RSH",
  "2RS1",
  "2RSR",
  "2RSL",
  "2RZ",
  "2RS",
  "2Z",
  "ZZ",
  "RS1",
  "RSH",
  "RSR",
  "RS",
  "Z",
  "W33",
  "ECP",
  "ECM",
  "ECJ",
  "EC",
  "EM",
  "TN9",
  "K30",
  "C2",
  "C3",
  "C4",
  "C5",
  "P4",
  "P5",
  "P6",
  "NR",
  "MA",
  "MB",
  "CA",
  "CB",
  "CC",
  "GA",
  "GB",
  "DB",
  "DF",
  "DT",
  "E",
  "K",
  "M",
  "J",
  "B",
  "N",
  "X",
];

function tokenizeBearingSuffix(rawSuffix: string): {
  tokens: string[];
  hasUnknownSuffix: boolean;
} {
  const cleaned = rawSuffix
    .replace(/^[-/]+/, "")
    .trim()
    .toUpperCase();
  if (!cleaned) return { tokens: [], hasUnknownSuffix: false };
  const parts = cleaned.split(/[-\s/]+/).filter(Boolean);
  const tokens: string[] = [];
  let hasUnknownSuffix = false;
  for (const part of parts) {
    let rem = part;
    while (rem.length > 0) {
      let matched = false;
      for (const suf of KNOWN_SUFFIXES) {
        if (suf === "EC" && rem.startsWith("ECB")) continue;
        if (rem.startsWith(suf)) {
          tokens.push(suf);
          rem = rem.slice(suf.length);
          matched = true;
          break;
        }
      }
      if (!matched) {
        tokens.push(rem);
        hasUnknownSuffix = true;
        break;
      }
    }
  }
  return { tokens, hasUnknownSuffix };
}

function resolveBoreMm(boreCode: string): string | null {
  if (boreCode.startsWith("/")) {
    const val = boreCode.slice(1);
    return /^\d+(?:\.\d+)?$/.test(val) ? val : null;
  }
  if (/^\d$/.test(boreCode)) {
    return String(Number(boreCode));
  }
  if (!/^\d{2}$/.test(boreCode)) return null;
  if (boreCode === "00") return "10";
  if (boreCode === "01") return "12";
  if (boreCode === "02") return "15";
  if (boreCode === "03") return "17";
  const num = Number(boreCode);
  if (num >= 4 && num <= 96) {
    return String(num * 5);
  }
  return null;
}

function resolveBearingFamily(
  prefix: string,
  seriesCode: string,
): DecodedBearingResult["bearingFamilyKey"] {
  if (["NU", "NJ", "NUP", "NF", "N"].includes(prefix)) {
    return "cylindrical-roller";
  }
  if (/^6[0234]/.test(seriesCode)) return "deep-groove-ball";
  if (/^7[23]/.test(seriesCode)) return "angular-contact-ball";
  if (/^1[23]/.test(seriesCode)) return "self-aligning-ball";
  if (/^2[23]/.test(seriesCode)) return "spherical-roller";
  if (/^3[023]/.test(seriesCode)) return "tapered-roller";
  if (/^51/.test(seriesCode)) return "thrust-ball";
  if (seriesCode.startsWith("NA") || seriesCode.startsWith("NK")) return "needle-roller";
  return "unknown";
}

export function decodeBearingCode(raw: string): DecodedBearingResult | PlantSimpleFailure {
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, " ");
  if (!normalized || normalized.length < 3) {
    return { ok: false, error: "invalid-bearing-code" };
  }

  // Extract cylindrical roller prefix (NU, NJ, NUP, NF, N) with optional whitespace before digits
  const match = normalized.match(/^(NUP|NU|NJ|NF|N)?\s*(\d{2,5})(\/\d+(?:\.\d+)?)?(.*)$/);
  if (!match) {
    return { ok: false, error: "invalid-bearing-code" };
  }

  const prefix = match[1] ?? "";
  const digits = match[2] ?? "";
  const slashBore = match[3] ?? "";
  const trailing = match[4] ?? "";

  if (prefix) {
    // Reject non-bearing UNS Nickel alloy codes such as N06625, N04400, N10276
    const validCylindrical = slashBore
      ? /^(?:10|22|23|2|3|4)$/.test(digits)
      : /^(?:10|22|23|2|3|4)\d{2}$/.test(digits);
    if (!validCylindrical) {
      return { ok: false, error: "invalid-bearing-code" };
    }
  } else if (digits.length === 2 && !slashBore) {
    // 2-digit series codes (e.g. 62, 63) are only valid with an explicit slash bore (e.g. 62/28)
    return { ok: false, error: "invalid-bearing-code" };
  }

  let seriesCode: string;
  let boreCode: string;

  if (slashBore) {
    seriesCode = `${prefix}${digits}`;
    boreCode = slashBore;
  } else if (digits.length === 3) {
    if (prefix) {
      // Cylindrical roller e.g. NU205 -> series NU2, bore 05
      seriesCode = `${prefix}${digits[0]}`;
      boreCode = digits.slice(1);
    } else {
      // Miniature 3-digit e.g. 608-2RS -> series 60, bore 8 mm
      seriesCode = digits.slice(0, 2);
      boreCode = digits[2] ?? "";
    }
  } else if (digits.length === 4) {
    seriesCode = `${prefix}${digits.slice(0, 2)}`;
    boreCode = digits.slice(2);
  } else {
    seriesCode = `${prefix}${digits.slice(0, 3)}`;
    boreCode = digits.slice(3);
  }

  const boreDiameterMm = resolveBoreMm(boreCode);
  if (!boreDiameterMm) {
    return { ok: false, error: "invalid-bearing-code" };
  }

  const suffixInfo = tokenizeBearingSuffix(trailing);
  return {
    ok: true,
    rawCode: normalized,
    prefix,
    seriesCode,
    boreCode,
    boreDiameterMm,
    bearingFamilyKey: resolveBearingFamily(prefix, seriesCode),
    suffixTokens: suffixInfo.tokens,
    hasUnknownSuffix: suffixInfo.hasUnknownSuffix,
  };
}

export type SlingConfiguration = "1-vertical" | "2-leg" | "3-4-rigid" | "2-choker";

export interface SlingRiggingInput {
  loadMassKg: string;
  configuration: SlingConfiguration;
  angleDeg: string;
}

export interface SlingRiggingResult {
  ok: true;
  totalLoadKn: string;
  effectiveLegs: number;
  appliedAngleDeg: string;
  angleMultiplier: string;
  chokerFactorApplied: boolean;
  tensionPerLegKgf: string;
  tensionPerLegKn: string;
  minRequiredWllKgf: string;
  horizontalForceKn: string;
  status: "safe" | "caution" | "prohibited";
}

export function calculateSlingRigging(
  input: SlingRiggingInput,
): SlingRiggingResult | PlantSimpleFailure {
  const mass = parseDec(input.loadMassKg);
  if (!mass) return { ok: false, error: "invalid-number", field: "loadMassKg" };
  if (mass.lte("0")) return { ok: false, error: "must-be-positive", field: "loadMassKg" };

  const isVertical = input.configuration === "1-vertical";
  let angle = parseDec(input.angleDeg);
  if (isVertical) {
    angle = new EngineeringDecimal("90");
  } else {
    if (!angle) return { ok: false, error: "invalid-number", field: "angleDeg" };
    if (angle.lte("0") || angle.gt("90")) {
      return { ok: false, error: "invalid-angle", field: "angleDeg" };
    }
  }

  // ASME B30.9 rigid-load rule: 3- or 4-leg slings carry load on only 2 effective legs
  const effectiveLegs = isVertical ? 1 : 2;
  const chokerFactorApplied = input.configuration === "2-choker";

  const rad = angle.times(PI).div("180");
  const sinVal = angle.eq("90") ? new EngineeringDecimal("1") : rad.sin();
  const cosVal = angle.eq("90") ? new EngineeringDecimal("0") : rad.cos();
  const multiplier = new EngineeringDecimal("1").div(sinVal);

  const totalKn = mass.times(GRAVITY).div("1000");
  const basePerLegKgf = mass.div(String(effectiveLegs));
  const tensionKgf = basePerLegKgf.times(multiplier);
  const tensionKn = tensionKgf.times(GRAVITY).div("1000");
  // ASME B30.9 choker hitch ~80% efficiency for typical angles
  const minWllKgf = chokerFactorApplied ? tensionKgf.div("0.8") : tensionKgf;
  const horizKn = angle.eq("90") ? new EngineeringDecimal("0") : tensionKn.times(cosVal);

  let status: SlingRiggingResult["status"] = "safe";
  if (!isVertical) {
    if (angle.lt("30")) {
      status = "prohibited";
    } else if (angle.lt("45")) {
      status = "caution";
    }
  }

  return {
    ok: true,
    totalLoadKn: normalizeZero(totalKn).toDecimalPlaces(2).toString(),
    effectiveLegs,
    appliedAngleDeg: normalizeZero(angle).toDecimalPlaces(1).toString(),
    angleMultiplier: normalizeZero(multiplier).toDecimalPlaces(3).toString(),
    chokerFactorApplied,
    tensionPerLegKgf: normalizeZero(tensionKgf).toDecimalPlaces(1).toString(),
    tensionPerLegKn: normalizeZero(tensionKn).toDecimalPlaces(2).toString(),
    minRequiredWllKgf: normalizeZero(minWllKgf).toDecimalPlaces(1).toString(),
    horizontalForceKn: normalizeZero(horizKn).toDecimalPlaces(2).toString(),
    status,
  };
}
