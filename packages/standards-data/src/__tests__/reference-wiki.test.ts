import { LAZY_DATASET_IDS } from "@metra/standards-data";
import {
  DRILL_REF,
  GDT_REF,
  GLOSSARY_REF,
  NDT_REF,
  VALIDATED_FILLER_METALS,
  VALIDATED_GDT_CHARACTERISTICS,
  VALIDATED_GDT_MODIFIERS,
  VALIDATED_GLOSSARY,
  VALIDATED_ISO9712_LEVELS,
  VALIDATED_METRIC_DRILLS,
  VALIDATED_NDT_METHODS,
  VALIDATED_UNC_DRILLS,
  VALIDATED_WELD_SYMBOLS,
  WELDING_REF,
} from "@metra/standards-data/reference-wiki";
import { describe, expect, it } from "vitest";

describe("MOD-07 Reference Wiki Lazy Datasets", () => {
  it("registers reference-wiki-catalog in LAZY_DATASET_IDS with verifiedByTest refs", () => {
    expect(LAZY_DATASET_IDS).toContain("reference-wiki-catalog");
    for (const ref of [WELDING_REF, NDT_REF, GDT_REF, DRILL_REF, GLOSSARY_REF]) {
      expect(ref.verifiedByTest).toBe(true);
    }
  });

  it("contains complete Zod-validated GD&T, NDT, Welding, Drill & Glossary catalogs", () => {
    expect(VALIDATED_GDT_CHARACTERISTICS.length).toBe(14);
    expect(VALIDATED_GDT_MODIFIERS.length).toBe(3);
    expect(VALIDATED_NDT_METHODS.length).toBe(6);
    expect(VALIDATED_ISO9712_LEVELS.length).toBe(3);
    expect(VALIDATED_WELD_SYMBOLS.length).toBe(14);
    expect(VALIDATED_FILLER_METALS.length).toBe(14);
    expect(VALIDATED_METRIC_DRILLS.length).toBe(16);
    expect(VALIDATED_UNC_DRILLS.length).toBe(12);
    expect(VALIDATED_GLOSSARY.length).toBeGreaterThanOrEqual(35);

    expect(WELDING_REF.standard).toContain("A5.14");
    expect(WELDING_REF.standard).toContain("A5.18");
    expect(VALIDATED_FILLER_METALS.some((f) => f.code === "E9018-B91")).toBe(true);
    for (const wireCode of ["ER308L", "ER309L", "ER316L", "ERNiCrMo-3"]) {
      const wire = VALIDATED_FILLER_METALS.find((f) => f.code === wireCode);
      expect(wire?.tensileIsTypical, `${wireCode} tensileIsTypical`).toBe(true);
    }
  });
});
