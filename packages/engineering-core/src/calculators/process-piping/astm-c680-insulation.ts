import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import { type InsulationMaterialEntry, interpolateThermalConductivity } from "./schema.js";

export const STANDARD_REF = /*#__PURE__*/ defineStandardRef({
  standard: "ASTM C680 / ASTM C1055",
  edition: "2019 / 2020",
  publisher: "ASTM",
  clause: "Cylindrical Heat Transfer, Surface Temperature & Personnel Protection (60 °C)",
  clauseFa: "انتقال حرارت استوانه‌ای، دمای سطح و حفاظت پرسنل در برابر سوختگی (60 °C)",
  notes:
    "40-digit iterative EngineeringDecimal solver for ASTM C680 radial conduction, radiation, and horizontal cylinder convection (natural + wind), plus bare-pipe comparison, ISO 8502-4 dew-point condensation check, and ASTM C1055 60 °C burn guardrail.",
  notesFa:
    "حلگر تکرارشونده ۴۰ رقمی ASTM C680 برای هدایت شعاعی، تشعشع و جابجایی استوانه افقی (طبیعی و باد)، مقایسه با لوله بدون عایق، کنترل میعان ISO 8502-4 و هشدار سوختگی 60 °C طبق ASTM C1055.",
  verifiedByTest: true,
});

export const ASTM_C680_REF = STANDARD_REF;

export const ASTM_C1055_REF = /*#__PURE__*/ defineStandardRef({
  standard: "ASTM C1055",
  edition: "2020",
  publisher: "ASTM",
  clause: "Heated System Surface Conditions — 60 °C Touch Temperature Limit",
  clauseFa: "حد مجاز دمای سطح سیستم‌های گرم — آستانه سوختگی 60 °C",
  notes:
    "Personnel protection benchmark targeting outer jacketing surface temperature ≤ 60 °C (140 °F) for metallic surfaces in industrial piping.",
  notesFa: "معیار حفاظت پرسنل با هدف نگه‌داشتن دمای سطح خارجی جکت در محدوده ≤ 60 °C (140 °F).",
  verifiedByTest: true,
});

interface C680Constants {
  readonly piDec: Decimal;
  readonly stefanBoltzmann: Decimal;
  readonly bareSteelEmissivity: Decimal;
  readonly magnusA: Decimal;
  readonly magnusB: Decimal;
  readonly kelvinOffset: Decimal;
  readonly maxConvDiamM: Decimal;
  readonly windFactorSi: Decimal;
  readonly btuHFtPerWM: Decimal;
  readonly hcvPrefactorSi: Decimal;
}

let cachedC680Constants: C680Constants | null = null;

/**
 * Lazy-initialized constants so top-level module evaluation performs zero dec() calls
 * and tree-shakes cleanly out of the entry bundle.
 * Exact SI prefactor derived from ASTM C680-19 Eq. (17) horizontal cylinder convection:
 * IP: h_cv = 1.016 * (1 / D_in)^0.2 * (1 / T_avg_R)^0.181 * ΔT_F^0.266 * sqrt(1 + 1.277 * v_mph)
 * Convert to W/(m²·K) with D in m, T_avg in K, ΔT in K, and v_w in m/s:
 * factor = 1.016 * 5.6782633411134878 * (0.0254)^0.2 * (1.8)^(-0.181) * (1.8)^0.266
 */
function getC680Constants(): C680Constants {
  if (!cachedC680Constants) {
    cachedC680Constants = {
      piDec: dec("-1").acos(),
      stefanBoltzmann: dec("5.670374419e-8"),
      bareSteelEmissivity: dec("0.80"),
      magnusA: dec("17.625"),
      magnusB: dec("243.04"),
      kelvinOffset: dec("273.15"),
      maxConvDiamM: dec("0.6096"),
      windFactorSi: dec("1.277").div("0.44704"),
      btuHFtPerWM: dec("3600").times("0.3048").div("1055.05585262"),
      hcvPrefactorSi: dec("1.016")
        .times("5.6782633411134878")
        .times(dec("0.0254").pow("0.2"))
        .times(dec("1.8").pow("-0.181"))
        .times(dec("1.8").pow("0.266")),
    };
  }
  return cachedC680Constants;
}

export type InsulationField =
  | "outsideDiameterMm"
  | "processTempC"
  | "ambientTempC"
  | "windSpeedMs"
  | "relativeHumidityPct"
  | "insulationThicknessMm"
  | "jacketingEmissivity"
  | "pipeLengthM";

export type InsulationGuardrail = "BURN_HAZARD_60C" | "CONDENSATION_RISK" | "INSULATION_TEMP_OOR";

