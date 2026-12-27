import {
  type Api526OrificeEntry,
  calculateApi650Tank,
  calculateAsmeVesselThickness,
  calculateLmtd,
  calculateNpsha,
  calculatePsvGas,
  calculatePsvLiquid,
  calculatePumpAffinity,
  calculatePumpPower,
  calculateSlingRigging,
  decodeBearingCode,
  decodeTemaCode,
  describeBearingSuffix,
  evaluateIso20816Vibration,
} from "@metra/engineering-core/plant-equipment";
import { describe, expect, it } from "vitest";

const SAMPLE_ORIFICES: readonly Api526OrificeEntry[] = [
  {
    id: "psv-d",
    letter: "D",
    areaIn2: "0.110",
    areaMm2: "71",
    typicalInletOutlet: "1D2",
    notes: { fa: "", en: "" },
  },
  {
    id: "psv-e",
    letter: "E",
    areaIn2: "0.196",
    areaMm2: "126",
    typicalInletOutlet: "1E2",
    notes: { fa: "", en: "" },
  },
  {
    id: "psv-f",
    letter: "F",
    areaIn2: "0.307",
    areaMm2: "198",
    typicalInletOutlet: "1.5F2",
    notes: { fa: "", en: "" },
  },
  {
    id: "psv-g",
    letter: "G",
    areaIn2: "0.503",
    areaMm2: "325",
    typicalInletOutlet: "1.5G3",
    notes: { fa: "", en: "" },
  },
  {
    id: "psv-h",
    letter: "H",
    areaIn2: "0.785",
    areaMm2: "506",
    typicalInletOutlet: "1.5H3 / 2H3",
    notes: { fa: "", en: "" },
  },
  {
    id: "psv-j",
    letter: "J",
    areaIn2: "1.287",
    areaMm2: "830",
    typicalInletOutlet: "2J3 / 3J4",
    notes: { fa: "", en: "" },
  },
];

