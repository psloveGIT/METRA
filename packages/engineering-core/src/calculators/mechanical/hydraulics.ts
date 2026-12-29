import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "Crane TP-410 / IEC 60534-2-1",
  edition: "2018 / 2011",
  publisher: "CRANE",
  clause: "Darcy–Weisbach, Colebrook–White & Liquid Valve Cv/Kv",
  notes:
    "Incompressible liquid pressure drop using Darcy–Weisbach with exact Colebrook–White friction factor iteration (< 1e-12) and ISA-75.01 / IEC 60534-2-1 Cv/Kv sizing.",
  verifiedByTest: true,
});

export const DARCY_STANDARD_REF = defineStandardRef({
  standard: "Crane TP-410",
  edition: "2018",
  publisher: "CRANE",
  clause: "Darcy–Weisbach & Colebrook–White (Eq. 3-14)",
  clauseFa: "معادلات Darcy–Weisbach و Colebrook–White (رابطه 3-14)",
  notes:
    "Incompressible single-phase liquid pressure drop in pipes using Darcy–Weisbach with iterative Colebrook–White friction factor (< 1e-12).",
  notesFa:
    "محاسبه افت فشار جریان تک‌فاز مایعات تراکم‌ناپذیر در لوله‌ها با معادله Darcy–Weisbach و حل تکرارشونده Colebrook–White (دقت < 10⁻¹²).",
  verifiedByTest: true,
});

export const VALVE_CV_STANDARD_REF = defineStandardRef({
  standard: "IEC 60534-2-1",
  edition: "2011",
  publisher: "IEC",
  clause: "Industrial-Process Control Valves — Liquid Flow Sizing (Cv / Kv)",
  clauseFa: "سایزینگ جریان مایع شیرهای کنترل (Cv / Kv)",
  notes:
    "Non-choked, non-cavitating incompressible liquid sizing equations relating volumetric flow Q, differential pressure ΔP, specific gravity SG, and Cv/Kv.",
  notesFa:
    "روابط سایزینگ مایع غیرکاویتاسیونی برای شیرهای کنترل فرآیندی بین دبی Q، افت فشار ΔP، وزن مخصوص SG و ضرایب Cv/Kv.",
  verifiedByTest: true,
});

export const API_RP_14E_STANDARD_REF = defineStandardRef({
  standard: "API RP 14E",
  edition: "5th Ed. (R2013)",
  publisher: "API",
  clause: "Section 2.5 — Erosional Velocity",
  clauseFa: "بخش 2.5 — سرعت فرسایشی خطوط فرآیندی",
  notes:
    "Empirical erosional velocity limit v_e = C / √ρ (ft/s with lb/ft³, converted exactly to SI m/s with kg/m³). Default C = 100 for continuous solids-free service.",
  notesFa:
    "حد تجربی سرعت فرسایشی خطوط لوله v_e = C / √ρ (تبدیل دقیق NIST به واحدهای SI). مقدار پیش‌فرض C = 100 برای سرویس پیوسته بدون ذرات جامد.",
  verifiedByTest: true,
});

const STANDARD_GRAVITY = dec("9.80665");
const PI_DEC = dec("-1").acos();
/** Exact US gal (m³) per BIPM/NIST SP 811: 231 in³ × (0.0254 m/in)³. */
const US_GAL_M3 = dec("231").times(dec("0.0254").pow(3));
/** Exact lbf/in² (bar) per NIST SP 811: (0.45359237 × 9.80665) / 0.0254² / 10⁵. */
const PSI_IN_BAR = dec("0.45359237")
  .times(STANDARD_GRAVITY)
  .div(dec("0.0254").pow(2))
  .div("100000");

/** Exact derived Cv / Kv conversion ratio (≈ 1.156099228...). */
export const CV_PER_KV: Decimal = dec("1").div(US_GAL_M3.times("60")).times(PSI_IN_BAR.sqrt());

export interface PipeRoughnessPreset {
  readonly id: string;
  readonly roughnessMm: string;
  readonly labelEn: string;
  readonly labelFa: string;
}

