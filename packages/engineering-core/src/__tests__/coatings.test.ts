import {
  ASTM_D4414_REF,
  COATINGS_CALC_REF,
  calculateDewPoint,
  calculateFilmThickness,
  evaluateGalvanicPair,
} from "@metra/engineering-core/coatings";
import { describe, expect, it } from "vitest";

describe("MOD-06 Coatings Calculators", () => {
  it("computes DFT <-> WFT, TSR, PSR, and paint/thinner volumes accurately", () => {
    const res = calculateFilmThickness({
      mode: "dft-to-wft",
      thicknessUm: "100",
      volumeSolidsPct: "60",
      thinnerPct: "0",
      lossPct: "30",
      areaM2: "420",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.wftUm.toNumber()).toBeCloseTo(166.6667, 3);
    expect(res.wftFormatted).toBe("166.7");
    expect(res.tsrM2PerL.toNumber()).toBeCloseTo(6.0, 6);
    expect(res.psrM2PerL.toNumber()).toBeCloseTo(4.2, 6);
    expect(res.paintVolumeL?.toNumber()).toBeCloseTo(100.0, 6);
    expect(res.thinnerVolumeL?.toNumber()).toBeCloseTo(0, 6);
    expect(res.mixedVolumeL?.toNumber()).toBeCloseTo(100.0, 6);

    // 10% thinner addition increases WFT and mixed volume
    const thinned = calculateFilmThickness({
      mode: "dft-to-wft",
      thicknessUm: "100",
      volumeSolidsPct: "60",
      thinnerPct: "10",
      lossPct: "30",
      areaM2: "420",
    });
    expect(thinned.ok).toBe(true);
    if (!thinned.ok) return;
    expect(thinned.wftUm.toNumber()).toBeCloseTo(183.3333, 3);
    expect(thinned.thinnerVolumeL?.toNumber()).toBeCloseTo(10.0, 6);
    expect(thinned.mixedVolumeL?.toNumber()).toBeCloseTo(110.0, 6);

    // Round-trip WFT -> DFT
    const back = calculateFilmThickness({
      mode: "wft-to-dft",
      thicknessUm: thinned.wftUm.toString(),
      volumeSolidsPct: "60",
      thinnerPct: "10",
    });
    expect(back.ok && back.dftUm.toNumber()).toBeCloseTo(100, 6);
  });

  it("discriminates per-field validation errors in DFT/WFT solver", () => {
    expect(
      calculateFilmThickness({ mode: "dft-to-wft", thicknessUm: "0", volumeSolidsPct: "60" }),
    ).toMatchObject({
      ok: false,
      field: "thickness",
    });
    expect(
      calculateFilmThickness({ mode: "dft-to-wft", thicknessUm: "100", volumeSolidsPct: "120" }),
    ).toMatchObject({
      ok: false,
      field: "volumeSolids",
    });
    expect(
      calculateFilmThickness({
        mode: "dft-to-wft",
        thicknessUm: "100",
        volumeSolidsPct: "60",
        thinnerPct: "-5",
      }),
    ).toMatchObject({ ok: false, field: "thinner" });
    expect(
      calculateFilmThickness({
        mode: "dft-to-wft",
        thicknessUm: "100",
        volumeSolidsPct: "60",
        lossPct: "100",
      }),
    ).toMatchObject({ ok: false, field: "loss" });
    expect(
      calculateFilmThickness({
        mode: "dft-to-wft",
        thicknessUm: "100",
        volumeSolidsPct: "60",
        areaM2: "-10",
      }),
    ).toMatchObject({ ok: false, field: "area" });
  });

  it("computes ISO 8502-4 Magnus dew point and verdicts accurately", () => {
    const pass = calculateDewPoint({
      airTempC: "25",
      relativeHumidityPct: "60",
      steelTempC: "22",
    });
    expect(pass.ok).toBe(true);
    if (!pass.ok) return;
    expect(pass.dewPointC.toNumber()).toBeCloseTo(16.7, 1);
    expect(pass.marginC.toNumber()).toBeCloseTo(5.3, 1);
    expect(pass.verdict).toBe("pass");

    const caution = calculateDewPoint({
      airTempC: "25",
      relativeHumidityPct: "60",
      steelTempC: "19",
    });
    expect(caution.ok && caution.verdict).toBe("caution");

    const failLowMargin = calculateDewPoint({
      airTempC: "25",
      relativeHumidityPct: "60",
      steelTempC: "18",
    });
    expect(failLowMargin.ok && failLowMargin.verdict).toBe("fail");
    expect(failLowMargin.ok && failLowMargin.reason).toBe("low-margin");

    const failRh = calculateDewPoint({
      airTempC: "25",
      relativeHumidityPct: "90",
      steelTempC: "35",
    });
    expect(failRh.ok && failRh.verdict).toBe("fail");
    expect(failRh.ok && failRh.reason).toBe("high-humidity");

    // Dual-failure: both RH > 85% and ΔT < 2.0 °C
    const failBoth = calculateDewPoint({
      airTempC: "25",
      relativeHumidityPct: "92",
      steelTempC: "24",
    });
    expect(failBoth.ok && failBoth.verdict).toBe("fail");
    expect(failBoth.ok && failBoth.reason).toBe("low-margin-and-high-humidity");
  });

  it("evaluates ASTM G82 galvanic compatibility and identifies anode/cathode", () => {
    const zn = {
      id: "zn",
      alloy: { en: "Zinc", fa: "روی" },
      code: "Zn",
      minVSce: "-1.08",
      maxVSce: "-0.98",
      midVSce: "-1.03",
      notes: { en: "Anode", fa: "آند" },
    };
    const ss316 = {
      id: "316",
      alloy: { en: "316L Passive", fa: "316L پسیو" },
      code: "316L-P",
      minVSce: "-0.08",
      maxVSce: "0.02",
      midVSce: "-0.03",
      notes: { en: "Cathode", fa: "کاتد" },
    };
    const ss304 = {
      id: "304",
      alloy: { en: "304 Passive", fa: "304 پسیو" },
      code: "304-P",
      minVSce: "-0.12",
      maxVSce: "-0.02",
      midVSce: "-0.07",
      notes: { en: "Passive", fa: "پسیو" },
    };

    const bad = evaluateGalvanicPair(ss316, zn);
    expect(bad.anode.id).toBe("zn");
    expect(bad.cathode.id).toBe("316");
    expect(bad.deltaEV.toNumber()).toBeCloseTo(1.0, 4);
    expect(bad.rangesOverlap).toBe(false);
    expect(bad.verdict).toBe("isolate");

    const good = evaluateGalvanicPair(ss304, ss316);
    expect(good.deltaEV.toNumber()).toBeCloseTo(0.04, 4);
    expect(good.rangesOverlap).toBe(true);
    expect(good.verdict).toBe("safe");

    const cs = {
      id: "cs",
      alloy: { en: "Carbon Steel", fa: "فولاد کربنی" },
      code: "CS",
      minVSce: "-0.72",
      maxVSce: "-0.60",
      midVSce: "-0.66",
      notes: { en: "Active", fa: "فعال" },
    };
    const ci = {
      id: "ci",
      alloy: { en: "Cast Iron", fa: "چدن" },
      code: "CI",
      minVSce: "-0.70",
      maxVSce: "-0.60",
      midVSce: "-0.65",
      notes: { en: "Active", fa: "فعال" },
    };
    expect(evaluateGalvanicPair(cs, ci).rangesOverlap).toBe(true);
    expect(evaluateGalvanicPair(cs, cs).rangesOverlap).toBe(false);

    expect(COATINGS_CALC_REF.standard).toBe("ISO 2808");
    expect(COATINGS_CALC_REF.standard).not.toContain("8502-4");
    expect(COATINGS_CALC_REF.standard).not.toContain("G82");
    expect(ASTM_D4414_REF.standard).toBe("ASTM D4414");
    expect(ASTM_D4414_REF.publisher).toBe("ASTM");
  });
});
