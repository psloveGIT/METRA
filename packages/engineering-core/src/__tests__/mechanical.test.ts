import { describe, expect, it } from "vitest";
import {
  CV_PER_KV,
  calculateBoltTorque,
  calculateDarcyWeisbach,
  calculateIapwsSaturationPressureMpa,
  calculateIapwsSaturationTempK,
  calculateIso286Fit,
  calculateSaturatedSteam,
  calculateValveCvKv,
  DARCY_STANDARD_REF,
  derivePipeGeometry,
  IMPERIAL_TORQUE_STANDARD_REF,
  METRIC_TORQUE_STANDARD_REF,
  parseIso286Query,
  resolveMetricProofStress,
  type SteamTableRow,
  VALVE_CV_STANDARD_REF,
} from "../calculators/mechanical/index.js";
import { dec } from "../math/decimal.js";

const MINI_STEAM_ROWS: readonly SteamTableRow[] = [
  {
    tempC: "99.61",
    pressureBar: "1.00",
    vfM3Kg: "0.001043",
    vgM3Kg: "1.694",
    hfKjKg: "417.50",
    hgKjKg: "2674.95",
    hfgKjKg: "2257.45",
    sfKjKgK: "1.3028",
    sgKjKgK: "7.3589",
  },
  {
    tempC: "100.00",
    pressureBar: "1.0142",
    vfM3Kg: "0.001043",
    vgM3Kg: "1.672",
    hfKjKg: "419.17",
    hgKjKg: "2675.57",
    hfgKjKg: "2256.40",
    sfKjKgK: "1.3072",
    sgKjKgK: "7.3541",
  },
  {
    tempC: "179.89",
    pressureBar: "10.00",
    vfM3Kg: "0.001127",
    vgM3Kg: "0.1944",
    hfKjKg: "762.52",
    hgKjKg: "2777.12",
    hfgKjKg: "2014.60",
    sfKjKgK: "2.1381",
    sgKjKgK: "6.5850",
  },
  {
    tempC: "311.00",
    pressureBar: "100.00",
    vfM3Kg: "0.001453",
    vgM3Kg: "0.01803",
    hfKjKg: "1408.08",
    hgKjKg: "2725.49",
    hfgKjKg: "1317.41",
    sfKjKgK: "3.3606",
    sgKjKgK: "5.6229",
  },
  {
    tempC: "370.00",
    pressureBar: "210.44",
    vfM3Kg: "0.002216",
    vgM3Kg: "0.004954",
    hfKjKg: "1890.70",
    hgKjKg: "2334.50",
    hfgKjKg: "443.80",
    sfKjKgK: "4.1112",
    sgKjKgK: "4.8012",
  },
];

