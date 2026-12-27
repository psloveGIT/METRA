import { describe, expect, it } from "vitest";
import {
  API_598_REF,
  API_VALVE_DESIGN_REF,
  FASTENERS_REF,
  FITTINGS_B169_REF,
  FLANGES_REF,
  findFlangeByNpsAndClass,
  findGasketByNpsAndClass,
  findPipeByNpsOrDn,
  findProfileByDesignation,
  findTubeGauge,
  IMPERIAL_STUDS_REF,
  METRIC_FASTENERS_REF,
  PIPES_REF,
  PROFILES_REF,
  STEAM_REF,
  TUBE_GAUGES_REF,
  VALIDATED_API598_DURATIONS,
  VALIDATED_API598_LEAKAGE,
  VALIDATED_FITTINGS,
  VALIDATED_FLANGES,
  VALIDATED_GASKETS,
  VALIDATED_IMPERIAL_STUDS,
  VALIDATED_METRIC_FASTENERS,
  VALIDATED_PIPES,
  VALIDATED_PROFILES,
  VALIDATED_PROPERTY_CLASSES,
  VALIDATED_STEAM_ROWS,
  VALIDATED_TUBE_GAUGES,
  VALVES_REF,
} from "../datasets/mechanical/index.js";
import { LAZY_DATASET_IDS } from "../index.js";