describe("MOD-09 plant-equipment calculators", () => {
  it("computes counter-current LMTD, equal-approach limit, and detects temperature cross", () => {
    const res = calculateLmtd({
      tHotIn: "150",
      tHotOut: "90",
      tColdIn: "30",
      tColdOut: "70",
      flowArrangement: "counter",
      ftFactor: "0.9",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.dt1C).toBe("80");
    expect(res.dt2C).toBe("60");
    expect(res.lmtdC).toBe("69.52");
    expect(res.correctedLmtdC).toBe("62.57");
    expect(res.isEqualApproachLimit).toBe(false);
    expect(res.hasTemperatureCross).toBe(false);

    const equal = calculateLmtd({
      tHotIn: "100",
      tHotOut: "60",
      tColdIn: "20",
      tColdOut: "60",
      flowArrangement: "counter",
    });
    expect(equal.ok).toBe(true);
    if (!equal.ok) return;
    expect(equal.lmtdC).toBe("40");
    expect(equal.isEqualApproachLimit).toBe(true);

    const cross = calculateLmtd({
      tHotIn: "120",
      tHotOut: "70",
      tColdIn: "30",
      tColdOut: "90",
      flowArrangement: "counter",
    });
    expect(cross.ok).toBe(true);
    if (!cross.ok) return;
    expect(cross.hasTemperatureCross).toBe(true);

    const impossible = calculateLmtd({
      tHotIn: "100",
      tHotOut: "80",
      tColdIn: "90",
      tColdOut: "110",
      flowArrangement: "counter",
    });
    expect(impossible.ok).toBe(false);
    if (impossible.ok) return;
    expect(impossible.error).toBe("invalid-temperature-cross");
  });

  it("decodes TEMA 3-letter designations and flags feasibility conflicts", () => {
    const aes = decodeTemaCode("aes");
    expect(aes.ok).toBe(true);
    if (aes.ok) {
      expect(aes.code).toBe("AES");
      expect(aes.removableBundle).toBe(true);
      expect(aes.warnings).toEqual([]);
    }
    const neu = decodeTemaCode("NEU");
    expect(neu.ok).toBe(true);
    if (neu.ok) {
      expect(neu.removableBundle).toBe(false);
      expect(neu.warnings).toContain("n-with-removable-rear");
    }
    expect(decodeTemaCode("ZZZ").ok).toBe(false);
  });

  it("sizes gas/vapor (critical & subcritical) and liquid PSVs with API 526 auto-selection", () => {
    const gasCrit = calculatePsvGas(
      {
        massFlowKgH: "5000",
        setPressureBarg: "10",
        overpressurePct: "10",
        backPressureBarg: "0",
        temperatureC: "25",
        molarMass: "28.97",
        kRatio: "1.4",
        compressibilityZ: "1",
        kd: "0.975",
      },
      SAMPLE_ORIFICES,
    );
    expect(gasCrit.ok).toBe(true);
    if (!gasCrit.ok) return;
    expect(gasCrit.flowRegime).toBe("critical");
    expect(gasCrit.selectedOrifice?.letter).toBe("J");
    expect(Number(gasCrit.requiredAreaMm2)).toBeCloseTo(506.9, 0);

    const gasSub = calculatePsvGas(
      {
        massFlowKgH: "5000",
        setPressureBarg: "10",
        overpressurePct: "10",
        backPressureBarg: "8",
        temperatureC: "25",
        molarMass: "28.97",
        kRatio: "1.4",
      },
      SAMPLE_ORIFICES,
    );
    expect(gasSub.ok).toBe(true);
    if (!gasSub.ok) return;
    expect(gasSub.flowRegime).toBe("subcritical");
    expect(gasSub.f2Factor).not.toBeNull();

    const liq = calculatePsvLiquid(
      {
        flowLpm: "400",
        setPressureBarg: "10",
        overpressurePct: "10",
        backPressureBarg: "0",
        specificGravity: "0.85",
        kd: "0.65",
      },
      SAMPLE_ORIFICES,
    );
    expect(liq.ok).toBe(true);
    if (!liq.ok) return;
    expect(liq.selectedOrifice?.letter).toBe("G");
    expect(Number(liq.requiredAreaMm2)).toBeCloseTo(201.6, 0);
  });

  it("computes API 610 affinity laws, impeller trim warning, power, and negative-head NPSHa", () => {
    const aff = calculatePumpAffinity({
      q1: "100",
      h1: "50",
      p1: "20",
      n1: "1500",
      n2: "3000",
    });
    expect(aff.ok).toBe(true);
    if (aff.ok) {
      expect(aff.q2).toBe("200");
      expect(aff.h2).toBe("200");
      expect(aff.p2).toBe("160");
      expect(aff.impellerTrimWarning).toBe(false);
    }

    const trimWarn = calculatePumpAffinity({
      q1: "100",
      h1: "50",
      p1: "20",
      n1: "1500",
      n2: "1500",
      d1: "300",
      d2: "240",
    });
    expect(trimWarn.ok).toBe(true);
    if (trimWarn.ok) {
      expect(trimWarn.impellerTrimWarning).toBe(true);
    }

    const pwr = calculatePumpPower({
      flowM3h: "100",
      headM: "50",
      densityKgM3: "998",
      pumpEffPct: "80",
      motorEffPct: "95",
    });
    expect(pwr.ok).toBe(true);
    if (pwr.ok) {
      expect(Number(pwr.hydraulicPowerKw)).toBeCloseTo(13.59, 1);
      expect(Number(pwr.shaftPowerKw)).toBeCloseTo(16.99, 1);
      expect(Number(pwr.electricalPowerKw)).toBeCloseTo(17.88, 1);
    }

    const npshLift = calculateNpsha({
      surfacePressureBar: "1.01325",
      vaporPressureBar: "0.032",
      staticHeadM: "-3.5",
      frictionLossM: "1.5",
      densityKgM3: "998",
      npshrM: "6",
    });
    expect(npshLift.ok).toBe(true);
    if (npshLift.ok) {
      expect(npshLift.status).toBe("cavitation");
    }
  });

  it("computes ASME VIII UG-27/32 vessel thickness and API 650 1-Foot tanks with guards", () => {
    const shell = calculateAsmeVesselThickness({
      componentType: "cylindrical-shell",
      designPressureMpa: "1.5",
      insideRadiusMm: "600",
      allowableStressMpa: "138",
      jointEfficiency: "0.85",
      corrosionAllowanceMm: "3",
    });
    expect(shell.ok).toBe(true);
    if (shell.ok) {
      expect(shell.codeClause).toBe("UG-27(c)(1)");
      expect(Number(shell.minCorrodedThicknessMm)).toBeCloseTo(7.73, 1);
      expect(Number(shell.requiredThicknessMm)).toBeCloseTo(10.73, 1);
      expect(shell.nominalThicknessMm).toBe("11");
      expect(shell.thickWallWarning).toBe(false);
    }

    const tank = calculateApi650Tank({
      diameterM: "20",
      liquidHeightM: "12",
      specificGravity: "0.85",
      sdMpa: "160",
      stMpa: "171",
      corrosionAllowanceMm: "1.5",
    });
    expect(tank.ok).toBe(true);
    if (tank.ok) {
      expect(tank.minPlateThicknessMm).toBe("6");
      expect(tank.governingCriterion).toBe("design");
      expect(Number(tank.tdDesignMm)).toBeCloseTo(7.6, 1);
      expect(Number(tank.ttHydrotestMm)).toBeCloseTo(6.71, 1);
    }

    const tooWide = calculateApi650Tank({
      diameterM: "65",
      liquidHeightM: "12",
      specificGravity: "0.85",
      sdMpa: "160",
      stMpa: "171",
    });
    expect(tooWide.ok).toBe(false);
    if (!tooWide.ok) expect(tooWide.error).toBe("diameter-exceeds-1ft-limit");
  });

  it("evaluates ISO 20816-3 zones, decodes ISO 15 bearings, and enforces ASME B30.9 rigging rules", () => {
    const v1 = evaluateIso20816Vibration({
      velocityRmsMmS: "2.1",
      group: "group1",
      foundation: "rigid",
    });
    expect(v1.ok && v1.zone).toBe("A");
    const v2 = evaluateIso20816Vibration({
      velocityRmsMmS: "8.0",
      group: "group1",
      foundation: "rigid",
    });
    expect(v2.ok && v2.zone).toBe("D");

    const b1 = decodeBearingCode("6205-2RS");
    expect(b1.ok).toBe(true);
    if (b1.ok) {
      expect(b1.boreDiameterMm).toBe("25");
      expect(b1.suffixTokens).toContain("2RS");
    }
    const b2 = decodeBearingCode("608-2RS");
    expect(b2.ok).toBe(true);
    if (b2.ok) expect(b2.boreDiameterMm).toBe("8");
    const b3 = decodeBearingCode("NU205ECP");
    expect(b3.ok).toBe(true);
    if (b3.ok) {
      expect(b3.prefix).toBe("NU");
      expect(b3.boreDiameterMm).toBe("25");
      expect(b3.bearingFamilyKey).toBe("cylindrical-roller");
    }
    const b4 = decodeBearingCode("6310/25");
    expect(b4.ok).toBe(true);
    if (b4.ok) expect(b4.boreDiameterMm).toBe("25");

    const s30 = calculateSlingRigging({
      loadMassKg: "1000",
      configuration: "3-4-rigid",
      angleDeg: "30",
    });
    expect(s30.ok).toBe(true);
    if (s30.ok) {
      expect(s30.effectiveLegs).toBe(2);
      expect(s30.angleMultiplier).toBe("2");
      expect(s30.tensionPerLegKgf).toBe("1000");
      expect(s30.status).toBe("caution");
    }
    const s20 = calculateSlingRigging({
      loadMassKg: "1000",
      configuration: "2-leg",
      angleDeg: "20",
    });
    expect(s20.ok && s20.status).toBe("prohibited");

    // Persian digit inputs across calculators
    const lmtdFa = calculateLmtd({
      tHotIn: "۱۵۰",
      tHotOut: "۹۰",
      tColdIn: "۳۰",
      tColdOut: "۷۰",
      flowArrangement: "counter",
    });
    expect(lmtdFa.ok).toBe(true);
    if (lmtdFa.ok) expect(lmtdFa.lmtdC).toBe("69.52");

    const slingFa = calculateSlingRigging({
      loadMassKg: "۱۰۰۰",
      configuration: "2-leg",
      angleDeg: "۴۵",
    });
    expect(slingFa.ok).toBe(true);
    if (slingFa.ok) expect(slingFa.angleMultiplier).toBe("1.414");

    // Non-bearing aluminum temper suffix must be flagged as unknown
    const alum = decodeBearingCode("6061-T6");
    expect(alum.ok && alum.hasUnknownSuffix).toBe(true);
  });

  it("remediates STOP POINT 5.5 audit findings (UG-32d, PSV Kb/Kw, ISO 15 bearings, UNS rejection, LMTD Ft/Area)", () => {
    // M-01: UG-32(d) thick-head at P = 0.30*S*E (S*E = 100 -> P = 30 MPa)
    const thickHead = calculateAsmeVesselThickness({
      componentType: "ellipsoidal-head",
      designPressureMpa: "30",
      insideRadiusMm: "500",
      allowableStressMpa: "100",
      jointEfficiency: "1",
    });
    expect(thickHead.ok).toBe(true);
    if (thickHead.ok) {
      expect(thickHead.thickWallWarning).toBe(true);
      expect(thickHead.thinHeadBucklingWarning).toBe(false);
    }

    // M-01: UG-32(d) thin-head knuckle buckling t_s / (0.9 * D) < 0.002
    const thinHead = calculateAsmeVesselThickness({
      componentType: "ellipsoidal-head",
      designPressureMpa: "0.1",
      insideRadiusMm: "1000",
      allowableStressMpa: "138",
      jointEfficiency: "1",
    });
    expect(thinHead.ok).toBe(true);
    if (thinHead.ok) {
      expect(thinHead.thinHeadBucklingWarning).toBe(true);
      expect(thinHead.thickWallWarning).toBe(false);
    }

    // M-02: PSV high-backpressure advisory at P_set=10, P_b=4 (40%) with Kb=1 -> bellows-derating
    const bpWarn = calculatePsvGas({
      massFlowKgH: "5000",
      setPressureBarg: "10",
      overpressurePct: "10",
      backPressureBarg: "4",
      temperatureC: "25",
      molarMass: "28.97",
      kRatio: "1.4",
      kb: "1",
    });
    expect(bpWarn.ok).toBe(true);
    if (bpWarn.ok) {
      expect(bpWarn.flowRegime).toBe("critical");
      expect(bpWarn.backpressurePctOfSet).toBe("40");
      expect(bpWarn.highBackpressureAdvisory).toBe("bellows-derating");
    }
    const bpMitigated = calculatePsvGas({
      massFlowKgH: "5000",
      setPressureBarg: "10",
      overpressurePct: "10",
      backPressureBarg: "4",
      temperatureC: "25",
      molarMass: "28.97",
      kRatio: "1.4",
      kb: "0.85",
    });
    expect(bpMitigated.ok && bpMitigated.highBackpressureAdvisory).toBe("none");

    // M-03: spaced cylindrical codes, 2-digit slash bores, CC/W33, X, and 7308BECBM
    for (const [code, expectedBore, expectedTokens] of [
      ["NU 208 ECP", "40", ["ECP"]],
      ["NJ 312", "60", []],
      ["62/28", "28", []],
      ["23224 CC/W33", "120", ["CC", "W33"]],
      ["32010 X", "50", ["X"]],
      ["7308BECBM", "40", ["B", "E", "CB", "M"]],
    ] as const) {
      const dec = decodeBearingCode(code);
      expect(dec.ok, `Expected ${code} to decode`).toBe(true);
      if (dec.ok) {
        expect(dec.boreDiameterMm, `${code} bore`).toBe(expectedBore);
        expect(dec.hasUnknownSuffix, `${code} suffix clean`).toBe(false);
        expect(dec.suffixTokens, `${code} tokens`).toEqual([...expectedTokens]);
      }
    }

    // M-04: Reject UNS Nickel codes and bare 2-digit strings
    for (const bad of ["N06625", "N04400", "N10276", "62"]) {
      expect(decodeBearingCode(bad).ok, `Expected ${bad} to be rejected`).toBe(false);
    }

    // QA-109: Bilingual ISO 15 bearing suffix meanings
    for (const tok of ["2RS", "ZZ", "C3", "ECP", "CC", "W33", "B", "E", "CB", "M", "X"]) {
      const meaning = describeBearingSuffix(tok);
      expect(meaning, `Expected meaning for ${tok}`).not.toBeNull();
      expect(meaning?.en.length).toBeGreaterThan(3);
      expect(meaning?.fa.length).toBeGreaterThan(3);
    }
    expect(describeBearingSuffix("ZZZUNKNOWN")).toBeNull();

    // m-01: LMTD Ft < 0.75 warning, Ft < 0.50 rejected, and Q/U -> required Area A
    const ftLow = calculateLmtd({
      tHotIn: "150",
      tHotOut: "90",
      tColdIn: "30",
      tColdOut: "70",
      flowArrangement: "counter",
      ftFactor: "0.70",
      heatDutyKw: "500",
      overallU: "500",
    });
    expect(ftLow.ok).toBe(true);
    if (ftLow.ok) {
      expect(ftLow.lowFtWarning).toBe(true);
      expect(Number(ftLow.requiredAreaM2)).toBeCloseTo(20.55, 1);
    }
    const ftReject = calculateLmtd({
      tHotIn: "150",
      tHotOut: "90",
      tColdIn: "30",
      tColdOut: "70",
      flowArrangement: "counter",
      ftFactor: "0.45",
    });
    expect(ftReject.ok).toBe(false);
    if (!ftReject.ok) expect(ftReject.error).toBe("invalid-ft-factor");
  });
});
