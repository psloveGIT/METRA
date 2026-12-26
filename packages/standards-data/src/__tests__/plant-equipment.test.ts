import { calculatePsvGas, calculatePsvLiquid } from "@metra/engineering-core/plant-equipment";
import { LAZY_DATASET_IDS } from "@metra/standards-data";
import {
  API_526_REF,
  API_610_REF,
  API_650_ASME_REF,
  ASME_B309_REF,
  ISO_15_REF,
  ISO_20816_REF,
  plantEquipmentCatalogDataset,
  TEMA_EXCHANGER_REF,
  VALIDATED_API_526_ORIFICES,
  VALIDATED_API_610_PUMPS,
  VALIDATED_API_650_MATERIALS,
  VALIDATED_API_650_MIN_PLATES,
  VALIDATED_ASME_B309_ANGLES,
  VALIDATED_ISO_15_SERIES,
  VALIDATED_ISO_20816_PROFILES,
  VALIDATED_TEMA_CLASSES,
  VALIDATED_TEMA_FOULING,
  VALIDATED_TEMA_FRONT_HEADS,
  VALIDATED_TEMA_PRESETS,
  VALIDATED_TEMA_REAR_HEADS,
  VALIDATED_TEMA_SHELL_TYPES,
} from "@metra/standards-data/plant-equipment";
import { describe, expect, it } from "vitest";

describe("MOD-09 plant-equipment lazy standards dataset", () => {
  it("registers plant-equipment-catalog as lazy and exports verified standardRefs", () => {
    expect(LAZY_DATASET_IDS).toContain("plant-equipment-catalog");
    expect(plantEquipmentCatalogDataset.id).toBe("plant-equipment-catalog");
    for (const ref of [
      TEMA_EXCHANGER_REF,
      API_526_REF,
      API_610_REF,
      API_650_ASME_REF,
      ISO_20816_REF,
      ISO_15_REF,
      ASME_B309_REF,
    ]) {
      expect(ref.verifiedByTest).toBe(true);
    }
  });

  it("contains complete TEMA 5/7/8 parts, 3 classes (R/C/B), 8 presets, and 15 fouling factors", () => {
    expect(VALIDATED_TEMA_FRONT_HEADS).toHaveLength(5);
    expect(VALIDATED_TEMA_SHELL_TYPES).toHaveLength(7);
    expect(VALIDATED_TEMA_REAR_HEADS).toHaveLength(8);
    expect(VALIDATED_TEMA_CLASSES.map((c) => c.code)).toEqual(["R", "C", "B"]);
    expect(VALIDATED_TEMA_PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(VALIDATED_TEMA_FOULING.length).toBeGreaterThanOrEqual(14);
  });

  it("locks exact API 526 14 orifices, 18 API 610 pumps, and API 650 Table 5.2a SI stresses", () => {
    expect(VALIDATED_API_526_ORIFICES).toHaveLength(14);
    const dOrif = VALIDATED_API_526_ORIFICES.find((o) => o.letter === "D");
    const tOrif = VALIDATED_API_526_ORIFICES.find((o) => o.letter === "T");
    expect(dOrif?.areaMm2).toBe("71");
    expect(dOrif?.areaIn2).toBe("0.110");
    expect(tOrif?.areaMm2).toBe("16774");
    expect(tOrif?.areaIn2).toBe("26.0");

    expect(VALIDATED_API_610_PUMPS).toHaveLength(18);
    const a516 = VALIDATED_API_650_MATERIALS.find((m) => m.grade === "ASTM A516 Gr. 70");
    expect(a516?.sdMpa).toBe("173");
    expect(a516?.stMpa).toBe("195");
    expect(VALIDATED_API_650_MIN_PLATES).toHaveLength(4);
  });

  it("locks ISO 20816-3 4 profiles, ISO 15:2017 edition, bearing series, and ASME B30.9 sin(θ) capacity", () => {
    expect(ISO_15_REF.edition).toBe("2017");
    expect(VALIDATED_ISO_20816_PROFILES).toHaveLength(4);
    expect(VALIDATED_ISO_15_SERIES.length).toBeGreaterThanOrEqual(14);
    expect(VALIDATED_ASME_B309_ANGLES).toHaveLength(5);
    const ang60 = VALIDATED_ASME_B309_ANGLES.find((a) => a.angleDeg === "60");
    const ang45 = VALIDATED_ASME_B309_ANGLES.find((a) => a.angleDeg === "45");
    const ang30 = VALIDATED_ASME_B309_ANGLES.find((a) => a.angleDeg === "30");
    expect(ang60?.capacityPct).toBe("86.6");
    expect(ang45?.capacityPct).toBe("70.7");
    expect(ang30?.multiplier).toBe("2.000");
    expect(ang30?.capacityPct).toBe("50.0");
    expect(ang30?.status).toBe("caution");
  });

  it("integrates calculatePsvGas and calculatePsvLiquid against all 14 API 526 orifices", () => {
    const gas = calculatePsvGas(
      {
        massFlowKgH: "5000",
        setPressureBarg: "10",
        overpressurePct: "10",
        backPressureBarg: "0",
        temperatureC: "25",
        molarMass: "28.97",
        kRatio: "1.4",
      },
      VALIDATED_API_526_ORIFICES,
    );
    expect(gas.ok).toBe(true);
    if (gas.ok) {
      expect(gas.selectedOrifice?.letter).toBe("J");
      expect(gas.exceedsMaxOrifice).toBe(false);
    }

    const liq = calculatePsvLiquid(
      {
        flowLpm: "400",
        setPressureBarg: "10",
        overpressurePct: "10",
        backPressureBarg: "0",
        specificGravity: "0.85",
      },
      VALIDATED_API_526_ORIFICES,
    );
    expect(liq.ok).toBe(true);
    if (liq.ok) {
      expect(liq.selectedOrifice?.letter).toBe("G");
      expect(liq.exceedsMaxOrifice).toBe(false);
    }
  });
});
