import type Decimal from "decimal.js";
import { type DecimalInput, dec, formatEngineering, tryDec } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { GalvanicEntry } from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 2808",
  edition: "2019",
  publisher: "ISO",
  clause: "Determination of Film Thickness (DFT / WFT & Spreading Rate)",
  clauseFa: "تعیین ضخامت فیلم خشک و تر (DFT / WFT) و نرخ پوشش‌دهی",
  notes:
    "Deterministic 40-digit EngineeringDecimal calculators for dry/wet film thickness conversion, theoretical/practical spreading rate, and paint/thinner volume.",
  notesFa:
    "محاسبات دقیق ۴۰ رقمی تبدیل ضخامت فیلم خشک و تر (DFT/WFT)، نرخ پوشش‌دهی تئوری و عملی و برآورد حجم رنگ و تینر.",
  verifiedByTest: true,
});

export const ASTM_D4414_REF = defineStandardRef({
  standard: "ASTM D4414",
  edition: "2021",
  publisher: "ASTM",
  clause: "Measurement of Wet Film Thickness by Notch Gages",
  clauseFa: "اندازه‌گیری ضخامت فیلم تر (WFT) با شانه‌های ضخامت‌سنج",
  notes:
    "Field measurement procedure for wet film thickness (WFT) using stepped notch gages during spray or brush application.",
  notesFa: "روش اندازه‌گیری میدانی ضخامت فیلم تر (WFT) حین رنگ‌آمیزی با شانه ضخامت‌سنج پله‌ای.",
  verifiedByTest: true,
});

export const DEW_POINT_STANDARD_REF = defineStandardRef({
  standard: "ISO 8502-4",
  edition: "2017",
  publisher: "ISO",
  clause: "Guidance on Estimation of Probability of Condensation Prior to Paint Application",
  clauseFa: "برآورد احتمال میعان روی سطح فولاد پیش از رنگ‌آمیزی",
  notes:
    "Magnus-Tetens formula with a = 17.625, b = 243.04 °C; steel temperature must be at least 3 °C above dew point and RH <= 85%.",
  notesFa:
    "فرمول مگنوس (a = 17.625 و b = 243.04 °C)؛ دمای فولاد باید حداقل 3 °C بالاتر از نقطه شبنم و رطوبت نسبی حداکثر 85% باشد.",
  verifiedByTest: true,
});

export const GALVANIC_CALC_REF = defineStandardRef({
  standard: "ASTM G82",
  edition: "1998 (R2021)",
  publisher: "ASTM",
  clause: "Development and Use of a Galvanic Series for Predicting Galvanic Corrosion",
  clauseFa: "پیش‌بینی خوردگی گالوانیک با سری پتانسیل الکتروشیمیایی",
  notes:
    "Compatibility guidance based on midpoint SCE potential differences in flowing seawater (<= 0.15 V safe, <= 0.25 V mild/indoor caution, > 0.25 V isolate).",
  notesFa:
    "راهنمای سازگاری جفت‌فلز بر اساس اختلاف پتانسیل میانی در آب دریا (≤ 0.15 V سازگار، ≤ 0.25 V احتیاط، > 0.25 V نیاز به عایق‌کاری).",
  verifiedByTest: true,
});

const MAGNUS_A = dec("17.625");
const MAGNUS_B = dec("243.04");
const HUNDRED = dec("100");
const TEN = dec("10");

export type FilmThicknessMode = "dft-to-wft" | "wft-to-dft";
export type FilmThicknessField = "thickness" | "volumeSolids" | "thinner" | "area" | "loss";

export interface FilmThicknessInput {
  readonly mode: FilmThicknessMode;
  readonly thicknessUm: DecimalInput;
  readonly volumeSolidsPct: DecimalInput;
  readonly thinnerPct?: DecimalInput;
  readonly areaM2?: DecimalInput;
  readonly lossPct?: DecimalInput;
}

export interface FilmThicknessResult {
  readonly ok: true;
  readonly dftUm: Decimal;
  readonly wftUm: Decimal;
  readonly tsrM2PerL: Decimal;
  readonly psrM2PerL: Decimal;
  readonly paintVolumeL: Decimal | null;
  readonly thinnerVolumeL: Decimal | null;
  readonly mixedVolumeL: Decimal | null;
  readonly dftFormatted: string;
  readonly wftFormatted: string;
  readonly tsrFormatted: string;
  readonly psrFormatted: string;
  readonly paintVolumeFormatted: string | null;
  readonly thinnerVolumeFormatted: string | null;
  readonly mixedVolumeFormatted: string | null;
}

