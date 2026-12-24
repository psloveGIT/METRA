import { describe, expect, it } from "vitest";
import {
  calculateCarbonEquivalent,
  calculatePren,
  convertHardness,
  getHardnessScaleDomain,
  parseHardnessQuery,
} from "../calculators/materials/index.js";

describe("@metra/engineering-core materials calculators", () => {
  it("matches ASTM E140 Table 1 (HRC 20–68) anchor points, interpolation, and bounds", () => {
    const hrc20 = convertHardness("20", "HRC", "non-austenitic-hrc");
    expect(hrc20.ok).toBe(true);
    if (!hrc20.ok) return;
    expect(hrc20.hv.formatted).toBe("238");
    expect(hrc20.hbw?.formatted).toBe("226");
    expect(hrc20.utsMpa?.formatted).toBe("760");
    expect(hrc20.utsKsi?.formatted).toBe("110");
    expect(hrc20.hrb).toBeNull();

    const hrc30 = convertHardness("30", "HRC", "non-austenitic-hrc");
    expect(hrc30.ok).toBe(true);
    if (!hrc30.ok) return;
    expect(hrc30.hv.formatted).toBe("302");
    expect(hrc30.hbw?.formatted).toBe("286");
    expect(hrc30.utsMpa?.formatted).toBe("950");
    expect(hrc30.utsKsi?.formatted).toBe("138");

    const hrc50 = convertHardness("50", "HRC", "non-austenitic-hrc");
    expect(hrc50.ok).toBe(true);
    if (!hrc50.ok) return;
    expect(hrc50.hv.formatted).toBe("513");
    expect(hrc50.hbw?.formatted).toBe("481");
    expect(hrc50.utsMpa?.formatted).toBe("1760");
    expect(hrc50.utsKsi?.formatted).toBe("255");

    // UTS omitted above 55 HRC
    const hrc58 = convertHardness("58", "HRC", "non-austenitic-hrc");
    expect(hrc58.ok).toBe(true);
    if (!hrc58.ok) return;
    expect(hrc58.hv.formatted).toBe("653");
    expect(hrc58.hbw?.formatted).toBe("615");
    expect(hrc58.utsMpa).toBeNull();
    expect(hrc58.utsKsi).toBeNull();

    const hrc60 = convertHardness("60", "HRC", "non-austenitic-hrc");
    expect(hrc60.ok).toBe(true);
    if (!hrc60.ok) return;
    expect(hrc60.hv.formatted).toBe("697");
    expect(hrc60.hbw?.formatted).toBe("654");

    // Brinell omitted above 60 HRC
    for (const val of ["63", "65", "66"]) {
      const high = convertHardness(val, "HRC", "non-austenitic-hrc");
      expect(high.ok).toBe(true);
      if (!high.ok) return;
      expect(high.hbw).toBeNull();
      expect(high.utsMpa).toBeNull();
    }

    // Persian digits & mid-interval interpolation
    const mid = convertHardness("۵۲٫۵", "HRC", "non-austenitic-hrc");
    expect(mid.ok).toBe(true);
    if (!mid.ok) return;
    expect(Number(mid.hv.value.toString())).toBeGreaterThan(544);
    expect(Number(mid.hv.value.toString())).toBeLessThan(595);

    // Out-of-range rejection & unsupported scale handling
    expect(convertHardness("15", "HRC", "non-austenitic-hrc").ok).toBe(false);
    expect(convertHardness("70", "HRC", "non-austenitic-hrc").ok).toBe(false);
    const badScale = convertHardness("80", "HRB", "non-austenitic-hrc");
    expect(badScale.ok).toBe(false);
    if (!badScale.ok) expect(badScale.error).toBe("unsupported-scale");
    expect(convertHardness("abc", "HRC", "non-austenitic-hrc").ok).toBe(false);
    expect(getHardnessScaleDomain("non-austenitic-hrc", "HRC")).toEqual({ min: "20", max: "68" });
    expect(getHardnessScaleDomain("non-austenitic-hrc", "HRB")).toBeNull();
  });

  it("matches ASTM E140 Table 1B (HRB 41–100) official HBW=HV and UTS values", () => {
    const hrb80 = convertHardness("80", "HRB", "non-austenitic-hrb");
    expect(hrb80.ok).toBe(true);
    if (!hrb80.ok) return;
    expect(hrb80.hv.formatted).toBe("150");
    expect(hrb80.hbw?.formatted).toBe("150");
    expect(hrb80.utsMpa?.formatted).toBe("495");
    expect(hrb80.utsKsi?.formatted).toBe("72");
    expect(hrb80.hrc).toBeNull();

    const hrb90 = convertHardness("90", "HRB", "non-austenitic-hrb");
    expect(hrb90.ok).toBe(true);
    if (!hrb90.ok) return;
    expect(hrb90.hv.formatted).toBe("185");
    expect(hrb90.hbw?.formatted).toBe("185");
    expect(hrb90.utsMpa?.formatted).toBe("615");
    expect(hrb90.utsKsi?.formatted).toBe("89");

    const hrb100 = convertHardness("100", "HRB", "non-austenitic-hrb");
    expect(hrb100.ok).toBe(true);
    if (!hrb100.ok) return;
    expect(hrb100.hv.formatted).toBe("240");
    expect(hrb100.hbw?.formatted).toBe("240");
    expect(hrb100.utsMpa?.formatted).toBe("800");
    expect(hrb100.utsKsi?.formatted).toBe("116");

    expect(convertHardness("35", "HRB", "non-austenitic-hrb").ok).toBe(false);
    expect(convertHardness("105", "HRB", "non-austenitic-hrb").ok).toBe(false);
  });

  it("matches ASTM E140 Tables 2 & 3 (Austenitic Stainless) with HBW omitted above 100 HRB", () => {
    const hrb80 = convertHardness("80", "HRB", "austenitic-stainless");
    expect(hrb80.ok).toBe(true);
    if (!hrb80.ok) return;
    expect(hrb80.hv.formatted).toBe("155");
    expect(hrb80.hbw?.formatted).toBe("150");
    expect(hrb80.utsMpa).toBeNull();

    const hrb100 = convertHardness("100", "HRB", "austenitic-stainless");
    expect(hrb100.ok).toBe(true);
    if (!hrb100.ok) return;
    expect(hrb100.hv.formatted).toBe("246");
    expect(hrb100.hbw?.formatted).toBe("240");

    // Above 100 HRB: Table 2 sheet has no Brinell column; Table 3 ends at 100 HRB
    const hrc30 = convertHardness("30", "HRC", "austenitic-stainless");
    expect(hrc30.ok).toBe(true);
    if (!hrc30.ok) return;
    expect(hrc30.hv.formatted).toBe("311");
    expect(hrc30.hbw).toBeNull();
    expect(hrc30.utsMpa).toBeNull();

    const hrc40 = convertHardness("40", "HRC", "austenitic-stainless");
    expect(hrc40.ok).toBe(true);
    if (!hrc40.ok) return;
    expect(hrc40.hbw).toBeNull();

    // 50 HRC is outside Table 2 (max 45 HRC)
    const hrc50 = convertHardness("50", "HRC", "austenitic-stainless");
    expect(hrc50.ok).toBe(false);
    if (hrc50.ok) return;
    expect(hrc50.error).toBe("above-max");
  });

  it("parses bilingual quick hardness queries including UTS/MPa/ksi targets and negative values", () => {
    expect(parseHardnessQuery("55 HRC to HBW")).toEqual({
      normalizedValue: "55",
      fromScale: "HRC",
      toScale: "HBW",
    });
    expect(parseHardnessQuery("30 HRC to MPa")).toEqual({
      normalizedValue: "30",
      fromScale: "HRC",
      toScale: "MPa",
    });
    expect(parseHardnessQuery("30 HRC to UTS")).toEqual({
      normalizedValue: "30",
      fromScale: "HRC",
      toScale: "UTS",
    });
    expect(parseHardnessQuery("30 HRC to ksi")).toEqual({
      normalizedValue: "30",
      fromScale: "HRC",
      toScale: "ksi",
    });
    expect(parseHardnessQuery("-5 HRC to HBW")).toEqual({
      normalizedValue: "-5",
      fromScale: "HRC",
      toScale: "HBW",
    });
    expect(parseHardnessQuery("۵۰ HRC")).toEqual({
      normalizedValue: "50",
      fromScale: "HRC",
      toScale: undefined,
    });
    expect(parseHardnessQuery("30 HRC به HV")).toEqual({
      normalizedValue: "30",
      fromScale: "HRC",
      toScale: "HV",
    });
    expect(parseHardnessQuery("25 bar to psi")).toBeNull();
    expect(parseHardnessQuery("316L")).toBeNull();
  });

  it("calculates PREN and PREN_W accurately per NACE MR0175 / ISO 15156-3", () => {
    // 316L: 17.0 + 3.3*2.5 + 16*0.05 = 26.05
    const p316l = calculatePren({ cr: "17.0", mo: "2.5", n: "0.05" });
    expect(p316l.ok).toBe(true);
    if (!p316l.ok) return;
    expect(p316l.prenFormatted).toBe("26.05");
    expect(p316l.tier).toBe("standard-austenitic");
    expect(p316l.hasTungsten).toBe(false);

    // Duplex 2205: 22.5 + 3.3*3.2 + 16*0.17 = 35.78
    const p2205 = calculatePren({ cr: "22.5", mo: "3.2", n: "0.17" });
    expect(p2205.ok).toBe(true);
    if (!p2205.ok) return;
    expect(p2205.prenFormatted).toBe("35.78");
    expect(p2205.tier).toBe("duplex-marine");

    // Super Duplex 2507: 25.0 + 3.3*4.0 + 16*0.28 = 42.68
    const p2507 = calculatePren({ cr: "25.0", mo: "4.0", n: "0.28" });
    expect(p2507.ok).toBe(true);
    if (!p2507.ok) return;
    expect(p2507.prenFormatted).toBe("42.68");
    expect(p2507.tier).toBe("super-duplex-severe");

    // Tungsten variant: 25 + 3.3*(3.5 + 0.5*0.6) + 16*0.26 = 25 + 12.54 + 4.16 = 41.70
    const pW = calculatePren({ cr: "25.0", mo: "3.5", n: "0.26", w: "0.6" });
    expect(pW.ok).toBe(true);
    if (!pW.ok) return;
    expect(pW.hasTungsten).toBe(true);
    expect(pW.prenWFormatted).toBe("41.70");
    expect(pW.tier).toBe("super-duplex-severe");

    // Validation guards + whitespace-only optional W (NA-01)
    const pWs = calculatePren({ cr: "17.0", mo: "2.5", n: "0.05", w: "   " });
    expect(pWs.ok).toBe(true);
    if (pWs.ok) {
      expect(pWs.hasTungsten).toBe(false);
      expect(pWs.prenFormatted).toBe("26.05");
    }
    expect(calculatePren({ cr: "-1", mo: "2", n: "0.1" }).ok).toBe(false);
    expect(calculatePren({ cr: "80", mo: "25", n: "0.1" }).ok).toBe(false);
  });

  it("calculates CE_IIW and Pcm with high-Cr envelope guards and Pcm band classification", () => {
    // ASTM A36 preset: C=0.20, Mn=1.00, Si=0.25, Cu=0.05
    const a36 = calculateCarbonEquivalent({ c: "0.20", mn: "1.00", si: "0.25", cu: "0.05" });
    expect(a36.ok).toBe(true);
    if (!a36.ok) return;
    expect(a36.ceIiwFormatted).toBe("0.370");
    expect(a36.outOfEnvelope).toBe(false);
    expect(a36.recommendedFormula).toBe("ce-iiw");
    expect(a36.weldabilityBand).toBe("good");

    // API 5L X65 preset (low C, Cr<=1.5, Mo<=0.6 => Pcm governs & Pcm=0.185 <= 0.20 => excellent)
    const x65 = calculateCarbonEquivalent({
      c: "0.08",
      mn: "1.45",
      si: "0.25",
      cr: "0.10",
      mo: "0.08",
      ni: "0.15",
      cu: "0.10",
      v: "0.04",
      b: "0.0005",
    });
    expect(x65.ok).toBe(true);
    if (!x65.ok) return;
    expect(x65.outOfEnvelope).toBe(false);
    expect(x65.recommendedFormula).toBe("pcm");
    expect(x65.ceIiwFormatted).toBe("0.382");
    expect(x65.pcmFormatted).toBe("0.185");
    expect(x65.weldabilityBand).toBe("excellent");

    // A335 P91 (Cr=8.75%, Mo=0.95% => outside Pcm/CE_IIW envelope)
    const p91 = calculateCarbonEquivalent({
      c: "0.10",
      mn: "0.45",
      si: "0.35",
      cr: "8.75",
      mo: "0.95",
      v: "0.22",
      ni: "0.20",
    });
    expect(p91.ok).toBe(true);
    if (!p91.ok) return;
    expect(p91.outOfEnvelope).toBe(true);
    expect(p91.recommendedFormula).toBe("ce-iiw");
    expect(p91.weldabilityBand).toBe("difficult");

    // Validation guards + whitespace-only optional elements (NA-01)
    const ceWs = calculateCarbonEquivalent({ c: "0.20", mn: "1.00", si: "   ", cu: "  " });
    expect(ceWs.ok).toBe(true);
    if (ceWs.ok) {
      expect(ceWs.ceIiwFormatted).toBe("0.367");
    }
    expect(calculateCarbonEquivalent({ c: "-0.1", mn: "1" }).ok).toBe(false);
    expect(calculateCarbonEquivalent({ c: "60", mn: "50" }).ok).toBe(false);
  });
});
