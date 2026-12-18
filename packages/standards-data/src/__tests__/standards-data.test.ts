import { mul, StandardReferenceSchema } from "@metra/engineering-core";
import { describe, expect, it } from "vitest";
import {
  datasetRegistry,
  referenceUnitFactorsDataset,
  STANDARD_DATASETS,
  siBaseUnitsDataset,
  siDefiningConstantsDataset,
} from "../index.js";

describe("@metra/standards-data integrity & reference check-points", () => {
  it("validates every registered dataset against StandardReferenceSchema", () => {
    expect(datasetRegistry.list().length).toBe(3);
    for (const ds of STANDARD_DATASETS) {
      const parsed = StandardReferenceSchema.safeParse(ds.standardRef);
      expect(parsed.success).toBe(true);
      expect(ds.standardRef.verifiedByTest).toBe(true);
      expect(ds.records.length).toBeGreaterThan(0);
    }
  });

  it("verifies CODATA 2022 exact derived constants via Decimal.js", () => {
    const byId = new Map(siDefiningConstantsDataset.records.map((r) => [r.id, r]));
    const avogadro = byId.get("N_A");
    const boltzmann = byId.get("k");
    const charge = byId.get("e");

    expect(avogadro).toBeDefined();
    expect(boltzmann).toBeDefined();
    expect(charge).toBeDefined();
    if (!avogadro || !boltzmann || !charge) return;

    // Exact molar gas constant R = N_A * k
    expect(mul(avogadro.value, boltzmann.value).toString()).toBe("8.31446261815324");
    // Exact Faraday constant F = N_A * e
    expect(mul(avogadro.value, charge.value).toString()).toBe("96485.3321233100184");
  });

  it("verifies all 7 SI base units and NIST SP 811 exact unit factors", () => {
    expect(siBaseUnitsDataset.records.length).toBe(7);
    const symbols = new Set(siBaseUnitsDataset.records.map((u) => u.symbol));
    expect([...symbols]).toEqual(["m", "kg", "s", "A", "K", "mol", "cd"]);

    const factors = new Map(referenceUnitFactorsDataset.records.map((f) => [f.id, f]));
    const inch = factors.get("in-to-m");
    const foot = factors.get("ft-to-m");
    const bar = factors.get("bar-to-pa");
    const atm = factors.get("atm-to-pa");

    expect(inch && foot).toBeTruthy();
    if (inch && foot) {
      expect(mul(inch.factor, 12).toString()).toBe(foot.factor);
    }
    expect(bar?.factor).toBe("100000");
    expect(atm?.factor).toBe("101325");
  });
});
