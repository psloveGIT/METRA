import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = /*#__PURE__*/ defineStandardRef({
  standard: "ASME B31.3",
  edition: "2022",
  publisher: "ASME",
  clause: "Section 345.4.2 & 345.5 — Hydrostatic and Pneumatic Leak Testing",
  clauseFa: "بخش 345.4.2 و 345.5 — آزمون فشار هیدرواستاتیک و پنوماتیک",
  notes:
    "Computes hydrostatic test pressure P_T = 1.5·P·R_R (R_R = clamp(S_T/S, 1.0, 6.5)) plus water static head ΔP_head = ρ·g·Δz/10⁵, pneumatic test pressure P_T = 1.1·P, test hoop stress σ_h, and yield checks (0.90·S_y / 1.00·S_y).",
  notesFa:
    "محاسبه فشار تست هیدرواستاتیک (1.5×P×R_R با سقف نسبت تنش 6.5) به‌همراه هد استاتیک آب، تست پنوماتیک (1.1×P)، تنش حلقوی و کنترل تسلیم (90% و 100% S_y).",
  verifiedByTest: true,
});

export const B313_PRESSURE_TEST_REF = STANDARD_REF;

export type PressureTestMode = "hydrostatic" | "pneumatic";

export type PressureTestField =
  | "designPressureBar"
  | "allowableStressDesignMpa"
  | "allowableStressTestMpa"
  | "outsideDiameterMm"
  | "wallThicknessMm"
  | "smysMpa"
  | "staticHeadElevationM";

export type PressureTestGuardrail =
  "PNEUMATIC_STORED_ENERGY" | "STRESS_RATIO_CAPPED_6_5" | "YIELD_CAUTION_90" | "YIELD_EXCEEDED_100";

export interface B313PressureTestInput {
  readonly mode: PressureTestMode;
  readonly designPressureBar: DecimalInput;
  readonly allowableStressDesignMpa: DecimalInput;
  readonly allowableStressTestMpa: DecimalInput;
  readonly outsideDiameterMm: DecimalInput;
  readonly wallThicknessMm: DecimalInput;
  readonly smysMpa: DecimalInput;
  readonly staticHeadElevationM?: DecimalInput;
}

export interface B313PressureTestResult {
  readonly ok: true;
  readonly mode: PressureTestMode;
  readonly rawStressRatio: Decimal;
  readonly appliedStressRatio: Decimal;
  readonly stressRatioCapped: boolean;
  readonly gaugeTestPressureBar: Decimal;
  readonly staticHeadBar: Decimal;
  readonly lowPointTestPressureBar: Decimal;
  readonly lowPointTestPressurePsi: Decimal;
  readonly hoopStressMpa: Decimal;
  readonly smysPct: Decimal;
  readonly yieldStatus: "nominal" | "warning" | "limit";
  readonly guardrails: readonly PressureTestGuardrail[];
  readonly appliedStressRatioFormatted: string;
  readonly gaugeTestPressureBarFormatted: string;
  readonly staticHeadBarFormatted: string;
  readonly lowPointTestPressureBarFormatted: string;
  readonly lowPointTestPressurePsiFormatted: string;
  readonly hoopStressMpaFormatted: string;
  readonly smysPctFormatted: string;
}

export interface B313PressureTestFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "out-of-range";
  readonly field: PressureTestField;
  readonly validRangeLabel?: string;
}

export type B313PressureTestOutput = B313PressureTestResult | B313PressureTestFailure;

function isBlank(v: DecimalInput | undefined): boolean {
  return v === undefined || (typeof v === "string" && v.trim() === "");
}