export interface AstmC680InsulationInput {
  readonly outsideDiameterMm: DecimalInput;
  readonly processTempC: DecimalInput;
  readonly ambientTempC: DecimalInput;
  readonly windSpeedMs?: DecimalInput;
  readonly relativeHumidityPct?: DecimalInput;
  readonly insulationThicknessMm: DecimalInput;
  readonly jacketingEmissivity: DecimalInput;
  readonly pipeLengthM?: DecimalInput;
  readonly material: InsulationMaterialEntry;
}

export interface AstmC680InsulationResult {
  readonly ok: true;
  readonly serviceDirection: "hot" | "cold" | "neutral";
  readonly surfaceTempC: Decimal;
  readonly linearHeatFluxWm: Decimal;
  readonly totalHeatLossKw: Decimal;
  readonly bareHeatFluxWm: Decimal;
  readonly heatLossReductionPct: Decimal;
  readonly dewPointC: Decimal;
  readonly conductivityWmK: Decimal;
  readonly outerDiameterMm: Decimal;
  readonly recommendedMinThicknessMm: string | null;
  readonly iterations: number;
  readonly guardrails: readonly InsulationGuardrail[];
  readonly surfaceTempFormatted: string;
  readonly surfaceTempFFormatted: string;
  readonly linearHeatFluxFormatted: string;
  readonly linearHeatFluxBtuFtFormatted: string;
  readonly totalHeatLossKwFormatted: string;
  readonly bareHeatFluxFormatted: string;
  readonly heatLossReductionFormatted: string;
  readonly dewPointFormatted: string;
  readonly conductivityFormatted: string;
  readonly outerDiameterFormatted: string;
}

export interface AstmC680InsulationFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "out-of-range";
  readonly field: InsulationField;
  readonly validRangeLabel?: string;
}

export type AstmC680InsulationOutput = AstmC680InsulationResult | AstmC680InsulationFailure;

function isBlank(v: DecimalInput | undefined): boolean {
  return v === undefined || (typeof v === "string" && v.trim() === "");
}

function calcDewPointMagnus(ambientC: Decimal, rhPct: Decimal): Decimal {
  const { magnusA, magnusB } = getC680Constants();
  const gamma = rhPct
    .div("100")
    .ln()
    .plus(magnusA.times(ambientC).div(magnusB.plus(ambientC)));
  return magnusB.times(gamma).div(magnusA.minus(gamma));
}

function calcSurfaceCoefficient(
  tSurfaceC: Decimal,
  tAmbientC: Decimal,
  outerDiamM: Decimal,
  windMs: Decimal,
  emissivity: Decimal,
): Decimal {
  const c = getC680Constants();
  const tsK = tSurfaceC.plus(c.kelvinOffset);
  const taK = tAmbientC.plus(c.kelvinOffset);
  const hRad = emissivity
    .times(c.stefanBoltzmann)
    .times(tsK.pow(2).plus(taK.pow(2)))
    .times(tsK.plus(taK));

  const dEff = outerDiamM.gt(c.maxConvDiamM) ? c.maxConvDiamM : outerDiamM;
  const deltaT = tSurfaceC.minus(tAmbientC).abs();
  const effDt = deltaT.lt("0.1") ? dec("0.1") : deltaT;
  const tAvgK = tsK.plus(taK).div("2");
  const windMult = dec("1").plus(c.windFactorSi.times(windMs)).sqrt();

  const hConv = c.hcvPrefactorSi
    .times(dec("1").div(dEff).pow("0.2"))
    .times(dec("1").div(tAvgK).pow("0.181"))
    .times(effDt.pow("0.266"))
    .times(windMult);

  return hRad.plus(hConv);
}

interface CylindricalSolve {
  readonly tsC: Decimal;
  readonly qWm: Decimal;
  readonly kWmK: Decimal;
  readonly iterations: number;
}