describe("MOD-03 mechanical engineering calculators", () => {
  it("derives exact ASME B36.10M pipe geometry for NPS 4 Sch 40 and Sch 80", () => {
    const sch40 = derivePipeGeometry("114.3", "6.02");
    expect(sch40.idMmFormatted).toBe("102.26");
    expect(Number(sch40.carbonSteelMassFormatted)).toBeCloseTo(16.08, 2);

    const sch80 = derivePipeGeometry("114.3", "8.56");
    expect(sch80.idMmFormatted).toBe("97.18");
    expect(Number(sch80.carbonSteelMassFormatted)).toBeCloseTo(22.32, 2);
  });

  it("matches official ISO 286-1/2 golden fits and rejects out-of-range diameters", () => {
    // Ø50 H7/g6: H7 (+25 / 0), g6 (-9 / -25) => Clearance +9 to +50 µm
    const clearance = calculateIso286Fit("50", "H7", "g6");
    expect(clearance.ok).toBe(true);
    if (!clearance.ok) return;
    expect(clearance.hole.upperUmFormatted).toBe("+25");
    expect(clearance.hole.lowerUmFormatted).toBe("0");
    expect(clearance.shaft.upperUmFormatted).toBe("-9");
    expect(clearance.shaft.lowerUmFormatted).toBe("-25");
    expect(clearance.minClearanceFormatted).toBe("+9");
    expect(clearance.maxClearanceFormatted).toBe("+50");
    expect(clearance.classification).toBe("clearance");

    // Ø50 H7/p6: Interference -42 to -1 µm
    const interference = calculateIso286Fit("50", "H7", "p6");
    expect(interference.ok).toBe(true);
    if (!interference.ok) return;
    expect(interference.minClearanceFormatted).toBe("-42");
    expect(interference.maxClearanceFormatted).toBe("-1");
    expect(interference.classification).toBe("interference");

    // Ø20 H7/k6: Transition -15 to +19 µm
    const transition = calculateIso286Fit("20", "H7", "k6");
    expect(transition.ok).toBe(true);
    if (!transition.ok) return;
    expect(transition.minClearanceFormatted).toBe("-15");
    expect(transition.maxClearanceFormatted).toBe("+19");
    expect(transition.classification).toBe("transition");

    // Ø30 JS7/js6: symmetric ±IT/2 transition (-17 to +17 µm)
    const sym = calculateIso286Fit("30", "JS7", "js6");
    expect(sym.ok).toBe(true);
    if (!sym.ok) return;
    expect(sym.hole.upperUmFormatted).toBe("+10.5");
    expect(sym.hole.lowerUmFormatted).toBe("-10.5");
    expect(sym.shaft.upperUmFormatted).toBe("+6.5");
    expect(sym.shaft.lowerUmFormatted).toBe("-6.5");
    expect(sym.minClearanceFormatted).toBe("-17");
    expect(sym.maxClearanceFormatted).toBe("+17");
    expect(sym.classification).toBe("transition");

    // Ø100 H7/s6: interference (-93 to -36 µm)
    const heavyPress = calculateIso286Fit("100", "H7", "s6");
    expect(heavyPress.ok).toBe(true);
    if (!heavyPress.ok) return;
    expect(heavyPress.hole.upperUmFormatted).toBe("+35");
    expect(heavyPress.hole.lowerUmFormatted).toBe("0");
    expect(heavyPress.shaft.upperUmFormatted).toBe("+93");
    expect(heavyPress.shaft.lowerUmFormatted).toBe("+71");
    expect(heavyPress.minClearanceFormatted).toBe("-93");
    expect(heavyPress.maxClearanceFormatted).toBe("-36");
    expect(heavyPress.classification).toBe("interference");

    // Ø12 H7/m6: transition (-18 to +11 µm)
    const mFit = calculateIso286Fit("12", "H7", "m6");
    expect(mFit.ok).toBe(true);
    if (!mFit.ok) return;
    expect(mFit.hole.upperUmFormatted).toBe("+18");
    expect(mFit.hole.lowerUmFormatted).toBe("0");
    expect(mFit.shaft.upperUmFormatted).toBe("+18");
    expect(mFit.shaft.lowerUmFormatted).toBe("+7");
    expect(mFit.minClearanceFormatted).toBe("-18");
    expect(mFit.maxClearanceFormatted).toBe("+11");
    expect(mFit.classification).toBe("transition");

    // Strict range rejection (> 1 to 500 mm)
    expect(calculateIso286Fit("0.5", "H7", "g6").ok).toBe(false);
    expect(calculateIso286Fit("1", "H7", "g6").ok).toBe(false);
    expect(calculateIso286Fit("600", "H7", "g6").ok).toBe(false);

    // Bilingual query parser
    expect(parseIso286Query("۵۰ H7/g6")).toEqual({ nominal: "50", hole: "H7", shaft: "g6" });
    expect(parseIso286Query("Ø20 mm H7/k6")).toEqual({ nominal: "20", hole: "H7", shaft: "k6" });
  });

  it("computes Crane TP-410 laminar 64/Re, Colebrook–White turbulent friction, and exact Cv/Kv", () => {
    const laminar = calculateDarcyWeisbach({
      flowM3PerH: "0.5",
      idMm: "50",
      lengthM: "10",
      roughnessMm: "0.045",
      densityKgM3: "900",
      dynamicViscosityCp: "50",
    });
    expect(laminar.ok).toBe(true);
    if (!laminar.ok) return;
    expect(laminar.regime).toBe("laminar");
    const expectedF = dec("64").div(laminar.reynolds);
    expect(laminar.frictionFactor.minus(expectedF).abs().lt("1e-12")).toBe(true);

    const turbulent = calculateDarcyWeisbach({
      flowM3PerH: "50",
      idMm: "102.26",
      lengthM: "100",
      roughnessMm: "0.045",
      densityKgM3: "998.2",
      dynamicViscosityCp: "1.002",
    });
    expect(turbulent.ok).toBe(true);
    if (!turbulent.ok) return;
    expect(turbulent.regime).toBe("turbulent");
    expect(Number(turbulent.frictionFactorFormatted)).toBeGreaterThan(0.017);
    expect(Number(turbulent.frictionFactorFormatted)).toBeLessThan(0.022);
    expect(turbulent.pressureDropBar.gt(0)).toBe(true);

    // Exact Cv / Kv ratio
    expect(Number(CV_PER_KV.toString())).toBeCloseTo(1.156099, 5);
    const valve = calculateValveCvKv({
      mode: "cv-kv",
      flowM3PerH: "40",
      deltaPBar: "1.0",
      specificGravity: "1.0",
    });
    expect(valve.ok).toBe(true);
    if (!valve.ok) return;
    expect(valve.kvFormatted).toBe("40.000");
    expect(Number(valve.cvFormatted)).toBeCloseTo(46.244, 2);
  });

  it("matches official IAPWS-IF97 Region 4 Table 35 verification points and rejects supercritical inputs", () => {
    const p300 = calculateIapwsSaturationPressureMpa(dec("300"));
    expect(p300).not.toBeNull();
    expect(Number(p300?.toString())).toBeCloseTo(0.00353658941, 10);

    const p100c = calculateIapwsSaturationPressureMpa(dec("373.15"));
    expect(p100c).not.toBeNull();
    expect(Number(p100c?.toString())).toBeCloseTo(0.1014179779, 8);

    const t10mpa = calculateIapwsSaturationTempK(dec("10"));
    expect(t10mpa).not.toBeNull();
    expect(Number(t10mpa?.toString())).toBeCloseTo(584.149488, 5);

    const steam10 = calculateSaturatedSteam("pressure", "10", MINI_STEAM_ROWS, "1");
    expect(steam10.ok).toBe(true);
    if (!steam10.ok) return;
    expect(steam10.tempCFormatted).toBe("179.89");
    expect(steam10.hfFormatted).toBe("762.52");
    expect(steam10.hfgFormatted).toBe("2014.60");
    expect(steam10.propertiesInterpolated).toBe(false);

    // Quality x = 0.5 halves latent contribution
    const wet = calculateSaturatedSteam("pressure", "10", MINI_STEAM_ROWS, "0.5");
    expect(wet.ok).toBe(true);
    if (!wet.ok) return;
    expect(Number(wet.hMixFormatted)).toBeCloseTo(762.52 + 0.5 * 2014.6, 0);

    // Out-of-range rejection above anchor bounds & critical point with consistent validRangeLabel
    const oor215 = calculateSaturatedSteam("pressure", "215", MINI_STEAM_ROWS);
    const oor250 = calculateSaturatedSteam("pressure", "250", MINI_STEAM_ROWS);
    expect(oor215.ok).toBe(false);
    expect(oor250.ok).toBe(false);
    if (!oor215.ok && !oor250.ok) {
      expect(oor215.validRangeLabel).toBe(oor250.validRangeLabel);
    }
    expect(calculateSaturatedSteam("temperature", "400", MINI_STEAM_ROWS).ok).toBe(false);

    // QA-52: Simultaneous invalid T/P + invalid dryness fraction x reports BOTH independently
    const dualErr = calculateSaturatedSteam("temperature", "10415", MINI_STEAM_ROWS, "14111");
    expect(dualErr.ok).toBe(false);
    if (!dualErr.ok) {
      expect(dualErr.valueError).toBe("out-of-range");
      expect(dualErr.qualityError).toBe("invalid-quality");
    }

    // QA-44: Split standardRefs are test-verified with exact publishers
    for (const ref of [
      DARCY_STANDARD_REF,
      VALVE_CV_STANDARD_REF,
      METRIC_TORQUE_STANDARD_REF,
      IMPERIAL_TORQUE_STANDARD_REF,
    ]) {
      expect(ref.verifiedByTest).toBe(true);
    }
    expect(DARCY_STANDARD_REF.publisher).toBe("CRANE");
    expect(VALVE_CV_STANDARD_REF.publisher).toBe("IEC");
    expect(METRIC_TORQUE_STANDARD_REF.publisher).toBe("ISO");
    expect(IMPERIAL_TORQUE_STANDARD_REF.publisher).toBe("ASME");
  });

  it("calculates VDI 2230 / ISO 898-1 bolt preload and torque including Class 8.8 > M16 step-up", () => {
    const class88 = {
      propertyClass: "8.8",
      proofStressMpa: "580",
      yieldStrengthMpa: "640",
      tensileStrengthMpa: "800",
      proofStressOver16Mpa: "600",
      yieldOver16Mpa: "660",
      utsOver16Mpa: "830",
      note: { en: "", fa: "" },
    };

    expect(resolveMetricProofStress(class88, "16")).toBe("580");
    expect(resolveMetricProofStress(class88, "20")).toBe("600");

    const m16 = calculateBoltTorque({
      diameterMm: "16",
      stressAreaMm2: "157",
      proofStressMpa: resolveMetricProofStress(class88, "16"),
      utilizationPct: "75",
      nutFactorK: "0.20",
    });
    expect(m16.ok).toBe(true);
    if (!m16.ok) return;
    // F = 0.75 * 580 * 157 = 68295 N = 68.30 kN; T = 0.20 * 68295 * 0.016 = 218.544 N·m
    expect(m16.preloadKnFormatted).toBe("68.30");
    expect(m16.torqueNmFormatted).toBe("218.5");

    // M20 8.8 > M16 step-up: As = 245, Sp = 600 => Fp = 110.25 kN, T = 441.0 N·m
    const m20 = calculateBoltTorque({
      diameterMm: "20",
      stressAreaMm2: "245",
      proofStressMpa: resolveMetricProofStress(class88, "20"),
      utilizationPct: "75",
      nutFactorK: "0.20",
    });
    expect(m20.ok).toBe(true);
    if (!m20.ok) return;
    expect(m20.preloadKnFormatted).toBe("110.25");
    expect(m20.torqueNmFormatted).toBe("441.0");

    expect(
      calculateBoltTorque({
        diameterMm: "16",
        stressAreaMm2: "157",
        proofStressMpa: "580",
        utilizationPct: "120",
        nutFactorK: "0.20",
      }).ok,
    ).toBe(false);
  });
});
