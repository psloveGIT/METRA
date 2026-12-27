import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { SteamTableRow } from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IAPWS-IF97",
  edition: "2007 (Revised Release)",
  publisher: "IAPWS",
  clause: "Section 8.1 & 8.2 (Region 4 Saturation Line, Eq. 30–31)",
  notes:
    "Exact IAPWS-IF97 Region 4 saturation pressure/temperature equations paired with strictly bounded interpolation over verified anchor rows (0.01–370 °C).",
  verifiedByTest: true,
});

/** Official IAPWS-IF97 Region 4 constants n1..n10 (Table 34). */
const N1 = dec("0.11670521452767e4");
const N2 = dec("-0.72421316703206e6");
const N3 = dec("-0.17073846940092e2");
const N4 = dec("0.12020824702470e5");
const N5 = dec("-0.32325550322333e7");
const N6 = dec("0.14915108613530e2");
const N7 = dec("-0.48232657361591e4");
const N8 = dec("0.40511340542057e6");
const N9 = dec("-0.23855557567849");
const N10 = dec("0.65017534844798e3");

export const STEAM_T_MIN_K = dec("273.15");
export const STEAM_T_MAX_K = dec("647.096");
export const STEAM_P_MIN_MPA = dec("0.000611213");
export const STEAM_P_MAX_MPA = dec("22.064");

/** Official IAPWS-IF97 Region 4 forward equation: Psat(T) in MPa for 273.15 ≤ T ≤ 647.096 K. */
export function calculateIapwsSaturationPressureMpa(tempK: Decimal): Decimal | null {
  if (tempK.lt(STEAM_T_MIN_K) || tempK.gt(STEAM_T_MAX_K)) return null;
  const theta = tempK.plus(N9.div(tempK.minus(N10)));
  const a = theta.pow(2).plus(N1.times(theta)).plus(N2);
  const b = N3.times(theta.pow(2)).plus(N4.times(theta)).plus(N5);
  const c = N6.times(theta.pow(2)).plus(N7.times(theta)).plus(N8);
  const disc = b.pow(2).minus(dec("4").times(a).times(c));
  if (disc.isNegative()) return null;
  return dec("2").times(c).div(b.neg().plus(disc.sqrt())).pow(4);
}

/** Official IAPWS-IF97 Region 4 backward equation: Tsat(P) in K for 0.000611213 ≤ P ≤ 22.064 MPa. */
export function calculateIapwsSaturationTempK(pressureMpa: Decimal): Decimal | null {
  if (pressureMpa.lt(STEAM_P_MIN_MPA) || pressureMpa.gt(STEAM_P_MAX_MPA)) return null;
  const beta = pressureMpa.pow(dec("0.25"));
  const e = beta.pow(2).plus(N3.times(beta)).plus(N6);
  const f = N1.times(beta.pow(2)).plus(N4.times(beta)).plus(N7);
  const g = N2.times(beta.pow(2)).plus(N5.times(beta)).plus(N8);
  const disc1 = f.pow(2).minus(dec("4").times(e).times(g));
  if (disc1.isNegative()) return null;
  const d = dec("2").times(g).div(f.neg().minus(disc1.sqrt()));
  const sum = N10.plus(d);
  const disc2 = sum.pow(2).minus(dec("4").times(N9.plus(N10.times(d))));
  if (disc2.isNegative()) return null;
  return sum.minus(disc2.sqrt()).div("2");
}

function lerp(x: Decimal, x0: Decimal, x1: Decimal, y0: Decimal, y1: Decimal): Decimal {
  if (x1.eq(x0)) return y0;
  return y0.plus(y1.minus(y0).times(x.minus(x0)).div(x1.minus(x0)));
}

export type SteamLookupMode = "pressure" | "temperature";

