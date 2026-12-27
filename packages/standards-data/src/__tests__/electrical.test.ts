import {
  calculateCableSizing,
  decodeColorResistor,
  decodeSmdResistor,
  encodeValueToColorBands,
} from "@metra/engineering-core/electrical";
import { LAZY_DATASET_IDS } from "@metra/standards-data";
import {
  CABLE_REF,
  DIN_CABLE_REF,
  EIA96_REF,
  GLAND_METRIC_REF,
  GLAND_PG_REF,
  GLAND_REF,
  IEC_CABLE_CONST_REF,
  ISIRI_CABLE_REF,
  NEC_CABLE_REF,
  POWER_REF,
  RESISTOR_REF,
  TRANSFORMER_REF,
  VALIDATED_AIR_TEMP,
  VALIDATED_CABLE_GLANDS,
  VALIDATED_CONDUIT_FILL,
  VALIDATED_EARTHING_K,
  VALIDATED_EIA96,
  VALIDATED_GROUND_TEMP,
  VALIDATED_GROUPING,
  VALIDATED_IEC_CABLES,
  VALIDATED_ISIRI_CABLES,
  VALIDATED_MOTORS,
  VALIDATED_NEC_AMPACITY,
  VALIDATED_RESISTOR_COLORS,
  VALIDATED_VECTOR_GROUPS,
} from "@metra/standards-data/electrical";
import { describe, expect, it } from "vitest";

