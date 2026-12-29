import { describe, expect, it } from "vitest";
import { calculateApiRp14eErosionalVelocity } from "../calculators/mechanical/index.js";
import {
  type B313MaterialEntry,
  calculateAstmC680Insulation,
  calculateB313PressureTest,
  calculateB313WallThickness,
  getB313YCoefficient,
  type InsulationMaterialEntry,
  interpolateB313AllowableStress,
} from "../calculators/process-piping/index.js";
import { defineStandardRef } from "../standards.js";

const TEST_REF = defineStandardRef({
  standard: "ASTM C680 / C547",
  edition: "2019",
  publisher: "ASTM",
  verifiedByTest: true,
});

const MINERAL_WOOL: InsulationMaterialEntry = {
  id: "mineral-wool",
  designation: "Mineral Wool",
  astmSpec: "ASTM C547",
  title: { fa: "پشم سنگ", en: "Mineral Wool" },
  service: "hot",
  minTempC: "0",
  maxTempC: "650",
  kCurve: [
    { meanTempC: "24", kWmK: "0.036" },
    { meanTempC: "93", kWmK: "0.045" },
    { meanTempC: "149", kWmK: "0.054" },
    { meanTempC: "204", kWmK: "0.064" },
    { meanTempC: "260", kWmK: "0.077" },
    { meanTempC: "316", kWmK: "0.092" },
  ],
  standardThicknessesMm: ["25", "38", "50", "65", "75", "100", "125", "150"],
  notes: { fa: "پشم سنگ", en: "Mineral wool" },
  standardRef: TEST_REF,
};

const PIR_COLD: InsulationMaterialEntry = {
  id: "pir",
  designation: "PIR",
  astmSpec: "ASTM C591",
  title: { fa: "PIR", en: "PIR" },
  service: "cold",
  minTempC: "-180",
  maxTempC: "150",
  kCurve: [
    { meanTempC: "-100", kWmK: "0.017" },
    { meanTempC: "-20", kWmK: "0.021" },
    { meanTempC: "10", kWmK: "0.023" },
    { meanTempC: "24", kWmK: "0.025" },
    { meanTempC: "60", kWmK: "0.029" },
    { meanTempC: "100", kWmK: "0.034" },
  ],
  standardThicknessesMm: ["25", "38", "50", "65", "75", "100", "125", "150"],
  notes: { fa: "PIR", en: "PIR" },
  standardRef: TEST_REF,
};

const NPS8_SCHEDULES = {
  "10": "3.76",
  "20": "6.35",
  "30": "7.04",
  STD: "8.18",
  "40S": "8.18",
  "40": "8.18",
  XS: "12.70",
  "80": "12.70",
  "160": "23.01",
};

