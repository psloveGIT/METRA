import {
  thermocoupleMvToTemp,
  thermocoupleTempToMv,
} from "@metra/engineering-core/instrumentation";
import { LAZY_DATASET_IDS } from "@metra/standards-data";
import {
  ATEX_REF,
  ENCLOSURE_REF,
  findAtexProtection,
  findThermocoupleSpec,
  HAZLOC_REF,
  RTD_REF,
  TAGS_REF,
  TC_REF,
  VALIDATED_ATEX_CATEGORIES,
  VALIDATED_ATEX_PROTECTIONS,
  VALIDATED_IK_RATINGS,
  VALIDATED_IP_FIRST,
  VALIDATED_IP_SECOND,
  VALIDATED_ISA51_LETTERS,
  VALIDATED_KKS_EQUIPMENT,
  VALIDATED_KKS_SYSTEMS,
  VALIDATED_NEMA_MATRIX,
  VALIDATED_RTD_CLASSES,
  VALIDATED_RTD_ROWS,
  VALIDATED_SIL_LEVELS,
  VALIDATED_THERMOCOUPLES,
} from "@metra/standards-data/instrumentation";
import { describe, expect, it } from "vitest";

describe("MOD-04 Instrumentation Lazy Datasets & ITS-90 Golden Checks", () => {
  it("registers instrumentation-catalog in LAZY_DATASET_IDS", () => {
    expect(LAZY_DATASET_IDS).toContain("instrumentation-catalog");
  });

  it("exports verifiedByTest standard references", () => {
    for (const ref of [RTD_REF, TC_REF, ENCLOSURE_REF, HAZLOC_REF, ATEX_REF, TAGS_REF]) {
      expect(ref.verifiedByTest).toBe(true);
    }
  });

  it("contains complete Zod-validated datasets", () => {
    expect(VALIDATED_RTD_CLASSES.length).toBe(4);
    expect(VALIDATED_RTD_ROWS.length).toBeGreaterThanOrEqual(10);
    expect(VALIDATED_THERMOCOUPLES.map((t) => t.type)).toEqual([
      "K",
      "J",
      "T",
      "E",
      "N",
      "S",
      "R",
      "B",
    ]);
    expect(VALIDATED_IP_FIRST.length).toBe(8);
    expect(VALIDATED_IP_SECOND.length).toBe(12);
    expect(VALIDATED_IK_RATINGS.length).toBe(11);
    expect(VALIDATED_NEMA_MATRIX.length).toBe(13);
    expect(VALIDATED_ATEX_CATEGORIES.length).toBe(6);
    expect(VALIDATED_ATEX_PROTECTIONS.length).toBeGreaterThanOrEqual(10);
    expect(VALIDATED_ISA51_LETTERS.length).toBeGreaterThanOrEqual(20);
    expect(VALIDATED_KKS_SYSTEMS.length).toBeGreaterThanOrEqual(10);
    expect(VALIDATED_KKS_EQUIPMENT.length).toBeGreaterThanOrEqual(10);
    expect(VALIDATED_SIL_LEVELS.length).toBe(4);
  });

  it("matches official NIST ITS-90 reference points within 0.003 mV / 0.01 °C across all 8 types", () => {
    const anchors = [
      ["K", 0, 0.0],
      ["K", 100, 4.096],
      ["K", 400, 16.397],
      ["K", 1000, 41.276],
      ["J", 0, 0.0],
      ["J", 200, 10.779],
      ["J", 600, 33.102],
      ["T", 0, 0.0],
      ["T", 100, 4.279],
      ["T", 300, 14.862],
      ["E", 0, 0.0],
      ["E", 300, 21.036],
      ["E", 800, 61.017],
      ["N", 0, 0.0],
      ["N", 500, 16.748],
      ["N", 1000, 36.256],
      ["S", 0, 0.0],
      ["S", 600, 5.239],
      ["S", 1200, 11.951],
      ["R", 0, 0.0],
      ["R", 600, 5.583],
      ["R", 1200, 13.228],
      ["B", 600, 1.792],
      ["B", 1000, 4.834],
      ["B", 1500, 10.099],
    ] as const;

    for (const [type, tempC, expectedMv] of anchors) {
      const spec = findThermocoupleSpec(type);
      expect(spec).toBeDefined();
      if (!spec) continue;

      const fwd = thermocoupleTempToMv(spec, tempC, "0");
      expect(fwd.ok).toBe(true);
      if (!fwd.ok) continue;
      expect(Math.abs(fwd.hotMv.toNumber() - expectedMv)).toBeLessThan(0.003);

      const inv = thermocoupleMvToTemp(spec, fwd.hotMv.toString(), "0");
      expect(inv.ok).toBe(true);
      if (!inv.ok) continue;
      expect(Math.abs(inv.hotTempC.toNumber() - tempC)).toBeLessThan(0.01);
    }
  });

  it("performs exact Type K CJC round-trip and rejects Type B low-temp double-valued inversion", () => {
    const specK = findThermocoupleSpec("K");
    expect(specK).toBeDefined();
    if (specK) {
      const fwd = thermocoupleTempToMv(specK, "400", "25");
      expect(fwd.ok).toBe(true);
      if (fwd.ok) {
        expect(fwd.measuredMv.toNumber()).toBeCloseTo(15.397, 2);
        const inv = thermocoupleMvToTemp(specK, fwd.measuredMv.toString(), "25");
        expect(inv.ok).toBe(true);
        if (inv.ok) expect(inv.hotTempC.toNumber()).toBeCloseTo(400, 5);
      }
    }

    const specB = findThermocoupleSpec("B");
    if (specB) {
      const res = thermocoupleMvToTemp(specB, "-0.001", "0");
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error).toBe("type-b-low-temp");
    }
  });

  it("matches EPL-suffixed and nC/nR ATEX protections via findAtexProtection", () => {
    expect(findAtexProtection("db")?.code).toBe("d");
    expect(findAtexProtection("eb")?.code).toBe("e");
    expect(findAtexProtection("tb")?.code).toBe("t");
    expect(findAtexProtection("nC")?.code).toBe("nC");
    expect(findAtexProtection("nR")?.code).toBe("nR");
  });
});