export interface FilmThicknessFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "out-of-range";
  readonly field: FilmThicknessField;
  readonly validRangeLabel?: string;
}

function isBlank(v: DecimalInput | undefined): boolean {
  return v === undefined || (typeof v === "string" && v.trim() === "");
}

export function calculateFilmThickness(
  input: FilmThicknessInput,
): FilmThicknessResult | FilmThicknessFailure {
  const thickness = tryDec(input.thicknessUm);
  if (!thickness) return { ok: false, error: "invalid-number", field: "thickness" };
  if (thickness.lte(0)) return { ok: false, error: "must-be-positive", field: "thickness" };

  const vs = tryDec(input.volumeSolidsPct);
  if (!vs) return { ok: false, error: "invalid-number", field: "volumeSolids" };
  if (vs.lte(0) || vs.gt(HUNDRED)) {
    return {
      ok: false,
      error: "out-of-range",
      field: "volumeSolids",
      validRangeLabel: "(0, 100]%",
    };
  }

  const thinner = isBlank(input.thinnerPct) ? dec("0") : tryDec(input.thinnerPct ?? "0");
  if (!thinner) return { ok: false, error: "invalid-number", field: "thinner" };
  if (thinner.lt(0)) {
    return {
      ok: false,
      error: "out-of-range",
      field: "thinner",
      validRangeLabel: "≥ 0%",
    };
  }

  const loss = isBlank(input.lossPct) ? dec("30") : tryDec(input.lossPct ?? "30");
  if (!loss) return { ok: false, error: "invalid-number", field: "loss" };
  if (loss.lt(0) || loss.gte(HUNDRED)) {
    return {
      ok: false,
      error: "out-of-range",
      field: "loss",
      validRangeLabel: "[0, 100)%",
    };
  }

  let area: Decimal | null = null;
  if (!isBlank(input.areaM2)) {
    const parsedArea = tryDec(input.areaM2 ?? "");
    if (!parsedArea) return { ok: false, error: "invalid-number", field: "area" };
    if (parsedArea.lte(0)) return { ok: false, error: "must-be-positive", field: "area" };
    area = parsedArea;
  }

  const dilutionFactor = HUNDRED.plus(thinner);
  const dftUm = input.mode === "dft-to-wft" ? thickness : thickness.times(vs).div(dilutionFactor);
  const wftUm = input.mode === "dft-to-wft" ? thickness.times(dilutionFactor).div(vs) : thickness;

  const tsrM2PerL = vs.times(TEN).div(dftUm);
  const psrM2PerL = tsrM2PerL.times(dec("1").minus(loss.div(HUNDRED)));

  const paintVolumeL = area ? area.div(psrM2PerL) : null;
  const thinnerVolumeL = paintVolumeL ? paintVolumeL.times(thinner.div(HUNDRED)) : null;
  const mixedVolumeL = paintVolumeL && thinnerVolumeL ? paintVolumeL.plus(thinnerVolumeL) : null;

  return {
    ok: true,
    dftUm,
    wftUm,
    tsrM2PerL,
    psrM2PerL,
    paintVolumeL,
    thinnerVolumeL,
    mixedVolumeL,
    dftFormatted: formatEngineering(dftUm, { decimalPlaces: 1, trimTrailingZeros: true }),
    wftFormatted: formatEngineering(wftUm, { decimalPlaces: 1, trimTrailingZeros: true }),
    tsrFormatted: formatEngineering(tsrM2PerL, { decimalPlaces: 2, trimTrailingZeros: false }),
    psrFormatted: formatEngineering(psrM2PerL, { decimalPlaces: 2, trimTrailingZeros: false }),
    paintVolumeFormatted: paintVolumeL
      ? formatEngineering(paintVolumeL, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
    thinnerVolumeFormatted: thinnerVolumeL
      ? formatEngineering(thinnerVolumeL, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
    mixedVolumeFormatted: mixedVolumeL
      ? formatEngineering(mixedVolumeL, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
  };
}

export type DewPointField = "airTemp" | "rh" | "steelTemp";
export type DewPointVerdict = "pass" | "caution" | "fail";
export type DewPointReason =
  "ok" | "marginal" | "low-margin" | "high-humidity" | "low-margin-and-high-humidity";

export interface DewPointInput {
  readonly airTempC: DecimalInput;
  readonly relativeHumidityPct: DecimalInput;
  readonly steelTempC: DecimalInput;
}

export interface DewPointResult {
  readonly ok: true;
  readonly dewPointC: Decimal;
  readonly marginC: Decimal;
  readonly verdict: DewPointVerdict;
  readonly reason: DewPointReason;
  readonly tone: "nominal" | "warning" | "limit";
  readonly dewPointFormatted: string;
  readonly marginFormatted: string;
}

export interface DewPointFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "out-of-range";
  readonly field: DewPointField;
  readonly validRangeLabel?: string;
}

export function calculateDewPoint(input: DewPointInput): DewPointResult | DewPointFailure {
  const tAir = tryDec(input.airTempC);
  if (!tAir) return { ok: false, error: "invalid-number", field: "airTemp" };
  if (tAir.lt("-50") || tAir.gt("100")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "airTemp",
      validRangeLabel: "−50 to +100 °C",
    };
  }

  const rh = tryDec(input.relativeHumidityPct);
  if (!rh) return { ok: false, error: "invalid-number", field: "rh" };
  if (rh.lt("1") || rh.gt(HUNDRED)) {
    return {
      ok: false,
      error: "out-of-range",
      field: "rh",
      validRangeLabel: "1–100%",
    };
  }

  const tSteel = tryDec(input.steelTempC);
  if (!tSteel) return { ok: false, error: "invalid-number", field: "steelTemp" };
  if (tSteel.lt("-50") || tSteel.gt("150")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "steelTemp",
      validRangeLabel: "−50 to +150 °C",
    };
  }

  const gamma = rh
    .div(HUNDRED)
    .ln()
    .plus(MAGNUS_A.times(tAir).div(MAGNUS_B.plus(tAir)));
  const dewPointC = MAGNUS_B.times(gamma).div(MAGNUS_A.minus(gamma));
  const marginC = tSteel.minus(dewPointC);

  let verdict: DewPointVerdict = "pass";
  let reason: DewPointReason = "ok";
  let tone: "nominal" | "warning" | "limit" = "nominal";

  const highRh = rh.gt("85");
  const lowMargin = marginC.lt("2");
  if (lowMargin && highRh) {
    verdict = "fail";
    reason = "low-margin-and-high-humidity";
    tone = "limit";
  } else if (lowMargin) {
    verdict = "fail";
    reason = "low-margin";
    tone = "limit";
  } else if (highRh) {
    verdict = "fail";
    reason = "high-humidity";
    tone = "limit";
  } else if (marginC.lt("3")) {
    verdict = "caution";
    reason = "marginal";
    tone = "warning";
  }

  return {
    ok: true,
    dewPointC,
    marginC,
    verdict,
    reason,
    tone,
    dewPointFormatted: formatEngineering(dewPointC, { decimalPlaces: 2, trimTrailingZeros: false }),
    marginFormatted: formatEngineering(marginC, { decimalPlaces: 2, trimTrailingZeros: false }),
  };
}

