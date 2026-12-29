import { dec, StandardReferenceSchema } from "@metra/engineering-core";
import {
  B313_DecimalStringSchema,
  interpolateB313AllowableStress,
} from "@metra/engineering-core/process-piping";
import { describe, expect, it } from "vitest";
import {
  B313_MATERIALS_REF,
  findB313MaterialById,
  INSULATION_MATERIALS_REF,
  VALIDATED_B313_MATERIALS,
  VALIDATED_B313_QUALITY_FACTORS,
  VALIDATED_B313_Y_COEFFICIENTS,
  VALIDATED_INSULATION_MATERIALS,
  VALIDATED_JACKETING_EMISSIVITIES,
} from "../datasets/process-piping/index.js";
import { LAZY_DATASET_IDS } from "../index.js";

describe("@metra/standards-data/process-piping integrity", () => {
  it("registers process-piping-catalog in LAZY_DATASET_IDS (10 lazy subpaths)", () => {
    expect(LAZY_DATASET_IDS).toContain("process-piping-catalog");
    expect(LAZY_DATASET_IDS.length).toBe(10);
  });

  it("validates 12 ASME B31.3 pipe grades with monotonic stress curves and pure decimal strings", () => {
    expect(StandardReferenceSchema.safeParse(B313_MATERIALS_REF).success).toBe(true);
    expect(VALIDATED_B313_MATERIALS.length).toBe(12);
    expect(VALIDATED_B313_QUALITY_FACTORS.length).toBe(5);
    expect(VALIDATED_B313_Y_COEFFICIENTS.length).toBe(6);

    const ids = new Set<string>();
    for (const mat of VALIDATED_B313_MATERIALS) {
      expect(ids.has(mat.id)).toBe(false);
      ids.add(mat.id);
      expect(B313_DecimalStringSchema.safeParse(mat.smysMpa).success).toBe(true);
      expect(B313_DecimalStringSchema.safeParse(mat.utsMpa).success).toBe(true);
      expect(StandardReferenceSchema.safeParse(mat.standardRef).success).toBe(true);
      for (let i = 1; i < mat.allowableStressCurve.length; i++) {
        const prev = mat.allowableStressCurve[i - 1];
        const curr = mat.allowableStressCurve[i];
        if (!prev || !curr) continue;
        expect(dec(curr.tempC).gt(dec(prev.tempC))).toBe(true);
        expect(dec(curr.stressMpa).lte(dec(prev.stressMpa))).toBe(true);
      }
    }
  });

  it("validates 6 ASTM insulation grades & 5 jacketing emissivities", () => {
    expect(StandardReferenceSchema.safeParse(INSULATION_MATERIALS_REF).success).toBe(true);
    expect(VALIDATED_INSULATION_MATERIALS.length).toBe(6);
    expect(VALIDATED_JACKETING_EMISSIVITIES.length).toBe(5);

    for (const ins of VALIDATED_INSULATION_MATERIALS) {
      expect(ins.kCurve.length).toBeGreaterThanOrEqual(2);
      const first = ins.kCurve[0];
      const last = ins.kCurve[ins.kCurve.length - 1];
      expect(first).toBeDefined();
      expect(last).toBeDefined();
      if (first && last) {
        const reqMinMean = dec(ins.minTempC).plus("20").div("2");
        const reqMaxMean = dec(ins.maxTempC).plus("60").div("2");
        expect(dec(first.meanTempC).lte(reqMinMean)).toBe(true);
        expect(dec(last.meanTempC).gte(reqMaxMean)).toBe(true);
      }
      for (let i = 1; i < ins.kCurve.length; i++) {
        const prev = ins.kCurve[i - 1];
        const curr = ins.kCurve[i];
        if (!prev || !curr) continue;
        expect(dec(curr.meanTempC).gt(dec(prev.meanTempC))).toBe(true);
        expect(dec(curr.kWmK).gt(0)).toBe(true);
      }
    }
    for (const j of VALIDATED_JACKETING_EMISSIVITIES) {
      const e = dec(j.emissivity);
      expect(e.gt(0) && e.lte(1)).toBe(true);
    }
  });

  it("matches official ASME B31.3-2022 Table A-1 SI check-points across carbon, Cr-Mo, stainless & duplex grades", () => {
    const check = (id: string, tempC: string, expectedMpa: string) => {
      const mat = findB313MaterialById(id);
      expect(mat, `Material ${id} missing`).toBeDefined();
      if (!mat) return;
      const res = interpolateB313AllowableStress(mat, tempC);
      expect(res.ok, `${id} @ ${tempC} °C failed`).toBe(true);
      if (!res.ok) return;
      expect(res.formatted, `${id} @ ${tempC} °C`).toBe(expectedMpa);
    };

    check("astm-a106-b", "399", "89.6");
    check("astm-a106-b", "427", "74.5");
    check("astm-a53-b", "427", "74.5");
    check("api-5l-b", "427", "74.5");
    check("astm-a333-6", "427", "74.5");
    check("api-5l-x52", "204", "151.7");
    check("api-5l-x65", "204", "177.2");
    check("astm-a335-p11", "399", "103.4");
    check("astm-a335-p11", "538", "43.4");
    check("astm-a335-p22", "482", "93.8");
    check("astm-a335-p22", "538", "55.2");
    check("astm-a335-p91", "538", "124.1");
    check("astm-a312-tp304l", "427", "89.6");
    check("astm-a312-tp316l", "454", "87.6");
    check("astm-a790-2205", "316", "185.5");
  });
});