describe("ASME B31.3-2022 Wall Thickness Solver", () => {
  it("matches golden Eq. 3a point for A106 Gr. B NPS 8 at 40 bar and selects Sch 30 / Sch 40", () => {
    const res40 = calculateB313WallThickness({
      designPressureBar: "40",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "138",
      qualityFactorE: "1.0",
      weldFactorW: "1.0",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "ferritic",
      schedulesMm: NPS8_SCHEDULES,
    });
    expect(res40.ok).toBe(true);
    if (!res40.ok) return;
    expect(res40.pressureThicknessFormatted).toBe("3.14");
    expect(res40.minRequiredThicknessFormatted).toBe("6.14");
    expect(res40.requiredNominalThicknessFormatted).toBe("7.02");
    expect(res40.selectedSchedule).toBe("30");
    expect(res40.selectedWallFormatted).toBe("7.04");
    expect(res40.mawpBar?.gt("40")).toBe(true);
    expect(res40.guardrails).toEqual([]);

    const res45 = calculateB313WallThickness({
      designPressureBar: "45",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "138",
      qualityFactorE: "1.0",
      weldFactorW: "1.0",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "ferritic",
      schedulesMm: NPS8_SCHEDULES,
    });
    expect(res45.ok).toBe(true);
    if (!res45.ok) return;
    expect(res45.selectedSchedule).toBe("40");
    expect(res45.selectedWallFormatted).toBe("8.18");
  });

  it("handles Persian digits and triggers thick-wall guardrail per §304.1.2(b)", () => {
    const res = calculateB313WallThickness({
      designPressureBar: "۷۰۰",
      outsideDiameterMm: "۲۱۹.۱",
      allowableStressMpa: "138",
      qualityFactorE: "1.0",
      corrosionAllowanceMm: "3",
      millTolerancePct: "12.5",
      schedulesMm: NPS8_SCHEDULES,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.thickWallTriggered).toBe(true);
    expect(res.guardrails).toContain("THICK_WALL_LIMIT");
    expect(res.guardrails).toContain("NO_COMMERCIAL_SCHEDULE");
  });

  it("computes Table 304.1.1 Y coefficient for ferritic and austenitic steels", () => {
    expect(getB313YCoefficient("ferritic", "400").toString()).toBe("0.4");
    expect(getB313YCoefficient("ferritic", "510").toString()).toBe("0.5");
    expect(getB313YCoefficient("ferritic", "538").toString()).toBe("0.7");
    expect(getB313YCoefficient("austenitic", "538").toString()).toBe("0.4");
    expect(getB313YCoefficient("austenitic", "621").toString()).toBe("0.7");
  });

  it("handles weld factor W, stainless 40S vs carbon 40 scheduling, MAWP t_avail clamp, and stress temp rejection", () => {
    const w10 = calculateB313WallThickness({
      designPressureBar: "40",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "137.9",
      qualityFactorE: "1.0",
      weldFactorW: "1.0",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "ferritic",
      schedulesMm: NPS8_SCHEDULES,
    });
    const w08 = calculateB313WallThickness({
      designPressureBar: "40",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "137.9",
      qualityFactorE: "1.0",
      weldFactorW: "0.8",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "ferritic",
      schedulesMm: NPS8_SCHEDULES,
    });
    const w08SameSch = calculateB313WallThickness({
      designPressureBar: "40",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "137.9",
      qualityFactorE: "1.0",
      weldFactorW: "0.8",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "ferritic",
      schedulesMm: { "40": "8.18" },
    });
    const w10SameSch = calculateB313WallThickness({
      designPressureBar: "40",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "137.9",
      qualityFactorE: "1.0",
      weldFactorW: "1.0",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "ferritic",
      schedulesMm: { "40": "8.18" },
    });
    expect(w10.ok && w08.ok && w10SameSch.ok && w08SameSch.ok).toBe(true);
    if (w10.ok && w08.ok && w10SameSch.ok && w08SameSch.ok) {
      expect(w08.pressureThicknessMm.gt(w10.pressureThicknessMm)).toBe(true);
      expect(w10.selectedSchedule).toBe("30");
      expect(w08.selectedSchedule).toBe("40");
      expect(w08SameSch.mawpBar?.lt(w10SameSch.mawpBar ?? 0)).toBe(true);
    }

    const ssPick = calculateB313WallThickness({
      designPressureBar: "40",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "115.1",
      qualityFactorE: "1.0",
      weldFactorW: "1.0",
      yCoefficient: "0.4",
      corrosionAllowanceMm: "3.0",
      millTolerancePct: "12.5",
      steelClass: "austenitic",
      schedulesMm: NPS8_SCHEDULES,
    });
    expect(ssPick.ok).toBe(true);
    if (ssPick.ok) {
      expect(ssPick.selectedSchedule).toBe("40S");
    }

    const zeroAvail = calculateB313WallThickness({
      designPressureBar: "5",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "137.9",
      qualityFactorE: "1.0",
      corrosionAllowanceMm: "30",
      millTolerancePct: "12.5",
      schedulesMm: { "40": "8.18", "160": "23.01" },
    });
    expect(zeroAvail.ok).toBe(true);
    if (zeroAvail.ok) {
      expect(zeroAvail.mawpBar).toBeNull();
      expect(zeroAvail.guardrails).toContain("NO_COMMERCIAL_SCHEDULE");
    }

    // When corrosion allowance consumes wall under mill tolerance, no schedule qualifies and MAWP stays null
    const consumedWall = calculateB313WallThickness({
      designPressureBar: "1",
      outsideDiameterMm: "219.1",
      allowableStressMpa: "137.9",
      qualityFactorE: "1.0",
      corrosionAllowanceMm: "7.5",
      millTolerancePct: "12.5",
      schedulesMm: { "40": "8.18" },
    });
    expect(consumedWall.ok).toBe(true);
    if (consumedWall.ok) {
      expect(consumedWall.selectedSchedule).toBeNull();
      expect(consumedWall.mawpBar).toBeNull();
      expect(consumedWall.guardrails).toContain("NO_COMMERCIAL_SCHEDULE");
    }

    const sampleMat: B313MaterialEntry = {
      id: "a106b-test",
      designation: "ASTM A106 Gr. B",
      spec: "ASTM A106",
      grade: "Gr. B",
      steelClass: "ferritic",
      title: { fa: "A106", en: "A106" },
      smysMpa: "240",
      utsMpa: "415",
      minTempC: "-29",
      maxTempC: "427",
      defaultQualityFactorE: "1.00",
      defaultMillTolerancePct: "12.5",
      allowableStressCurve: [
        { tempC: "-29", stressMpa: "137.9" },
        { tempC: "427", stressMpa: "74.5" },
      ],
      notes: { fa: "", en: "" },
      standardRef: TEST_REF,
    };
    const lowTemp = interpolateB313AllowableStress(sampleMat, "-40");
    expect(lowTemp.ok).toBe(false);
    if (!lowTemp.ok) expect(lowTemp.error).toBe("temp-below-min");
    const highTemp = interpolateB313AllowableStress(sampleMat, "450");
    expect(highTemp.ok).toBe(false);
    if (!highTemp.ok) expect(highTemp.error).toBe("temp-above-max");
  });
});

describe("ASME B31.3-2022 §345 Pressure Testing Solver", () => {
  it("computes hydrostatic test with S_T/S ratio, static head elevation, and 6.5 cap", () => {
    const hydro = calculateB313PressureTest({
      mode: "hydrostatic",
      designPressureBar: "40",
      allowableStressDesignMpa: "74.5",
      allowableStressTestMpa: "137.9",
      outsideDiameterMm: "219.1",
      wallThicknessMm: "8.18",
      smysMpa: "240",
      staticHeadElevationM: "10",
    });
    expect(hydro.ok).toBe(true);
    if (!hydro.ok) return;
    expect(hydro.gaugeTestPressureBarFormatted).toBe("111.06");
    expect(hydro.staticHeadBarFormatted).toBe("0.98");
    expect(hydro.stressRatioCapped).toBe(false);

    const floorRatio = calculateB313PressureTest({
      mode: "hydrostatic",
      designPressureBar: "40",
      allowableStressDesignMpa: "137.9",
      allowableStressTestMpa: "110.0",
      outsideDiameterMm: "219.1",
      wallThicknessMm: "8.18",
      smysMpa: "240",
    });
    expect(floorRatio.ok).toBe(true);
    if (floorRatio.ok) {
      expect(floorRatio.appliedStressRatio.toString()).toBe("1");
      expect(floorRatio.gaugeTestPressureBarFormatted).toBe("60.00");
    }

    const badWall = calculateB313PressureTest({
      mode: "hydrostatic",
      designPressureBar: "40",
      allowableStressDesignMpa: "137.9",
      allowableStressTestMpa: "137.9",
      outsideDiameterMm: "100",
      wallThicknessMm: "50",
      smysMpa: "240",
    });
    expect(badWall.ok).toBe(false);
    if (!badWall.ok) {
      expect(badWall.error).toBe("out-of-range");
      expect(badWall.field).toBe("wallThicknessMm");
    }

    const capped = calculateB313PressureTest({
      mode: "hydrostatic",
      designPressureBar: "10",
      allowableStressDesignMpa: "20",
      allowableStressTestMpa: "150",
      outsideDiameterMm: "114.3",
      wallThicknessMm: "6.02",
      smysMpa: "240",
    });
    expect(capped.ok).toBe(true);
    if (!capped.ok) return;
    expect(capped.stressRatioCapped).toBe(true);
    expect(capped.appliedStressRatio.toString()).toBe("6.5");
    expect(capped.guardrails).toContain("STRESS_RATIO_CAPPED_6_5");
  });

  it("emits pneumatic stored-energy hazard and 0.90/1.00 Sy yield guardrails", () => {
    const pneu = calculateB313PressureTest({
      mode: "pneumatic",
      designPressureBar: "40",
      allowableStressDesignMpa: "137.9",
      allowableStressTestMpa: "137.9",
      outsideDiameterMm: "219.1",
      wallThicknessMm: "8.18",
      smysMpa: "240",
      staticHeadElevationM: "25",
    });
    expect(pneu.ok).toBe(true);
    if (!pneu.ok) return;
    expect(pneu.gaugeTestPressureBarFormatted).toBe("44.00");
    expect(pneu.staticHeadBar.toString()).toBe("0");
    expect(pneu.guardrails).toContain("PNEUMATIC_STORED_ENERGY");

    const caution90 = calculateB313PressureTest({
      mode: "hydrostatic",
      designPressureBar: "100",
      allowableStressDesignMpa: "138",
      allowableStressTestMpa: "138",
      outsideDiameterMm: "219.1",
      wallThicknessMm: "7.04",
      smysMpa: "240",
    });
    expect(caution90.ok).toBe(true);
    if (!caution90.ok) return;
    expect(caution90.yieldStatus).toBe("warning");
    expect(caution90.guardrails).toContain("YIELD_CAUTION_90");

    const exceed100 = calculateB313PressureTest({
      mode: "hydrostatic",
      designPressureBar: "120",
      allowableStressDesignMpa: "138",
      allowableStressTestMpa: "138",
      outsideDiameterMm: "219.1",
      wallThicknessMm: "7.04",
      smysMpa: "240",
    });
    expect(exceed100.ok).toBe(true);
    if (!exceed100.ok) return;
    expect(exceed100.yieldStatus).toBe("limit");
    expect(exceed100.guardrails).toContain("YIELD_EXCEEDED_100");
  });
});

describe("ASTM C680-19 / C1055-20 Insulation Solver", () => {
  it("evaluates hot pipe safe touch temp & burn hazard on thin insulation", () => {
    const safeHot = calculateAstmC680Insulation({
      outsideDiameterMm: "168.3",
      processTempC: "250",
      ambientTempC: "30",
      windSpeedMs: "0",
      relativeHumidityPct: "50",
      insulationThicknessMm: "75",
      jacketingEmissivity: "0.10",
      pipeLengthM: "10",
      material: MINERAL_WOOL,
    });
    expect(safeHot.ok).toBe(true);
    if (!safeHot.ok) return;
    expect(safeHot.surfaceTempC.lt("60")).toBe(true);
    expect(safeHot.heatLossReductionPct.gt("85")).toBe(true);
    expect(safeHot.guardrails).not.toContain("BURN_HAZARD_60C");
    expect(safeHot.recommendedMinThicknessMm).not.toBeNull();

    const thinHot = calculateAstmC680Insulation({
      outsideDiameterMm: "168.3",
      processTempC: "250",
      ambientTempC: "30",
      windSpeedMs: "0",
      relativeHumidityPct: "50",
      insulationThicknessMm: "10",
      jacketingEmissivity: "0.10",
      pipeLengthM: "10",
      material: MINERAL_WOOL,
    });
    expect(thinHot.ok).toBe(true);
    if (!thinHot.ok) return;
    expect(thinHot.surfaceTempC.gt("60")).toBe(true);
    expect(thinHot.guardrails).toContain("BURN_HAZARD_60C");
  });

  it("evaluates cold pipe condensation risk vs safe thick PIR insulation", () => {
    const thinCold = calculateAstmC680Insulation({
      outsideDiameterMm: "168.3",
      processTempC: "5",
      ambientTempC: "32",
      windSpeedMs: "0",
      relativeHumidityPct: "80",
      insulationThicknessMm: "10",
      jacketingEmissivity: "0.90",
      material: PIR_COLD,
    });
    expect(thinCold.ok).toBe(true);
    if (!thinCold.ok) return;
    expect(thinCold.serviceDirection).toBe("cold");
    expect(thinCold.guardrails).toContain("CONDENSATION_RISK");

    const thickCold = calculateAstmC680Insulation({
      outsideDiameterMm: "168.3",
      processTempC: "5",
      ambientTempC: "32",
      windSpeedMs: "0",
      relativeHumidityPct: "80",
      insulationThicknessMm: "50",
      jacketingEmissivity: "0.90",
      material: PIR_COLD,
    });
    expect(thickCold.ok).toBe(true);
    if (!thickCold.ok) return;
    expect(thickCold.guardrails).not.toContain("CONDENSATION_RISK");
  });

  it("handles isothermal, cryogenic -160 °C, high wind, temp OOR, and unachievable min safe thickness", () => {
    const iso = calculateAstmC680Insulation({
      outsideDiameterMm: "168.3",
      processTempC: "30",
      ambientTempC: "30",
      insulationThicknessMm: "50",
      jacketingEmissivity: "0.25",
      material: MINERAL_WOOL,
    });
    expect(iso.ok).toBe(true);
    if (iso.ok) {
      expect(iso.serviceDirection).toBe("neutral");
      expect(iso.linearHeatFluxWm.isZero()).toBe(true);
      expect(iso.surfaceTempC.toString()).toBe("30");
    }

    const cryo = calculateAstmC680Insulation({
      outsideDiameterMm: "168.3",
      processTempC: "-160",
      ambientTempC: "30",
      windSpeedMs: "15",
      relativeHumidityPct: "70",
      insulationThicknessMm: "100",
      jacketingEmissivity: "0.25",
      material: PIR_COLD,
    });
    expect(cryo.ok).toBe(true);
    if (cryo.ok) {
      expect(cryo.serviceDirection).toBe("cold");
      expect(cryo.surfaceTempC.isFinite()).toBe(true);
      expect(cryo.linearHeatFluxWm.lt(0)).toBe(true);
    }

    const extremeHot = calculateAstmC680Insulation({
      outsideDiameterMm: "323.9",
      processTempC: "1000",
      ambientTempC: "45",
      windSpeedMs: "0",
      relativeHumidityPct: "40",
      insulationThicknessMm: "50",
      jacketingEmissivity: "0.10",
      material: MINERAL_WOOL,
    });
    expect(extremeHot.ok).toBe(true);
    if (extremeHot.ok) {
      expect(extremeHot.guardrails).toContain("INSULATION_TEMP_OOR");
      expect(extremeHot.guardrails).toContain("BURN_HAZARD_60C");
      expect(extremeHot.recommendedMinThicknessMm).toBeNull();
    }
  });
});

describe("API RP 14E Erosional Velocity", () => {
  it("matches golden water check-point ρ = 998 kg/m³, C = 100 → 3.86 m/s and rejects invalid inputs", () => {
    const res = calculateApiRp14eErosionalVelocity("998", "100");
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.erosionalVelocityFormatted).toBe("3.86");

    expect(calculateApiRp14eErosionalVelocity("0", "100").ok).toBe(false);
    expect(calculateApiRp14eErosionalVelocity("-50", "100").ok).toBe(false);
    expect(calculateApiRp14eErosionalVelocity("abc", "100").ok).toBe(false);
    expect(calculateApiRp14eErosionalVelocity("998", "0").ok).toBe(false);
  });
});