export interface SaturatedSteamResult {
  readonly ok: true;
  readonly tempC: Decimal;
  readonly tempK: Decimal;
  readonly pressureBar: Decimal;
  readonly pressureMpa: Decimal;
  readonly quality: Decimal;
  readonly vf: Decimal;
  readonly vg: Decimal;
  readonly vMix: Decimal;
  readonly hf: Decimal;
  readonly hg: Decimal;
  readonly hfg: Decimal;
  readonly hMix: Decimal;
  readonly sf: Decimal;
  readonly sg: Decimal;
  readonly sMix: Decimal;
  readonly propertiesInterpolated: boolean;
  readonly tempCFormatted: string;
  readonly pressureBarFormatted: string;
  readonly vfFormatted: string;
  readonly vgFormatted: string;
  readonly vMixFormatted: string;
  readonly hfFormatted: string;
  readonly hgFormatted: string;
  readonly hfgFormatted: string;
  readonly hMixFormatted: string;
  readonly sfFormatted: string;
  readonly sgFormatted: string;
  readonly sMixFormatted: string;
}

export interface SaturatedSteamFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "out-of-range" | "invalid-quality";
  readonly validRangeLabel: string;
  readonly valueError?: "invalid-number" | "out-of-range";
  readonly qualityError?: "invalid-quality";
  readonly valueRangeLabel?: string;
}

export type SaturatedSteamOutput = SaturatedSteamResult | SaturatedSteamFailure;

