import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { B313SteelClass } from "./schema.js";

export const STANDARD_REF = /*#__PURE__*/ defineStandardRef({
  standard: "ASME B31.3",
  edition: "2022",
  publisher: "ASME",
  clause: "Section 304.1.2 — Straight Pipe Under Internal Pressure (Eq. 3a)",
  clauseFa: "بخش 304.1.2 — محاسبه ضخامت جداره لوله مستقیم تحت فشار داخلی (رابطه 3a)",
  notes:
    "Exact 40-digit EngineeringDecimal solver for ASME B31.3 Eq. 3a pressure design thickness t, minimum required thickness t_m = t + c, nominal thickness with mill tolerance, commercial schedule selection, and MAWP.",
  notesFa:
    "حلگر دقیق ۴۰ رقمی رابطه 3a استاندارد ASME B31.3 برای ضخامت فشاری t، ضخامت حداقل t_m، ضخامت نامی با تلرانس نورد، انتخاب خودکار اسکژول تجاری و MAWP.",
  verifiedByTest: true,
});

export const B313_THICKNESS_REF = STANDARD_REF;

export type B313ThicknessField =
  | "designPressureBar"
  | "outsideDiameterMm"
  | "allowableStressMpa"
  | "qualityFactorE"
  | "weldFactorW"
  | "yCoefficient"
  | "corrosionAllowanceMm"
  | "millTolerancePct";

export type B313ThicknessGuardrail = "THICK_WALL_LIMIT" | "NO_COMMERCIAL_SCHEDULE";

export interface B313ThicknessInput {
  readonly designPressureBar: DecimalInput;
  readonly outsideDiameterMm: DecimalInput;
  readonly allowableStressMpa: DecimalInput;
  readonly qualityFactorE: DecimalInput;
  readonly weldFactorW?: DecimalInput;
  readonly yCoefficient?: DecimalInput;
  readonly corrosionAllowanceMm?: DecimalInput;
  readonly millTolerancePct?: DecimalInput;
  readonly steelClass?: B313SteelClass;
  readonly schedulesMm?: Readonly<Partial<Record<string, string>>>;
}

export interface B313ThicknessResult {
  readonly ok: true;
  readonly pressureMpa: Decimal;
  readonly pressureThicknessMm: Decimal;
  readonly minRequiredThicknessMm: Decimal;
  readonly requiredNominalThicknessMm: Decimal;
  readonly thickWallTriggered: boolean;
  readonly pOverSeRatio: Decimal;
  readonly selectedSchedule: string | null;
  readonly selectedWallMm: Decimal | null;
  readonly nominalIdMm: Decimal | null;
  readonly corrodedAvailableThicknessMm: Decimal | null;
  readonly mawpBar: Decimal | null;
  readonly mawpPsi: Decimal | null;
  readonly guardrails: readonly B313ThicknessGuardrail[];
  readonly pressureThicknessFormatted: string;
  readonly minRequiredThicknessFormatted: string;
  readonly requiredNominalThicknessFormatted: string;
  readonly selectedWallFormatted: string | null;
  readonly nominalIdFormatted: string | null;
  readonly mawpBarFormatted: string | null;
  readonly mawpPsiFormatted: string | null;
  readonly pOverSeFormatted: string;
}

export interface B313ThicknessFailure {
  readonly ok: false;
  readonly error: "invalid-number" | "must-be-positive" | "out-of-range";
  readonly field: B313ThicknessField;
  readonly validRangeLabel?: string;
}

export type B313ThicknessOutput = B313ThicknessResult | B313ThicknessFailure;

const NUMERIC_PRIORITY: Readonly<Record<string, number>> = {
  "5S": 1,
  "10S": 2,
  "40S": 3,
  "80S": 4,
  "5": 10,
  "10": 11,
  "20": 12,
  "30": 13,
  "40": 14,
  "60": 15,
  "80": 16,
  "100": 17,
  "120": 18,
  "140": 19,
  "160": 20,
  STD: 30,
  XS: 31,
  XXS: 32,
};

function isBlank(v: DecimalInput | undefined): boolean {
  return v === undefined || (typeof v === "string" && v.trim() === "");
}

