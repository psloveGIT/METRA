import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "VDI 2230 / ISO 898-1 / ASME PCC-1",
  edition: "2015 / 2013 / 2022",
  publisher: "ASME",
  clause: "Nut-Factor Torque Approximation (T = K · F · d)",
  notes:
    "Empirical bolt tightening torque and preload calculator. Actual bolt tension varies ±25% to ±35% with thread friction, surface finish, and lubrication per ASME PCC-1.",
  verifiedByTest: true,
});

export const METRIC_TORQUE_STANDARD_REF = defineStandardRef({
  standard: "ISO 898-1 / VDI 2230",
  edition: "2013 / 2015",
  publisher: "ISO",
  clause: "Metric Bolt Proof Stress & Nut-Factor Torque (T = K·F·d)",
  clauseFa: "تنش آزمون پیچ متریک و تقریب گشتاور بستن (T = K·F·d)",
  notes:
    "Metric steel bolt mechanical property classes (incl. Class 8.8 > M16 step-up to 600 MPa) and empirical tightening torque approximation.",
  notesFa:
    "کلاس‌های مقاومتی پیچ‌های فولادی متریک (شامل افزایش تنش آزمون کلاس 8.8 برای قطر بالای M16 به 600 MPa) و تقریب گشتاور بستن.",
  verifiedByTest: true,
});

export const IMPERIAL_TORQUE_STANDARD_REF = defineStandardRef({
  standard: "ASME PCC-1 / ASTM A193",
  edition: "2022 / 2023",
  publisher: "ASME",
  clause: "Bolted Flange Joint Assembly & Alloy Stud Proof Stress",
  clauseFa: "مونتاژ اتصالات فلنجی و تنش آزمون استادبولت آلیاژی",
  notes:
    "Flange stud-bolt tightening torque guidance per ASME PCC-1 and ASTM A193 B7/B8M alloy stud stresses. Actual preload varies ±25–35% with friction.",
  notesFa:
    "راهنمای گشتاور بستن استادبولت‌های فلنجی مطابق ASME PCC-1 و تنش‌های استاندارد ASTM A193 B7/B8M. پیش‌بار واقعی تا ±25–35% به اصطکاک وابسته است.",
  verifiedByTest: true,
});

const NM_PER_LBF_FT = dec("0.45359237").times("9.80665").times("0.3048");
const KN_TO_LBF = dec("1000").div(dec("0.45359237").times("9.80665"));

export interface NutFactorPreset {
  readonly id: string;
  readonly k: string;
  readonly labelEn: string;
  readonly labelFa: string;
}

export const NUT_FACTOR_PRESETS: readonly NutFactorPreset[] = Object.freeze([
  {
    id: "dry",
    k: "0.20",
    labelEn: "Dry / Plain Steel (K = 0.20)",
    labelFa: "خشک / فولاد بدون پوشش (K = 0.20)",
  },
  {
    id: "lightly-oiled",
    k: "0.16",
    labelEn: "Lightly Oiled (K = 0.16)",
    labelFa: "کمی روغن‌کاری‌شده (K = 0.16)",
  },
  {
    id: "mos2",
    k: "0.12",
    labelEn: "MoS₂ / Anti-Seize (K = 0.12)",
    labelFa: "گریس مولیبدن / ضدگیرپاژ (K = 0.12)",
  },
  {
    id: "ptfe",
    k: "0.10",
    labelEn: "PTFE Coated (K = 0.10)",
    labelFa: "پوشش PTFE / تفلون (K = 0.10)",
  },
]);

export interface BoltTorqueInput {
  readonly diameterMm: DecimalInput;
  readonly stressAreaMm2: DecimalInput;
  readonly proofStressMpa: DecimalInput;
  readonly utilizationPct: DecimalInput;
  readonly nutFactorK: DecimalInput;
}

export interface BoltTorqueResult {
  readonly ok: true;
  readonly preloadN: Decimal;
  readonly preloadKn: Decimal;
  readonly preloadLbf: Decimal;
  readonly torqueNm: Decimal;
  readonly torqueLbfFt: Decimal;
  readonly tensileStressMpa: Decimal;
  readonly preloadKnFormatted: string;
  readonly preloadLbfFormatted: string;
  readonly torqueNmFormatted: string;
  readonly torqueLbfFtFormatted: string;
  readonly tensileStressFormatted: string;
}

export interface BoltTorqueFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "invalid-utilization";
}

export type BoltTorqueOutput = BoltTorqueResult | BoltTorqueFailure;

/**
 * Resolves the effective ISO 898-1 proof stress (MPa) accounting for the
 * Class 8.8 diameter step-up (d ≤ 16 mm: 580 MPa; d > 16 mm: 600 MPa).
 */
export function resolveMetricProofStress(
  spec: {
    readonly proofStressMpa: string;
    readonly proofStressOver16Mpa?: string;
  },
  nominalDiameterMm: DecimalInput,
): string {
  const d = tryDec(nominalDiameterMm);
  if (d?.gt("16") && spec.proofStressOver16Mpa !== undefined) {
    return spec.proofStressOver16Mpa;
  }
  return spec.proofStressMpa;
}

export function calculateBoltTorque(input: BoltTorqueInput): BoltTorqueOutput {
  const dMm = tryDec(input.diameterMm);
  const areaMm2 = tryDec(input.stressAreaMm2);
  const proofMpa = tryDec(input.proofStressMpa);
  const utilPct = tryDec(input.utilizationPct);
  const k = tryDec(input.nutFactorK);

  if (!dMm || !areaMm2 || !proofMpa || !utilPct || !k) {
    return { ok: false, error: "invalid-number" };
  }
  if (dMm.lte(0) || areaMm2.lte(0) || proofMpa.lte(0) || k.lte(0)) {
    return { ok: false, error: "must-be-positive" };
  }
  if (utilPct.lte(0) || utilPct.gt(100)) {
    return { ok: false, error: "invalid-utilization" };
  }

  // Since 1 MPa = 1 N/mm², proofMpa × areaMm2 gives Force directly in Newtons!
  const tensileStressMpa = proofMpa.times(utilPct).div("100");
  const preloadN = tensileStressMpa.times(areaMm2);
  const preloadKn = preloadN.div("1000");
  const preloadLbf = preloadKn.times(KN_TO_LBF);
  const torqueNm = k.times(preloadN).times(dMm.div("1000"));
  const torqueLbfFt = torqueNm.div(NM_PER_LBF_FT);

  return {
    ok: true,
    preloadN,
    preloadKn,
    preloadLbf,
    torqueNm,
    torqueLbfFt,
    tensileStressMpa,
    preloadKnFormatted: formatEngineering(preloadKn, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    preloadLbfFormatted: formatEngineering(preloadLbf, {
      decimalPlaces: 0,
      trimTrailingZeros: true,
    }),
    torqueNmFormatted: formatEngineering(torqueNm, { decimalPlaces: 1, trimTrailingZeros: false }),
    torqueLbfFtFormatted: formatEngineering(torqueLbfFt, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    tensileStressFormatted: formatEngineering(tensileStressMpa, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
  };
}