export function calculateSaturatedSteam(
  mode: SteamLookupMode,
  valueInput: DecimalInput,
  anchorRows: readonly SteamTableRow[],
  qualityInput: DecimalInput = "1",
): SaturatedSteamOutput {
  const first = anchorRows[0];
  const last = anchorRows[anchorRows.length - 1];
  const pressureRangeLabel =
    first && last ? `${first.pressureBar}–${last.pressureBar} bar` : "0.006117–210.44 bar";
  const tempRangeLabel = first && last ? `${first.tempC}–${last.tempC} °C` : "0.01–370.00 °C";
  const validRangeLabel = mode === "pressure" ? pressureRangeLabel : tempRangeLabel;

  let valueError: "invalid-number" | "out-of-range" | undefined;
  let tempK: Decimal | null = null;
  let pressureMpa: Decimal | null = null;

  const val = tryDec(valueInput);
  if (!val) {
    valueError = "invalid-number";
  } else if (mode === "pressure") {
    const pMpa = val.div("10");
    const tK = calculateIapwsSaturationTempK(pMpa);
    if (!tK) {
      valueError = "out-of-range";
    } else {
      pressureMpa = pMpa;
      tempK = tK;
    }
  } else {
    const tK = val.plus("273.15");
    const pMpa = calculateIapwsSaturationPressureMpa(tK);
    if (!pMpa) {
      valueError = "out-of-range";
    } else {
      tempK = tK;
      pressureMpa = pMpa;
    }
  }

  if (!valueError && tempK && pressureMpa) {
    if (!first || !last) {
      valueError = "out-of-range";
    } else {
      const tempC = tempK.minus("273.15");
      const pressureBar = pressureMpa.times("10");
      const interpVar = mode === "pressure" ? pressureBar : tempC;
      const getKey = (row: SteamTableRow) => dec(mode === "pressure" ? row.pressureBar : row.tempC);
      if (interpVar.lt(getKey(first)) || interpVar.gt(getKey(last))) {
        valueError = "out-of-range";
      }
    }
  }

  const qRaw = typeof qualityInput === "string" && qualityInput.trim() === "" ? "1" : qualityInput;
  const quality = tryDec(qRaw);
  const qualityError: "invalid-quality" | undefined =
    !quality || quality.lt(0) || quality.gt(1) ? "invalid-quality" : undefined;

  if (valueError || qualityError || !tempK || !pressureMpa || !quality || !first || !last) {
    const resolvedValErr =
      valueError ?? (!tempK || !pressureMpa || !first || !last ? "out-of-range" : undefined);
    return {
      ok: false,
      error: resolvedValErr ?? "invalid-quality",
      validRangeLabel: resolvedValErr ? validRangeLabel : "0 ≤ x ≤ 1",
      valueError: resolvedValErr,
      qualityError,
      valueRangeLabel: validRangeLabel,
    };
  }

  const tempC = tempK.minus("273.15");
  const pressureBar = pressureMpa.times("10");

  // Strictly bounded linear interpolation over anchorRows (no extrapolation past last anchor)
  const interpVar = mode === "pressure" ? pressureBar : tempC;
  const getKey = (row: SteamTableRow) => dec(mode === "pressure" ? row.pressureBar : row.tempC);

  let low = first;
  let high = last;
  let exact = false;
  for (let i = 0; i < anchorRows.length - 1; i++) {
    const r0 = anchorRows[i];
    const r1 = anchorRows[i + 1];
    if (!r0 || !r1) continue;
    const k0 = getKey(r0);
    const k1 = getKey(r1);
    if (interpVar.eq(k0)) {
      low = r0;
      high = r0;
      exact = true;
      break;
    }
    if (interpVar.eq(k1)) {
      low = r1;
      high = r1;
      exact = true;
      break;
    }
    if (interpVar.gt(k0) && interpVar.lt(k1)) {
      low = r0;
      high = r1;
      break;
    }
  }

  const x0 = getKey(low);
  const x1 = getKey(high);
  const vf = lerp(interpVar, x0, x1, dec(low.vfM3Kg), dec(high.vfM3Kg));
  const vg = lerp(interpVar, x0, x1, dec(low.vgM3Kg), dec(high.vgM3Kg));
  const hf = lerp(interpVar, x0, x1, dec(low.hfKjKg), dec(high.hfKjKg));
  const hg = lerp(interpVar, x0, x1, dec(low.hgKjKg), dec(high.hgKjKg));
  const hfg = hg.minus(hf);
  const sf = lerp(interpVar, x0, x1, dec(low.sfKjKgK), dec(high.sfKjKgK));
  const sg = lerp(interpVar, x0, x1, dec(low.sgKjKgK), dec(high.sgKjKgK));

  const vMix = vf.plus(quality.times(vg.minus(vf)));
  const hMix = hf.plus(quality.times(hfg));
  const sMix = sf.plus(quality.times(sg.minus(sf)));

  return {
    ok: true,
    tempC,
    tempK,
    pressureBar,
    pressureMpa,
    quality,
    vf,
    vg,
    vMix,
    hf,
    hg,
    hfg,
    hMix,
    sf,
    sg,
    sMix,
    propertiesInterpolated: !exact,
    tempCFormatted: formatEngineering(tempC, { decimalPlaces: 2, trimTrailingZeros: false }),
    pressureBarFormatted: formatEngineering(pressureBar, { sigFigs: 6, trimTrailingZeros: true }),
    vfFormatted: formatEngineering(vf, { decimalPlaces: 6, trimTrailingZeros: false }),
    vgFormatted: formatEngineering(vg, { sigFigs: 5, trimTrailingZeros: true }),
    vMixFormatted: formatEngineering(vMix, { sigFigs: 5, trimTrailingZeros: true }),
    hfFormatted: formatEngineering(hf, { decimalPlaces: 2, trimTrailingZeros: false }),
    hgFormatted: formatEngineering(hg, { decimalPlaces: 2, trimTrailingZeros: false }),
    hfgFormatted: formatEngineering(hfg, { decimalPlaces: 2, trimTrailingZeros: false }),
    hMixFormatted: formatEngineering(hMix, { decimalPlaces: 2, trimTrailingZeros: false }),
    sfFormatted: formatEngineering(sf, { decimalPlaces: 4, trimTrailingZeros: false }),
    sgFormatted: formatEngineering(sg, { decimalPlaces: 4, trimTrailingZeros: false }),
    sMixFormatted: formatEngineering(sMix, { decimalPlaces: 4, trimTrailingZeros: false }),
  };
}