export const PIPE_ROUGHNESS_PRESETS: readonly PipeRoughnessPreset[] = Object.freeze([
  {
    id: "commercial-steel",
    roughnessMm: "0.045",
    labelEn: "Commercial Carbon Steel",
    labelFa: "فولاد کربنی تجاری",
  },
  {
    id: "stainless-steel",
    roughnessMm: "0.015",
    labelEn: "Stainless Steel (Seamless)",
    labelFa: "فولاد زنگ‌نزن بدون درز",
  },
  {
    id: "pvc-hdpe",
    roughnessMm: "0.0015",
    labelEn: "PVC / HDPE / Drawn Tube",
    labelFa: "پلیمر PVC/HDPE یا تیوب کشیده‌شده",
  },
  {
    id: "galvanized-steel",
    roughnessMm: "0.15",
    labelEn: "Galvanized Steel",
    labelFa: "فولاد گالوانیزه",
  },
]);

export type FlowRegime = "laminar" | "transitional" | "turbulent";

export interface DarcyWeisbachInput {
  readonly flowM3PerH: DecimalInput;
  readonly idMm: DecimalInput;
  readonly lengthM: DecimalInput;
  readonly roughnessMm: DecimalInput;
  readonly densityKgM3: DecimalInput;
  readonly dynamicViscosityCp: DecimalInput;
  readonly minorLossK?: DecimalInput;
}

export interface DarcyWeisbachResult {
  readonly ok: true;
  readonly velocityMs: Decimal;
  readonly reynolds: Decimal;
  readonly regime: FlowRegime;
  readonly frictionFactor: Decimal;
  readonly headLossM: Decimal;
  readonly pressureDropPa: Decimal;
  readonly pressureDropBar: Decimal;
  readonly pressureDropKpa: Decimal;
  readonly pressureDropPsi: Decimal;
  readonly highVelocityWarning: boolean;
  readonly iterations: number;
  readonly velocityFormatted: string;
  readonly reynoldsFormatted: string;
  readonly frictionFactorFormatted: string;
  readonly headLossFormatted: string;
  readonly pressureDropBarFormatted: string;
  readonly pressureDropKpaFormatted: string;
  readonly pressureDropPsiFormatted: string;
}

export interface DarcyWeisbachFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "negative-roughness";
}

export type DarcyWeisbachOutput = DarcyWeisbachResult | DarcyWeisbachFailure;

/**
 * Solves Colebrook–White equation iteratively in EngineeringDecimal:
 * 1/√f = -2 log₁₀( (ε/D)/3.7 + 2.51/(Re·√f) )
 */
function solveColebrookWhite(
  reynolds: Decimal,
  relativeRoughness: Decimal,
): { f: Decimal; iterations: number } {
  // Swamee–Jain initial seed for fast guaranteed convergence
  const term1 = relativeRoughness.div("3.7");
  const term2 = dec("5.74").div(reynolds.pow("0.9"));
  const logInit = term1.plus(term2).log(10);
  let invSqrtF = dec("-2").times(logInit);
  if (invSqrtF.lte(0)) invSqrtF = dec("7");

  let iterations = 0;
  for (let i = 1; i <= 60; i++) {
    iterations = i;
    const rhs = dec("-2").times(
      relativeRoughness.div("3.7").plus(dec("2.51").times(invSqrtF).div(reynolds)).log(10),
    );
    if (rhs.minus(invSqrtF).abs().lt("1e-12")) {
      invSqrtF = rhs;
      break;
    }
    invSqrtF = rhs;
  }
  const f = dec("1").div(invSqrtF.pow(2));
  return { f, iterations };
}