describe("MOD-05 Electrical Lazy Datasets & Integrated Checks", () => {
  it("registers electrical-catalog in LAZY_DATASET_IDS", () => {
    expect(LAZY_DATASET_IDS).toContain("electrical-catalog");
  });

  it("exports verifiedByTest standard references", () => {
    for (const ref of [
      CABLE_REF,
      ISIRI_CABLE_REF,
      DIN_CABLE_REF,
      IEC_CABLE_CONST_REF,
      NEC_CABLE_REF,
      POWER_REF,
      TRANSFORMER_REF,
      GLAND_REF,
      GLAND_METRIC_REF,
      GLAND_PG_REF,
      RESISTOR_REF,
      EIA96_REF,
    ]) {
      expect(ref.verifiedByTest).toBe(true);
    }

    expect(TRANSFORMER_REF.standard).toBe("IEC 60076-1");
    expect(GLAND_METRIC_REF.publisher).toBe("EN");
    expect(GLAND_PG_REF.publisher).toBe("DIN");
    expect(DIN_CABLE_REF.publisher).toBe("DIN");
    expect(EIA96_REF.publisher).toBe("EIA");
    expect(RESISTOR_REF.standard).toBe("IEC 60062");
  });

  it("contains complete Zod-validated electrical catalogs", () => {
    expect(VALIDATED_IEC_CABLES.length).toBe(17);
    expect(VALIDATED_AIR_TEMP.length).toBe(11);
    expect(VALIDATED_GROUND_TEMP.length).toBe(11);
    expect(VALIDATED_GROUPING.length).toBe(10);
    expect(VALIDATED_ISIRI_CABLES.length).toBe(8);
    expect(VALIDATED_NEC_AMPACITY.length).toBe(18);
    expect(VALIDATED_CONDUIT_FILL.length).toBe(3);
    expect(VALIDATED_MOTORS.length).toBeGreaterThanOrEqual(20);
    expect(VALIDATED_VECTOR_GROUPS.length).toBe(9);
    expect(VALIDATED_EARTHING_K.length).toBe(9);
    expect(VALIDATED_CABLE_GLANDS.length).toBe(18);
    expect(VALIDATED_RESISTOR_COLORS.length).toBe(13);
    expect(VALIDATED_EIA96.length).toBe(96);
  });

  it("sizes IEC cable with ambient/grouping derating and voltage drop", () => {
    const res = calculateCableSizing(
      {
        system: "3ph",
        material: "cu",
        insulation: "XLPE",
        method: "C",
        currentA: "55",
        lengthM: "80",
        voltageV: "400",
        powerFactor: "0.85",
        ambientC: "40",
        circuitsCount: "2",
        maxDropPct: "3",
      },
      VALIDATED_IEC_CABLES,
      VALIDATED_AIR_TEMP,
      VALIDATED_GROUND_TEMP,
      VALIDATED_GROUPING,
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.k1Ambient.toNumber()).toBeCloseTo(0.91, 4);
    expect(res.k2Grouping.toNumber()).toBeCloseTo(0.8, 4);
    expect(res.recommended).not.toBeNull();
    expect(res.recommended?.passesBoth).toBe(true);
  });

  it("decodes 4/5-band resistors, reverse-encodes, and decodes SMD / EIA-96", () => {
    const b4 = decodeColorResistor(["yellow", "violet", "red", "gold"], VALIDATED_RESISTOR_COLORS);
    expect(b4.ok && b4.ohms.toNumber()).toBe(4700);

    const b5 = decodeColorResistor(
      ["brown", "black", "black", "red", "brown"],
      VALIDATED_RESISTOR_COLORS,
    );
    expect(b5.ok && b5.ohms.toNumber()).toBe(10000);

    const rev = encodeValueToColorBands("4.7k", 4, VALIDATED_RESISTOR_COLORS);
    expect(rev.ok && rev.bands).toEqual(["yellow", "violet", "red", "gold"]);

    const revCarry = encodeValueToColorBands("999", 4, VALIDATED_RESISTOR_COLORS);
    expect(revCarry.ok && revCarry.bands).toEqual(["brown", "black", "red", "gold"]);
    expect(revCarry.ok && revCarry.encodedFormatted).toBe("1 kΩ");

    expect(decodeSmdResistor("472", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "4.7 kΩ",
    });
    expect(decodeSmdResistor("4R7", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "4.7 Ω",
    });
    expect(decodeSmdResistor("4701", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "4.7 kΩ",
    });
    expect(decodeSmdResistor("01C", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "10 kΩ",
    });
    expect(decodeSmdResistor("68X", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "49.9 Ω",
    });
    expect(decodeSmdResistor("68S", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "49.9 Ω",
    });
    expect(decodeSmdResistor("01S", VALIDATED_EIA96)).toMatchObject({
      ok: true,
      formatted: "10 Ω",
    });
  });

  it("matches official IEC 60364-5-52 Method E, Aluminum tables, buried D1 grouping & DC drop", () => {
    const bySize = (sz: string) => VALIDATED_IEC_CABLES.find((c) => c.sizeMm2 === sz);

    // M-01: Official 3-phase Method E copper ampacities (Tables B.52.4 & B.52.5)
    expect([bySize("25")?.cuPvc3.E, bySize("25")?.cuXlpe3.E]).toEqual(["101", "127"]);
    expect([bySize("50")?.cuPvc3.E, bySize("50")?.cuXlpe3.E]).toEqual(["153", "192"]);
    expect([bySize("95")?.cuPvc3.E, bySize("95")?.cuXlpe3.E]).toEqual(["238", "298"]);
    expect([bySize("240")?.cuPvc3.E, bySize("240")?.cuXlpe3.E]).toEqual(["430", "538"]);
    expect([bySize("300")?.cuPvc3.E, bySize("300")?.cuXlpe3.E]).toEqual(["497", "621"]);

    // M-02: Official Aluminum tables (null for 1.5–6 mm²)
    for (const small of ["1.5", "2.5", "4", "6"]) {
      expect(bySize(small)?.alPvc2).toBeNull();
      expect(bySize(small)?.alPvc3).toBeNull();
      expect(bySize(small)?.alXlpe2).toBeNull();
      expect(bySize(small)?.alXlpe3).toBeNull();
    }
    expect(bySize("16")?.alXlpe3?.C).toBe("74");
    expect(bySize("50")?.alXlpe3?.C).toBe("138");
    expect(bySize("95")?.alXlpe3?.B1).toBe("209");
    expect(bySize("95")?.alXlpe3?.C).toBe("214");

    // Aluminum sizing skips 1.5–6 mm² and uses dedicated table directly
    const alSizing = calculateCableSizing(
      {
        system: "3ph",
        material: "al",
        insulation: "XLPE",
        method: "C",
        currentA: "70",
        lengthM: "50",
        voltageV: "400",
        powerFactor: "0.85",
        ambientC: "30",
        circuitsCount: "1",
        maxDropPct: "3",
      },
      VALIDATED_IEC_CABLES,
      VALIDATED_AIR_TEMP,
      VALIDATED_GROUND_TEMP,
      VALIDATED_GROUPING,
    );
    expect(alSizing.ok).toBe(true);
    if (alSizing.ok) {
      expect(alSizing.candidates[0]?.sizeMm2).toBe("10");
      expect(alSizing.candidates.find((c) => c.sizeMm2 === "16")?.baseAmpacityA.toNumber()).toBe(
        74,
      );
    }

    // m-02: Buried Method D1 grouping factor (0.75 for 2 touching circuits)
    const buried = calculateCableSizing(
      {
        system: "3ph",
        material: "cu",
        insulation: "XLPE",
        method: "D1",
        currentA: "50",
        lengthM: "40",
        voltageV: "400",
        ambientC: "20",
        circuitsCount: "2",
      },
      VALIDATED_IEC_CABLES,
      VALIDATED_AIR_TEMP,
      VALIDATED_GROUND_TEMP,
      VALIDATED_GROUPING,
    );
    expect(buried.ok).toBe(true);
    if (buried.ok) {
      expect(buried.k1Ambient.toNumber()).toBe(1);
      expect(buried.k2Grouping.toNumber()).toBe(0.75);
    }

    // DC voltage drop: X = 0, cosφ = 1, b = 2
    const dcRes = calculateCableSizing(
      {
        system: "dc",
        material: "cu",
        insulation: "XLPE",
        method: "C",
        currentA: "20",
        lengthM: "50",
        voltageV: "48",
        powerFactor: "0.5", // ignored for DC
      },
      VALIDATED_IEC_CABLES,
      VALIDATED_AIR_TEMP,
      VALIDATED_GROUND_TEMP,
      VALIDATED_GROUPING,
    );
    expect(dcRes.ok).toBe(true);
    if (dcRes.ok) {
      const c10 = dcRes.candidates.find((c) => c.sizeMm2 === "10");
      expect(c10).toBeDefined();
      if (c10) {
        const expectedDropV = 2 * c10.rOpOhmKm.toNumber() * 0.05 * 20;
        expect(c10.voltageDropV.toNumber()).toBeCloseTo(expectedDropV, 6);
      }
    }

    // NA-02: Per-field CableSizingFailure discriminants
    const baseInput = {
      system: "3ph" as const,
      material: "cu" as const,
      insulation: "XLPE" as const,
      method: "C" as const,
      currentA: "50",
      lengthM: "50",
      voltageV: "400",
      powerFactor: "0.85",
      ambientC: "30",
      circuitsCount: "1",
      maxDropPct: "3",
    };
    const badCases = [
      [{ ...baseInput, currentA: "0" }, "loadCurrentA"],
      [{ ...baseInput, lengthM: "0" }, "lengthM"],
      [{ ...baseInput, voltageV: "0" }, "voltageV"],
      [{ ...baseInput, powerFactor: "1.2" }, "powerFactor"],
      [{ ...baseInput, ambientC: "90" }, "ambientC"],
      [{ ...baseInput, circuitsCount: "20" }, "circuitsCount"],
      [{ ...baseInput, maxDropPct: "0" }, "maxDropPct"],
    ] as const;
    for (const [inp, expectedField] of badCases) {
      const fail = calculateCableSizing(
        inp,
        VALIDATED_IEC_CABLES,
        VALIDATED_AIR_TEMP,
        VALIDATED_GROUND_TEMP,
        VALIDATED_GROUPING,
      );
      expect(fail.ok).toBe(false);
      if (!fail.ok) {
        expect(fail.field).toBe(expectedField);
      }
    }
  });
});