function selectCommercialSchedule(
  schedulesMm: Readonly<Partial<Record<string, string>>>,
  requiredNomMm: Decimal,
  steelClass: B313SteelClass,
): { schedule: string; wallMm: Decimal } | null {
  const entries = Object.entries(schedulesMm).filter(
    (pair): pair is [string, string] => typeof pair[1] === "string" && pair[1].trim() !== "",
  );
  if (entries.length === 0) return null;

  const isStainless = steelClass === "austenitic" || steelClass === "duplex";
  const ferriticFiltered = isStainless
    ? entries
    : entries.filter(([key]) => !key.toUpperCase().endsWith("S"));
  const pool = ferriticFiltered.length > 0 ? ferriticFiltered : entries;

  const sorted = pool
    .map(([schedule, wallStr]) => ({
      schedule,
      wallMm: dec(wallStr),
      isS: schedule.toUpperCase().endsWith("S"),
      prio: NUMERIC_PRIORITY[schedule.toUpperCase()] ?? 99,
    }))
    .sort((a, b) => {
      const cmp = a.wallMm.comparedTo(b.wallMm);
      if (cmp !== 0) return cmp;
      if (isStainless && a.isS !== b.isS) return a.isS ? -1 : 1;
      if (!isStainless && a.isS !== b.isS) return a.isS ? 1 : -1;
      return a.prio - b.prio;
    });

  const chosen = sorted.find((cand) => cand.wallMm.gte(requiredNomMm));
  return chosen ? { schedule: chosen.schedule, wallMm: chosen.wallMm } : null;
}