function solveCylindricalSurfaceTemp(
  d1M: Decimal,
  d2M: Decimal,
  tProcessC: Decimal,
  tAmbientC: Decimal,
  windMs: Decimal,
  emissivity: Decimal,
  material: InsulationMaterialEntry | null,
): CylindricalSolve {
  if (tProcessC.eq(tAmbientC)) {
    const k = material ? interpolateThermalConductivity(material, tProcessC) : dec("0");
    return { tsC: tAmbientC, qWm: dec("0"), kWmK: k, iterations: 1 };
  }

  const lnRatio = material ? d2M.div(d1M).ln() : dec("0");
  // Initial guess close to ambient (for insulated) or process (for bare pipe)
  let tsC = material ? tAmbientC.plus(tProcessC.minus(tAmbientC).times("0.12")) : tProcessC;
  let qWm = dec("0");
  let kWmK = dec("0");
  let iterations = 0;

  const { piDec } = getC680Constants();
  for (let i = 1; i <= 50; i++) {
    iterations = i;
    const hSurf = calcSurfaceCoefficient(tsC, tAmbientC, d2M, windMs, emissivity);
    const rSurf = dec("1").div(piDec.times(d2M).times(hSurf));

    let rCond = dec("0");
    if (material) {
      const tMeanC = tProcessC.plus(tsC).div("2");
      kWmK = interpolateThermalConductivity(material, tMeanC);
      rCond = lnRatio.div(dec("2").times(piDec).times(kWmK));
    }

    qWm = tProcessC.minus(tAmbientC).div(rCond.plus(rSurf));
    const tsNext = tAmbientC.plus(qWm.times(rSurf));
    const diff = tsNext.minus(tsC).abs();
    // Damped update prevents oscillation in high-wind / cryogenic regimes
    tsC = i > 10 ? tsNext.times("0.65").plus(tsC.times("0.35")) : tsNext;
    if (diff.lt("0.001")) {
      tsC = tsNext;
      break;
    }
  }

  // Recompute k, R_cond, h_surf, R_surf, and q at the final converged surface temperature
  const hFinal = calcSurfaceCoefficient(tsC, tAmbientC, d2M, windMs, emissivity);
  const rSurfFinal = dec("1").div(piDec.times(d2M).times(hFinal));
  let rCondFinal = dec("0");
  if (material) {
    const tMeanFinal = tProcessC.plus(tsC).div("2");
    kWmK = interpolateThermalConductivity(material, tMeanFinal);
    rCondFinal = lnRatio.div(dec("2").times(piDec).times(kWmK));
  }
  qWm = tProcessC.minus(tAmbientC).div(rCondFinal.plus(rSurfFinal));

  return { tsC, qWm, kWmK, iterations };
}