describe("MOD-03 mechanical standards datasets", () => {
  it("registers mechanical-catalog as a lazy dataset with verified standardRefs", () => {
    expect(LAZY_DATASET_IDS).toContain("mechanical-catalog");
    for (const ref of [
      PIPES_REF,
      TUBE_GAUGES_REF,
      FLANGES_REF,
      FITTINGS_B169_REF,
      VALVES_REF,
      API_598_REF,
      API_VALVE_DESIGN_REF,
      PROFILES_REF,
      FASTENERS_REF,
      METRIC_FASTENERS_REF,
      IMPERIAL_STUDS_REF,
      STEAM_REF,
    ]) {
      expect(ref.verifiedByTest).toBe(true);
    }
  });

  it("matches golden ASME, BWG, API 598, EN 10365, ISO 898-1, and IAPWS-IF97 values", () => {
    expect(VALIDATED_PIPES.length).toBeGreaterThanOrEqual(18);
    expect(VALIDATED_PROFILES.length).toBeGreaterThanOrEqual(36);
    expect(VALIDATED_STEAM_ROWS.length).toBeGreaterThanOrEqual(35);
    expect(VALIDATED_TUBE_GAUGES.length).toBe(15);
    expect(VALIDATED_FLANGES.length).toBeGreaterThanOrEqual(40);
    expect(VALIDATED_METRIC_FASTENERS.length).toBe(13);
    expect(VALIDATED_IMPERIAL_STUDS.length).toBe(13);

    // ASME B36.10M / B36.19M NPS 4"
    const p4 = findPipeByNpsOrDn('4"');
    expect(p4?.odMm).toBe("114.3");
    expect(p4?.schedulesMm["40"]).toBe("6.02");
    expect(p4?.schedulesMm["80"]).toBe("8.56");
    // B36.19M omits 40S/80S above NPS 12"
    const p14 = findPipeByNpsOrDn("DN350");
    expect(p14?.schedulesMm["40S"]).toBeUndefined();
    expect(p14?.schedulesMm["80S"]).toBeUndefined();

    // BWG 16 = 1.651 mm
    expect(findTubeGauge(16)?.bwgMm).toBe("1.651");

    // ASME B16.5-2020 NPS 4" Class 150/300/600 (OD & tf excl. RF)
    expect(findFlangeByNpsAndClass('4"', 150)?.odMm).toBe("230");
    expect(findFlangeByNpsAndClass('4"', 150)?.thicknessMm).toBe("22.3");
    expect(findFlangeByNpsAndClass('4"', 300)?.odMm).toBe("255");
    expect(findFlangeByNpsAndClass('4"', 300)?.thicknessMm).toBe("30.2");
    expect(findFlangeByNpsAndClass('4"', 600)?.odMm).toBe("275");
    expect(findFlangeByNpsAndClass('4"', 600)?.thicknessMm).toBe("38.1");

    // ASME B16.9 NPS 3/4" & 4" elbows; < 1" SR omitted
    expect(VALIDATED_FITTINGS.find((f) => f.dn === 20)?.elbow90LrMm).toBe("29");
    expect(VALIDATED_FITTINGS.find((f) => f.dn === 20)?.elbow45LrMm).toBe("11");
    expect(VALIDATED_FITTINGS.find((f) => f.dn === 100)?.elbow90LrMm).toBe("152");
    expect(VALIDATED_FITTINGS.find((f) => f.dn === 15)?.elbow90SrMm).toBeNull();

    // ASME B16.20 spiral-wound gasket corrections & 100% completeness across Classes 150-1500
    expect(VALIDATED_GASKETS.length).toBe(VALIDATED_FLANGES.length);
    for (const flange of VALIDATED_FLANGES) {
      const gasket = findGasketByNpsAndClass(flange.dn, flange.pressureClass);
      expect(gasket, `Missing B16.20 gasket for ${flange.id}`).toBeDefined();
      if (!gasket) continue;
      // Physical bolt-circle clearance check: centering ring OD < BCD - boltHole/2
      expect(Number(gasket.swCenteringRingOdMm)).toBeLessThan(
        Number(flange.bcdMm) - Number(flange.boltHoleMm) / 2,
      );
      if (flange.pressureClass === 1500) {
        expect(gasket.rfNonmetallicOdMm).toBeNull();
        expect(gasket.rfNonmetallicIdMm).toBeNull();
      }
    }
    expect(findGasketByNpsAndClass(15, 150)?.swCenteringRingOdMm).toBe("47.8");
    expect(findGasketByNpsAndClass(15, 150)?.swInnerRingIdMm).toBe("14.2");
    expect(findGasketByNpsAndClass(25, 150)?.swInnerRingIdMm).toBe("26.9");
    expect(findGasketByNpsAndClass(25, 300)?.swInnerRingIdMm).toBe("26.9");
    expect(findGasketByNpsAndClass(400, 150)?.swSealingOdMm).toBe("463.6");
    expect(findGasketByNpsAndClass(400, 150)?.swInnerRingIdMm).toBe("400.1");
    expect(findGasketByNpsAndClass(400, 300)?.swSealingOdMm).toBe("463.6");
    expect(findGasketByNpsAndClass(400, 300)?.swInnerRingIdMm).toBe("400.1");
    expect(findGasketByNpsAndClass(100, 900)?.swCenteringRingOdMm).toBe("206.4");
    expect(findGasketByNpsAndClass(100, 900)?.swInnerRingIdMm).toBe("102.6");
    expect(findGasketByNpsAndClass(100, 1500)?.swCenteringRingOdMm).toBe("209.6");
    expect(findGasketByNpsAndClass(100, 1500)?.swInnerRingIdMm).toBe("97.8");
    expect(findGasketByNpsAndClass(300, 1500)?.swCenteringRingOdMm).toBe("520.7");
    expect(findGasketByNpsAndClass(300, 1500)?.swInnerRingIdMm).toBe("289.1");

    // ISO 898-1 Class 8.8 > M16 step-up & 1-3/8" 8-UN stress area
    const c88 = VALIDATED_PROPERTY_CLASSES.find((c) => c.propertyClass === "8.8");
    expect(c88?.proofStressOver16Mpa).toBe("600");
    expect(VALIDATED_IMPERIAL_STUDS.find((s) => s.sizeIn === '1-3/8"')?.stressAreaMm2).toBe(
      "795.5",
    );

    // API 598 test durations & leakage
    expect(VALIDATED_API598_DURATIONS[0]?.shellSeconds).toBe(15);
    expect(VALIDATED_API598_LEAKAGE[0]?.resilientLiquidDrops).toBe(0);

    // EN 10365 IPE 200 & HEB 200
    expect(findProfileByDesignation("IPE 200")?.massKgPerM).toBe("22.4");
    expect(findProfileByDesignation("HEB 200")?.massKgPerM).toBe("61.3");

    // Steam 10 bar exact coordinate
    expect(VALIDATED_STEAM_ROWS.find((r) => r.pressureBar === "10.00")?.tempC).toBe("179.89");
  });
});