export function calculateDarcyWeisbach(input: DarcyWeisbachInput): DarcyWeisbachOutput {
  const flowM3PerH = tryDec(input.flowM3PerH);
  const idMm = tryDec(input.idMm);
  const lengthM = tryDec(input.lengthM);
  const roughnessMm = tryDec(input.roughnessMm);
  const density = tryDec(input.densityKgM3);
  const viscosityCp = tryDec(input.dynamicViscosityCp);
  const kRaw = input.minorLossK;
  const minorLossK =
    kRaw === undefined || (typeof kRaw === "string" && kRaw.trim() === "")
      ? dec("0")
      : tryDec(kRaw);

  if (!flowM3PerH || !idMm || !lengthM || !roughnessMm || !density || !viscosityCp || !minorLossK) {
    return { ok: false, error: "invalid-number" };
  }
  if (
    flowM3PerH.lte(0) ||
    idMm.lte(0) ||
    lengthM.lt(0) ||
    density.lte(0) ||
    viscosityCp.lte(0) ||
    minorLossK.lt(0)
  ) {
    return { ok: false, error: "must-be-positive" };
  }
  if (roughnessMm.lt(0)) {
    return { ok: false, error: "negative-roughness" };
  }

  const dM = idMm.div("1000");
  const areaM2 = PI_DEC.div("4").times(dM.pow(2));
  const qM3s = flowM3PerH.div("3600");
  const velocityMs = qM3s.div(areaM2);
  const muPas = viscosityCp.div("1000");
  const reynolds = density.times(velocityMs).times(dM).div(muPas);

  let regime: FlowRegime;
  let frictionFactor: Decimal;
  let iterations = 1;

  if (reynolds.lt("2300")) {
    regime = "laminar";
    frictionFactor = dec("64").div(reynolds);
  } else {
    regime = reynolds.lte("4000") ? "transitional" : "turbulent";
    const relRoughness = roughnessMm.div(idMm);
    const solved = solveColebrookWhite(reynolds, relRoughness);
    frictionFactor = solved.f;
    iterations = solved.iterations;
  }

  const velocityHeadM = velocityMs.pow(2).div(dec("2").times(STANDARD_GRAVITY));
  const totalK = frictionFactor.times(lengthM.div(dM)).plus(minorLossK);
  const headLossM = totalK.times(velocityHeadM);
  const pressureDropPa = headLossM.times(density).times(STANDARD_GRAVITY);
  const pressureDropKpa = pressureDropPa.div("1000");
  const pressureDropBar = pressureDropPa.div("100000");
  const pressureDropPsi = pressureDropBar.div(PSI_IN_BAR);

  return {
    ok: true,
    velocityMs,
    reynolds,
    regime,
    frictionFactor,
    headLossM,
    pressureDropPa,
    pressureDropBar,
    pressureDropKpa,
    pressureDropPsi,
    highVelocityWarning: velocityMs.gt("3.0"),
    iterations,
    velocityFormatted: formatEngineering(velocityMs, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
    reynoldsFormatted: formatEngineering(reynolds, { sigFigs: 5, trimTrailingZeros: true }),
    frictionFactorFormatted: formatEngineering(frictionFactor, {
      decimalPlaces: 5,
      trimTrailingZeros: false,
    }),
    headLossFormatted: formatEngineering(headLossM, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
    pressureDropBarFormatted: formatEngineering(pressureDropBar, {
      decimalPlaces: 4,
      trimTrailingZeros: false,
    }),
    pressureDropKpaFormatted: formatEngineering(pressureDropKpa, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    pressureDropPsiFormatted: formatEngineering(pressureDropPsi, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
  };
}

export type ValveSolveMode = "cv-kv" | "flow" | "delta-p";

export interface ValveCvKvInput {
  readonly mode: ValveSolveMode;
  readonly flowM3PerH?: DecimalInput;
  readonly deltaPBar?: DecimalInput;
  readonly specificGravity: DecimalInput;
  readonly kv?: DecimalInput;
}

export interface ValveCvKvResult {
  readonly ok: true;
  readonly kv: Decimal;
  readonly cv: Decimal;
  readonly flowM3PerH: Decimal;
  readonly flowGpm: Decimal;
  readonly deltaPBar: Decimal;
  readonly deltaPPsi: Decimal;
  readonly kvFormatted: string;
  readonly cvFormatted: string;
  readonly flowM3PerHFormatted: string;
  readonly flowGpmFormatted: string;
  readonly deltaPBarFormatted: string;
  readonly deltaPPsiFormatted: string;
}

export interface ValveCvKvFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive";
}

export type ValveCvKvOutput = ValveCvKvResult | ValveCvKvFailure;

export function calculateValveCvKv(input: ValveCvKvInput): ValveCvKvOutput {
  const sg = tryDec(input.specificGravity);
  if (!sg) return { ok: false, error: "invalid-number" };
  if (sg.lte(0)) return { ok: false, error: "must-be-positive" };

  let kv: Decimal;
  let flowM3PerH: Decimal;
  let deltaPBar: Decimal;

  if (input.mode === "cv-kv") {
    const q = tryDec(input.flowM3PerH ?? "");
    const dp = tryDec(input.deltaPBar ?? "");
    if (!q || !dp) return { ok: false, error: "invalid-number" };
    if (q.lte(0) || dp.lte(0)) return { ok: false, error: "must-be-positive" };
    flowM3PerH = q;
    deltaPBar = dp;
    kv = q.times(sg.div(dp).sqrt());
  } else if (input.mode === "flow") {
    const k = tryDec(input.kv ?? "");
    const dp = tryDec(input.deltaPBar ?? "");
    if (!k || !dp) return { ok: false, error: "invalid-number" };
    if (k.lte(0) || dp.lte(0)) return { ok: false, error: "must-be-positive" };
    kv = k;
    deltaPBar = dp;
    flowM3PerH = k.times(dp.div(sg).sqrt());
  } else {
    const q = tryDec(input.flowM3PerH ?? "");
    const k = tryDec(input.kv ?? "");
    if (!q || !k) return { ok: false, error: "invalid-number" };
    if (q.lte(0) || k.lte(0)) return { ok: false, error: "must-be-positive" };
    flowM3PerH = q;
    kv = k;
    deltaPBar = sg.times(q.div(k).pow(2));
  }

  const cv = kv.times(CV_PER_KV);
  const flowGpm = flowM3PerH.div(US_GAL_M3.times("60"));
  const deltaPPsi = deltaPBar.div(PSI_IN_BAR);

  return {
    ok: true,
    kv,
    cv,
    flowM3PerH,
    flowGpm,
    deltaPBar,
    deltaPPsi,
    kvFormatted: formatEngineering(kv, { decimalPlaces: 3, trimTrailingZeros: false }),
    cvFormatted: formatEngineering(cv, { decimalPlaces: 3, trimTrailingZeros: false }),
    flowM3PerHFormatted: formatEngineering(flowM3PerH, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    flowGpmFormatted: formatEngineering(flowGpm, { decimalPlaces: 2, trimTrailingZeros: false }),
    deltaPBarFormatted: formatEngineering(deltaPBar, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
    deltaPPsiFormatted: formatEngineering(deltaPPsi, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
  };
}

export type ErosionalVelocityField = "densityKgM3" | "cFactorUs";

export interface ErosionalVelocityResult {
  readonly ok: true;
  readonly erosionalVelocityMs: Decimal;
  readonly erosionalVelocityFtS: Decimal;
  readonly cFactorUs: Decimal;
  readonly cFactorSi: Decimal;
  readonly erosionalVelocityFormatted: string;
  readonly erosionalVelocityFtSFormatted: string;
}

export interface ErosionalVelocityFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive";
  readonly field: ErosionalVelocityField;
}

export type ErosionalVelocityOutput = ErosionalVelocityResult | ErosionalVelocityFailure;

/** Exact NIST SP 811 conversion constants for API RP 14E: v_e (ft/s) = C / √ρ (lb/ft³). */
const FT_TO_M_EXACT = dec("0.3048");
const LB_FT3_TO_KG_M3_EXACT = dec("0.45359237").div(FT_TO_M_EXACT.pow(3));

export function calculateApiRp14eErosionalVelocity(
  densityKgM3: DecimalInput,
  cFactorUs: DecimalInput = "100",
): ErosionalVelocityOutput {
  const rho = tryDec(densityKgM3);
  if (!rho) return { ok: false, error: "invalid-number", field: "densityKgM3" };
  if (rho.lte(0)) return { ok: false, error: "must-be-positive", field: "densityKgM3" };

  const cUs = tryDec(cFactorUs);
  if (!cUs) return { ok: false, error: "invalid-number", field: "cFactorUs" };
  if (cUs.lte(0)) return { ok: false, error: "must-be-positive", field: "cFactorUs" };

  const cSi = cUs.times(FT_TO_M_EXACT).times(LB_FT3_TO_KG_M3_EXACT.sqrt());
  const erosionalVelocityMs = cSi.div(rho.sqrt());
  const erosionalVelocityFtS = erosionalVelocityMs.div(FT_TO_M_EXACT);

  return {
    ok: true,
    erosionalVelocityMs,
    erosionalVelocityFtS,
    cFactorUs: cUs,
    cFactorSi: cSi,
    erosionalVelocityFormatted: formatEngineering(erosionalVelocityMs, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    erosionalVelocityFtSFormatted: formatEngineering(erosionalVelocityFtS, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
  };
}
