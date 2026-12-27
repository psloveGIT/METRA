import {
  CABLING_STANDARD_REF,
  CAPACITOR_IEC_REF,
  calculateEarthingPe,
  calculateElectricalPower,
  calculatePfCorrection,
  EIA96_STANDARD_REF,
  evaluateTransformerParallel,
  PF_CORRECTION_STANDARD_REF,
  RESISTOR_STANDARD_REF,
} from "@metra/engineering-core/electrical";
import { describe, expect, it } from "vitest";

describe("MOD-05 Electrical Calculators", () => {
  it("computes 3-phase motor current (30 kW, 400 V, cosφ=0.85, η=93% ≈ 54.82 A)", () => {
    const res = calculateElectricalPower({
      system: "3ph",
      solveFor: "current",
      voltageV: "400",
      powerKw: "30",
      powerFactor: "0.85",
      efficiencyPct: "93",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.currentA.toNumber()).toBeCloseTo(54.78, 1);
    expect(res.activePowerKw.toNumber()).toBeCloseTo(32.26, 2);
  });

  it("computes PF correction capacitor bank (100 kW, 0.75 -> 0.95 = 55.32 kVAR)", () => {
    const res = calculatePfCorrection({
      activePowerKw: "100",
      currentPf: "0.75",
      targetPf: "0.95",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.qcKvar.toNumber()).toBeCloseTo(55.32, 1);
  });

  it("calculates PE conductor sizing (Table 54.2 vs adiabatic)", () => {
    const res = calculateEarthingPe({
      phaseSizeMm2: "50",
      faultCurrentKa: "10",
      clearingTimeS: "0.4",
      kFactor: "115",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.table542MinMm2.toNumber()).toBe(25);
    expect(res.adiabaticMinMm2?.toNumber()).toBeCloseTo(55.0, 1);
    expect(res.recommendedStandardMm2).toBe("70");
  });

  it("scales PE Table 54.2 by k1/k2 for dissimilar materials (IEC 60364-5-54 Cl. 543.1.1)", () => {
    const res = calculateEarthingPe({
      phaseSizeMm2: "50",
      phaseKFactor: "143",
      kFactor: "52",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.dissimilarMaterial).toBe(true);
    expect(res.table542MinMm2.toNumber()).toBeCloseTo(68.75, 4);
    expect(res.recommendedStandardMm2).toBe("70");
  });

  it("evaluates 3-state IEC 60076-1 transformer paralleling compatibility", () => {
    expect(
      evaluateTransformerParallel(
        { code: "Dyn11", clockNumber: 11, parallelGroup: "III" },
        { code: "Dyn11", clockNumber: 11, parallelGroup: "III" },
      ).verdict,
    ).toBe("direct");

    const cyclic = evaluateTransformerParallel(
      { code: "Dyn5", clockNumber: 5, parallelGroup: "IV" },
      { code: "Yd1", clockNumber: 1, parallelGroup: "IV" },
    );
    expect(cyclic.verdict).toBe("conditional-cyclic");
    expect(cyclic.directAllowed).toBe(false);
    expect(cyclic.tone).toBe("warning");

    expect(
      evaluateTransformerParallel(
        { code: "Dyn11", clockNumber: 11, parallelGroup: "III" },
        { code: "Yd1", clockNumber: 1, parallelGroup: "IV" },
      ).verdict,
    ).toBe("conditional-swap");

    expect(
      evaluateTransformerParallel(
        { code: "Yyn0", clockNumber: 0, parallelGroup: "I" },
        { code: "Dyn11", clockNumber: 11, parallelGroup: "III" },
      ).verdict,
    ).toBe("incompatible");
  });

  it("solves DC shaft output power (P_shaft = P_in × η) and uses IEEE Std 141 for PF correction", () => {
    const dc = calculateElectricalPower({
      system: "dc",
      solveFor: "power",
      voltageV: "400",
      currentA: "55",
      efficiencyPct: "93",
    });
    expect(dc.ok).toBe(true);
    if (dc.ok) {
      expect(dc.activePowerFormatted).toBe("22.00");
      expect(dc.shaftPowerFormatted).toBe("20.46");
      expect(dc.reactivePowerFormatted).toBe("0.00");
    }

    expect(PF_CORRECTION_STANDARD_REF.publisher).toBe("IEEE");
    expect(PF_CORRECTION_STANDARD_REF.standard).toBe("IEEE Std 141");
    expect(CAPACITOR_IEC_REF.publisher).toBe("IEC");
    expect(CAPACITOR_IEC_REF.standard).toBe("IEC 60831-1");
    expect(CABLING_STANDARD_REF.standard).not.toContain("60364-5-54");
    expect(RESISTOR_STANDARD_REF.standard).toBe("IEC 60062");
    expect(EIA96_STANDARD_REF.publisher).toBe("EIA");
    expect(EIA96_STANDARD_REF.standard).toBe("EIA-96");
  });
});