export function calculateB313PressureTest(input: B313PressureTestInput): B313PressureTestOutput {
  const pBar = tryDec(input.designPressureBar);
  if (!pBar) return { ok: false, error: "invalid-number", field: "designPressureBar" };
  if (pBar.lte(0)) return { ok: false, error: "must-be-positive", field: "designPressureBar" };

  const sDesign = tryDec(input.allowableStressDesignMpa);
  if (!sDesign) return { ok: false, error: "invalid-number", field: "allowableStressDesignMpa" };
  if (sDesign.lte(0)) {
    return { ok: false, error: "must-be-positive", field: "allowableStressDesignMpa" };
  }

  const sTest = tryDec(input.allowableStressTestMpa);
  if (!sTest) return { ok: false, error: "invalid-number", field: "allowableStressTestMpa" };
  if (sTest.lte(0)) {
    return { ok: false, error: "must-be-positive", field: "allowableStressTestMpa" };
  }

  const odMm = tryDec(input.outsideDiameterMm);
  if (!odMm) return { ok: false, error: "invalid-number", field: "outsideDiameterMm" };
  if (odMm.lte(0)) return { ok: false, error: "must-be-positive", field: "outsideDiameterMm" };

  const wallMm = tryDec(input.wallThicknessMm);
  if (!wallMm) return { ok: false, error: "invalid-number", field: "wallThicknessMm" };
  if (wallMm.lte(0)) return { ok: false, error: "must-be-positive", field: "wallThicknessMm" };
  if (wallMm.gte(odMm.div("2"))) {
    return {
      ok: false,
      error: "out-of-range",
      field: "wallThicknessMm",
      validRangeLabel: "< D / 2",
    };
  }

  const smys = tryDec(input.smysMpa);
  if (!smys) return { ok: false, error: "invalid-number", field: "smysMpa" };
  if (smys.lte(0)) return { ok: false, error: "must-be-positive", field: "smysMpa" };

  const dzM = isBlank(input.staticHeadElevationM)
    ? dec("0")
    : tryDec(input.staticHeadElevationM ?? "0");
  if (!dzM) return { ok: false, error: "invalid-number", field: "staticHeadElevationM" };
  if (dzM.lt(0)) {
    return {
      ok: false,
      error: "out-of-range",
      field: "staticHeadElevationM",
      validRangeLabel: "≥ 0 m",
    };
  }

  const guardrails: PressureTestGuardrail[] = [];
  const rawStressRatio = sTest.div(sDesign);
  let appliedStressRatio = dec("1");
  let stressRatioCapped = false;
  let gaugeTestPressureBar: Decimal;
  let staticHeadBar = dec("0");

  const waterDensityKgM3 = dec("998.2");
  const standardGravity = dec("9.80665");
  const psiInBar = dec("0.45359237").times(standardGravity).div(dec("0.0254").pow(2)).div("100000");

  if (input.mode === "hydrostatic") {
    if (rawStressRatio.gt("6.5")) {
      appliedStressRatio = dec("6.5");
      stressRatioCapped = true;
      guardrails.push("STRESS_RATIO_CAPPED_6_5");
    } else if (rawStressRatio.lt("1")) {
      appliedStressRatio = dec("1");
    } else {
      appliedStressRatio = rawStressRatio;
    }
    gaugeTestPressureBar = pBar.times("1.5").times(appliedStressRatio);
    staticHeadBar = waterDensityKgM3.times(standardGravity).times(dzM).div("100000");
  } else {
    gaugeTestPressureBar = pBar.times("1.1");
    guardrails.push("PNEUMATIC_STORED_ENERGY");
  }

  const lowPointTestPressureBar = gaugeTestPressureBar.plus(staticHeadBar);
  const lowPointTestPressurePsi = lowPointTestPressureBar.div(psiInBar);
  const pLowMpa = lowPointTestPressureBar.div("10");
  const hoopStressMpa = pLowMpa.times(odMm).div(dec("2").times(wallMm));
  const smysPct = hoopStressMpa.div(smys).times("100");

  let yieldStatus: "nominal" | "warning" | "limit" = "nominal";
  if (smysPct.gte("100")) {
    yieldStatus = "limit";
    guardrails.push("YIELD_EXCEEDED_100");
  } else if (smysPct.gt("90")) {
    yieldStatus = "warning";
    guardrails.push("YIELD_CAUTION_90");
  }

  return {
    ok: true,
    mode: input.mode,
    rawStressRatio,
    appliedStressRatio,
    stressRatioCapped,
    gaugeTestPressureBar,
    staticHeadBar,
    lowPointTestPressureBar,
    lowPointTestPressurePsi,
    hoopStressMpa,
    smysPct,
    yieldStatus,
    guardrails,
    appliedStressRatioFormatted: formatEngineering(appliedStressRatio, {
      decimalPlaces: 3,
      trimTrailingZeros: true,
    }),
    gaugeTestPressureBarFormatted: formatEngineering(gaugeTestPressureBar, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    staticHeadBarFormatted: formatEngineering(staticHeadBar, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    lowPointTestPressureBarFormatted: formatEngineering(lowPointTestPressureBar, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    lowPointTestPressurePsiFormatted: formatEngineering(lowPointTestPressurePsi, {
      decimalPlaces: 1,
      trimTrailingZeros: true,
    }),
    hoopStressMpaFormatted: formatEngineering(hoopStressMpa, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    smysPctFormatted: formatEngineering(smysPct, {
      decimalPlaces: 1,
      trimTrailingZeros: false,
    }),
  };
}