export type GalvanicVerdict = "safe" | "caution" | "isolate";

export interface GalvanicEvaluation {
  readonly deltaEV: Decimal;
  readonly deltaEFormatted: string;
  readonly anode: GalvanicEntry;
  readonly cathode: GalvanicEntry;
  readonly sameMaterial: boolean;
  readonly rangesOverlap: boolean;
  readonly verdict: GalvanicVerdict;
  readonly tone: "nominal" | "warning" | "limit";
}

export function evaluateGalvanicPair(a: GalvanicEntry, b: GalvanicEntry): GalvanicEvaluation {
  const potA = dec(a.midVSce);
  const potB = dec(b.midVSce);
  const minA = dec(a.minVSce);
  const maxA = dec(a.maxVSce);
  const minB = dec(b.minVSce);
  const maxB = dec(b.maxVSce);
  const deltaEV = potA.minus(potB).abs();
  const aIsAnode = potA.lte(potB);
  const anode = aIsAnode ? a : b;
  const cathode = aIsAnode ? b : a;
  const sameMaterial = a.id === b.id;
  const rangesOverlap = !sameMaterial && minA.lte(maxB) && minB.lte(maxA);

  let verdict: GalvanicVerdict = "safe";
  let tone: "nominal" | "warning" | "limit" = "nominal";

  if (deltaEV.gt("0.25")) {
    verdict = "isolate";
    tone = "limit";
  } else if (deltaEV.gt("0.15")) {
    verdict = "caution";
    tone = "warning";
  }

  return {
    deltaEV,
    deltaEFormatted: formatEngineering(deltaEV, { decimalPlaces: 2, trimTrailingZeros: false }),
    anode,
    cathode,
    sameMaterial,
    rangesOverlap,
    verdict,
    tone,
  };
}