export function calculateB313WallThickness(input: B313ThicknessInput): B313ThicknessOutput {
  const pBar = tryDec(input.designPressureBar);
  if (!pBar) return { ok: false, error: "invalid-number", field: "designPressureBar" };
  if (pBar.lte(0)) return { ok: false, error: "must-be-positive", field: "designPressureBar" };

  const odMm = tryDec(input.outsideDiameterMm);
  if (!odMm) return { ok: false, error: "invalid-number", field: "outsideDiameterMm" };
  if (odMm.lte(0)) return { ok: false, error: "must-be-positive", field: "outsideDiameterMm" };

  const sMpa = tryDec(input.allowableStressMpa);
  if (!sMpa) return { ok: false, error: "invalid-number", field: "allowableStressMpa" };
  if (sMpa.lte(0)) return { ok: false, error: "must-be-positive", field: "allowableStressMpa" };

  const eFactor = tryDec(input.qualityFactorE);
  if (!eFactor) return { ok: false, error: "invalid-number", field: "qualityFactorE" };
  if (eFactor.lte(0) || eFactor.gt("1")) {
    return { ok: false, error: "out-of-range", field: "qualityFactorE", validRangeLabel: "(0, 1]" };
  }

  const wFactor = isBlank(input.weldFactorW) ? dec("1") : tryDec(input.weldFactorW ?? "1");
  if (!wFactor) return { ok: false, error: "invalid-number", field: "weldFactorW" };
  if (wFactor.lte(0) || wFactor.gt("1")) {
    return { ok: false, error: "out-of-range", field: "weldFactorW", validRangeLabel: "(0, 1]" };
  }

  const yCoeff = isBlank(input.yCoefficient) ? dec("0.4") : tryDec(input.yCoefficient ?? "0.4");
  if (!yCoeff) return { ok: false, error: "invalid-number", field: "yCoefficient" };
  if (yCoeff.lt("0.4") || yCoeff.gt("0.7")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "yCoefficient",
      validRangeLabel: "[0.4, 0.7]",
    };
  }

  const caMm = isBlank(input.corrosionAllowanceMm)
    ? dec("0")
    : tryDec(input.corrosionAllowanceMm ?? "0");
  if (!caMm) return { ok: false, error: "invalid-number", field: "corrosionAllowanceMm" };
  if (caMm.lt(0)) {
    return {
      ok: false,
      error: "out-of-range",
      field: "corrosionAllowanceMm",
      validRangeLabel: "≥ 0 mm",
    };
  }

  const tolPct = isBlank(input.millTolerancePct)
    ? dec("12.5")
    : tryDec(input.millTolerancePct ?? "12.5");
  if (!tolPct) return { ok: false, error: "invalid-number", field: "millTolerancePct" };
  if (tolPct.lt(0) || tolPct.gt("25")) {
    return {
      ok: false,
      error: "out-of-range",
      field: "millTolerancePct",
      validRangeLabel: "[0, 25]%",
    };
  }

  const pressureMpa = pBar.div("10");
  const sew = sMpa.times(eFactor).times(wFactor);
  const denom = dec("2").times(sew.plus(pressureMpa.times(yCoeff)));
  const pressureThicknessMm = pressureMpa.times(odMm).div(denom);
  const minRequiredThicknessMm = pressureThicknessMm.plus(caMm);
  const tolFactor = dec("1").minus(tolPct.div("100"));
  const requiredNominalThicknessMm = minRequiredThicknessMm.div(tolFactor);

  const pOverSeRatio = pressureMpa.div(sMpa.times(eFactor));
  const thickWallTriggered = pressureThicknessMm.gte(odMm.div("6")) || pOverSeRatio.gt("0.385");

  const guardrails: B313ThicknessGuardrail[] = [];
  if (thickWallTriggered) guardrails.push("THICK_WALL_LIMIT");

  let selectedSchedule: string | null = null;
  let selectedWallMm: Decimal | null = null;
  let nominalIdMm: Decimal | null = null;
  let corrodedAvailableThicknessMm: Decimal | null = null;
  let mawpBar: Decimal | null = null;
  let mawpPsi: Decimal | null = null;

  if (input.schedulesMm) {
    const pick = selectCommercialSchedule(
      input.schedulesMm,
      requiredNominalThicknessMm,
      input.steelClass ?? "ferritic",
    );
    if (pick) {
      selectedSchedule = pick.schedule;
      selectedWallMm = pick.wallMm;
      nominalIdMm = odMm.minus(pick.wallMm.times("2"));
      const tAvail = pick.wallMm.times(tolFactor).minus(caMm);
      corrodedAvailableThicknessMm = tAvail;
      const mawpDenom = odMm.minus(dec("2").times(yCoeff).times(tAvail));
      if (tAvail.gt(0) && mawpDenom.gt(0)) {
        const mawpMpa = dec("2").times(sew).times(tAvail).div(mawpDenom);
        const psiInBar = dec("0.45359237").times("9.80665").div(dec("0.0254").pow(2)).div("100000");
        mawpBar = mawpMpa.times("10");
        mawpPsi = mawpBar.div(psiInBar);
      } else {
        mawpBar = dec("0");
        mawpPsi = dec("0");
      }
    } else {
      guardrails.push("NO_COMMERCIAL_SCHEDULE");
    }
  }

  return {
    ok: true,
    pressureMpa,
    pressureThicknessMm,
    minRequiredThicknessMm,
    requiredNominalThicknessMm,
    thickWallTriggered,
    pOverSeRatio,
    selectedSchedule,
    selectedWallMm,
    nominalIdMm,
    corrodedAvailableThicknessMm,
    mawpBar,
    mawpPsi,
    guardrails,
    pressureThicknessFormatted: formatEngineering(pressureThicknessMm, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    minRequiredThicknessFormatted: formatEngineering(minRequiredThicknessMm, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    requiredNominalThicknessFormatted: formatEngineering(requiredNominalThicknessMm, {
      decimalPlaces: 2,
      trimTrailingZeros: false,
    }),
    selectedWallFormatted: selectedWallMm
      ? formatEngineering(selectedWallMm, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
    nominalIdFormatted: nominalIdMm
      ? formatEngineering(nominalIdMm, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
    mawpBarFormatted: mawpBar
      ? formatEngineering(mawpBar, { decimalPlaces: 2, trimTrailingZeros: false })
      : null,
    mawpPsiFormatted: mawpPsi
      ? formatEngineering(mawpPsi, { decimalPlaces: 1, trimTrailingZeros: true })
      : null,
    pOverSeFormatted: formatEngineering(pOverSeRatio, {
      decimalPlaces: 3,
      trimTrailingZeros: false,
    }),
  };
}