export function calculateAstmC680Insulation(
  input: AstmC680InsulationInput,
): AstmC680InsulationOutput {
  const odMm = tryDec(input.outsideDiameterMm);
  if (!odMm) return { ok: false, error: "invalid-number", field: "outsideDiameterMm" };
  if (odMm.lte(0)) return { ok: false, error: "must-be-positive", field: "outsideDiameterMm" };

  const tProc = tryDec(input.processTempC);
  if (!tProc) return { ok: false, error: "invalid-number", field: "processTempC" };
  if (tProc.lte("-273.15") || tProc.gt("1200")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "processTempC",
      validRangeLabel: "> −273.15 to 1200 °C",
    };
  }

  const tAmb = tryDec(input.ambientTempC);
  if (!tAmb) return { ok: false, error: "invalid-number", field: "ambientTempC" };
  if (tAmb.lt("-60") || tAmb.gt("80")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "ambientTempC",
      validRangeLabel: "−60 to 80 °C",
    };
  }

  const wind = isBlank(input.windSpeedMs) ? dec("0") : tryDec(input.windSpeedMs ?? "0");
  if (!wind) return { ok: false, error: "invalid-number", field: "windSpeedMs" };
  if (wind.lt(0)) {
    return { ok: false, error: "out-of-range", field: "windSpeedMs", validRangeLabel: "≥ 0 m/s" };
  }

  const rh = isBlank(input.relativeHumidityPct)
    ? dec("50")
    : tryDec(input.relativeHumidityPct ?? "50");
  if (!rh) return { ok: false, error: "invalid-number", field: "relativeHumidityPct" };
  if (rh.lt("1") || rh.gt("100")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "relativeHumidityPct",
      validRangeLabel: "1–100%",
    };
  }

  const tInsMm = tryDec(input.insulationThicknessMm);
  if (!tInsMm) return { ok: false, error: "invalid-number", field: "insulationThicknessMm" };
  if (tInsMm.lte(0)) {
    return { ok: false, error: "must-be-positive", field: "insulationThicknessMm" };
  }

  const emissivity = tryDec(input.jacketingEmissivity);
  if (!emissivity) return { ok: false, error: "invalid-number", field: "jacketingEmissivity" };
  if (emissivity.lte(0) || emissivity.gt("1")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "jacketingEmissivity",
      validRangeLabel: "(0, 1]",
    };
  }

  const lengthM = isBlank(input.pipeLengthM) ? dec("10") : tryDec(input.pipeLengthM ?? "10");
  if (!lengthM) return { ok: false, error: "invalid-number", field: "pipeLengthM" };
  if (lengthM.lte(0)) return { ok: false, error: "must-be-positive", field: "pipeLengthM" };

  const d1M = odMm.div("1000");
  const outerDiamMm = odMm.plus(tInsMm.times("2"));
  const d2M = outerDiamMm.div("1000");

  const insSolve = solveCylindricalSurfaceTemp(
    d1M,
    d2M,
    tProc,
    tAmb,
    wind,
    emissivity,
    input.material,
  );
  const { bareSteelEmissivity, btuHFtPerWM } = getC680Constants();
  const bareSolve = solveCylindricalSurfaceTemp(
    d1M,
    d1M,
    tProc,
    tAmb,
    wind,
    bareSteelEmissivity,
    null,
  );

  const dewPointC = calcDewPointMagnus(tAmb, rh);
  const totalHeatLossKw = insSolve.qWm.times(lengthM).div("1000");

  let heatLossReductionPct = dec("0");
  const bareAbs = bareSolve.qWm.abs();
  if (bareAbs.gt(0)) {
    const rawPct = dec("1").minus(insSolve.qWm.abs().div(bareAbs)).times("100");
    heatLossReductionPct = rawPct.lt(0) ? dec("0") : rawPct.gt("100") ? dec("100") : rawPct;
  }

  const serviceDirection: "hot" | "cold" | "neutral" = tProc.gt(tAmb)
    ? "hot"
    : tProc.lt(tAmb)
      ? "cold"
      : "neutral";

  const guardrails: InsulationGuardrail[] = [];
  if (serviceDirection === "hot" && insSolve.tsC.gt("60")) {
    guardrails.push("BURN_HAZARD_60C");
  }
  if (serviceDirection === "cold" && insSolve.tsC.lte(dewPointC.plus("0.5"))) {
    guardrails.push("CONDENSATION_RISK");
  }
  if (tProc.lt(dec(input.material.minTempC)) || tProc.gt(dec(input.material.maxTempC))) {
    guardrails.push("INSULATION_TEMP_OOR");
  }

  // Evaluate smallest commercial thickness achieving safe touch temp (hot) or dry surface (cold)
  let recommendedMinThicknessMm: string | null = null;
  if (serviceDirection !== "neutral") {
    const sortedThick = [...input.material.standardThicknessesMm].sort((a, b) =>
      dec(a).comparedTo(dec(b)),
    );
    for (const candStr of sortedThick) {
      const candD2M = odMm.plus(dec(candStr).times("2")).div("1000");
      const probe = solveCylindricalSurfaceTemp(
        d1M,
        candD2M,
        tProc,
        tAmb,
        wind,
        emissivity,
        input.material,
      );
      if (serviceDirection === "hot" && probe.tsC.lte("60")) {
        recommendedMinThicknessMm = candStr;
        break;
      }
      if (serviceDirection === "cold" && probe.tsC.gt(dewPointC.plus("1"))) {
        recommendedMinThicknessMm = candStr;
        break;
      }
    }
  }

  const surfaceTempF = insSolve.tsC.times("9").div("5").plus("32");
  const linearHeatFluxBtuFt = insSolve.qWm.times(btuHFtPerWM);

  return {
    ok: true,
    serviceDirection,
    surfaceTempC: insSolve.tsC,
    linearHeatFluxWm: insSolve.qWm,
    totalHeatLossKw,
    bareHeatFluxWm: bareSolve.qWm,
    heatLossReductionPct,
    dewPointC,
    conductivityWmK: insSolve.kWmK,
    outerDiameterMm: outerDiamMm,
    recommendedMinThicknessMm,
    iterations: insSolve.iterations,
    guardrails,
    surfaceTempFormatted: formatEngineering(insSolve.tsC, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    surfaceTempFFormatted: formatEngineering(surfaceTempF, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    linearHeatFluxFormatted: formatEngineering(insSolve.qWm, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    linearHeatFluxBtuFtFormatted: formatEngineering(linearHeatFluxBtuFt, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    totalHeatLossKwFormatted: formatEngineering(totalHeatLossKw, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
    bareHeatFluxFormatted: formatEngineering(bareSolve.qWm, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    heatLossReductionFormatted: formatEngineering(heatLossReductionPct, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    dewPointFormatted: formatEngineering(dewPointC, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
    conductivityFormatted: formatEngineering(insSolve.kWmK, {
      decimalPlaces: 4,
      trimTrailingZeros: false,
    }),
    outerDiameterFormatted: formatEngineering(outerDiamMm, {
      decimalPlaces: 1,
      trimTrailingZeros: true,
    }),
  };
}
