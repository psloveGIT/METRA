import { LAZY_DATASET_IDS } from "@metra/standards-data";
import {
  ASME_PIPE_REF,
  ASTM_D3951_REF,
  CORROSION_REF,
  DIN_PIPE_REF,
  findRalColor,
  GALVANIC_REF,
  PRESERVATION_REF,
  RAL_CLASSIC_COLORS,
  RAL_REF,
  SSPC_NACE_PREP_REF,
  SURFACE_PREP_REF,
  VALIDATED_ASME_PIPE_MARKING,
  VALIDATED_ASME_PIPE_SIZES,
  VALIDATED_COATING_SYSTEMS,
  VALIDATED_CORROSIVITY,
  VALIDATED_DIN_PIPE_MARKING,
  VALIDATED_GALVANIC_SERIES,
  VALIDATED_PRESERVATION_CLASSES,
  VALIDATED_RAL_COLORS,
  VALIDATED_SURFACE_PREP,
} from "@metra/standards-data/coatings";
import { describe, expect, it } from "vitest";

describe("MOD-06 Coatings Lazy Datasets", () => {
  it("registers coatings-catalog in LAZY_DATASET_IDS with verifiedByTest refs", () => {
    expect(LAZY_DATASET_IDS).toContain("coatings-catalog");
    for (const ref of [
      RAL_REF,
      SURFACE_PREP_REF,
      SSPC_NACE_PREP_REF,
      CORROSION_REF,
      GALVANIC_REF,
      PRESERVATION_REF,
      ASTM_D3951_REF,
      ASME_PIPE_REF,
      DIN_PIPE_REF,
    ]) {
      expect(ref.verifiedByTest).toBe(true);
    }
  });

  it("validates ALL 213 official RAL Classic shades with exact series counts, hex-to-RGB & LRV parity", () => {
    expect(RAL_CLASSIC_COLORS.length).toBe(213);
    expect(VALIDATED_RAL_COLORS.length).toBe(213);

    const seriesCounts = new Map<string, number>();
    const seenCodes = new Set<string>();
    for (const shade of VALIDATED_RAL_COLORS) {
      expect(seenCodes.has(shade.code), `Duplicate ${shade.code}`).toBe(false);
      seenCodes.add(shade.code);
      seriesCounts.set(shade.series, (seriesCounts.get(shade.series) ?? 0) + 1);

      const clean = shade.hex.slice(1);
      const r = Number.parseInt(clean.slice(0, 2), 16);
      const g = Number.parseInt(clean.slice(2, 4), 16);
      const b = Number.parseInt(clean.slice(4, 6), 16);
      expect(shade.rgb, `${shade.code} RGB mismatch`).toBe(`${r}, ${g}, ${b}`);

      const lrv = Number(shade.lrvPct);
      expect(lrv, `${shade.code} LRV out of bounds`).toBeGreaterThanOrEqual(0);
      expect(lrv, `${shade.code} LRV out of bounds`).toBeLessThanOrEqual(100);
    }

    // Verified official RAL 840-HR 213-shade distribution (excludes post-2020 2017/6039/9012)
    expect(seriesCounts.get("1xxx")).toBe(30);
    expect(seriesCounts.get("2xxx")).toBe(13);
    expect(seriesCounts.get("3xxx")).toBe(25);
    expect(seriesCounts.get("4xxx")).toBe(12);
    expect(seriesCounts.get("5xxx")).toBe(25);
    expect(seriesCounts.get("6xxx")).toBe(36);
    expect(seriesCounts.get("7xxx")).toBe(38);
    expect(seriesCounts.get("8xxx")).toBe(20);
    expect(seriesCounts.get("9xxx")).toBe(14);

    expect(findRalColor("RAL 1000")?.name.en).toBe("Green Beige");
    expect(findRalColor("RAL 9023")?.name.en).toBe("Pearl Dark Grey");
    expect(findRalColor("RAL 7035")?.name.en).toBe("Light Grey");
    expect(findRalColor("RAL 7035")?.hex).toBe("#CBD0CC");
    expect(findRalColor("RAL 5005")?.hex).toBe("#005387");
    expect(findRalColor("RAL 1003")?.hex).toBe("#F9A800");
    expect(findRalColor("RAL 1015")?.hex).toBe("#E6D2B5");
    expect(findRalColor("RAL 7016")?.hex).toBe("#383E42");
    expect(findRalColor("RAL 2004")?.hex).toBe("#E25303");
    expect(findRalColor("3000")?.hex).toBe("#AF2B1E");
    expect(findRalColor("RAL 9010")?.hex).toBe("#F1ECE1");
    expect(findRalColor("RAL 9016")?.hex).toBe("#F1F0EA");
  });

  it("validates DIN 2403:2018 Groups 0/3/9, RAL hex parity, IPS-G-GN-200 & ISO 12944-5/9", () => {
    for (const din of VALIDATED_DIN_PIPE_MARKING) {
      const shade = findRalColor(din.ralCode);
      expect(shade, `Missing ${din.ralCode}`).toBeDefined();
      expect(din.bgHex, `${din.groupCode} bgHex mismatch vs ${din.ralCode}`).toBe(shade?.hex);
      if (din.accentRalCode) {
        const accent = findRalColor(din.accentRalCode);
        expect(accent, `Missing ${din.accentRalCode}`).toBeDefined();
        expect(din.accentHex, `${din.groupCode} accentHex mismatch`).toBe(accent?.hex);
      }
    }

    const grp0 = VALIDATED_DIN_PIPE_MARKING.find((d) => d.groupCode === "Group 0");
    expect(grp0?.fluidGroup.en).toContain("Oxygen");
    expect(grp0?.ralCode).toBe("RAL 5005");
    expect(grp0?.bgHex).toBe("#005387");

    const grp3 = VALIDATED_DIN_PIPE_MARKING.find((d) => d.groupCode === "Group 3");
    expect(grp3?.fluidGroup.en).toContain("Air");
    expect(grp3?.ralCode).toBe("RAL 7001");
    expect(grp3?.bgHex).toBe("#8A9597");

    const grp9 = VALIDATED_DIN_PIPE_MARKING.find((d) => d.groupCode === "Group 9");
    expect(grp9?.fluidGroup.en).toContain("Non-Combustible Liquids");
    expect(grp9?.ralCode).toBe("RAL 9005");
    expect(grp9?.bgHex).toBe("#0A0A0A");

    expect(PRESERVATION_REF.standard).toBe("IPS-G-GN-200");
    expect(ASTM_D3951_REF.standard).toBe("ASTM D3951");
    expect(SURFACE_PREP_REF.standard).toBe("ISO 8501-1");
    expect(SSPC_NACE_PREP_REF.publisher).toBe("SSPC");
    expect(CORROSION_REF.standard).toBe("ISO 12944-2/5/9");
    expect(CORROSION_REF.edition).toBe("2018");
    expect(CORROSION_REF.notes).toContain("Part 9 (2018)");

    const st3 = VALIDATED_SURFACE_PREP.find((g) => g.id === "prep-st3");
    const st2 = VALIDATED_SURFACE_PREP.find((g) => g.id === "prep-st2");
    const sp1 = VALIDATED_SURFACE_PREP.find((g) => g.id === "prep-sp1");
    expect(st3?.profileRzLabel?.fa).toBe("کم / تعریف‌نشده");
    expect(st2?.profileRzLabel?.fa).toBe("کم / تعریف‌نشده");
    expect(sp1?.iso8501Label?.fa).toBe("— (پیش‌تمیزکاری)");

    const im4 = VALIDATED_CORROSIVITY.find((c) => c.code === "Im4");
    expect(im4?.level.en.toLowerCase()).not.toContain("soil");
    expect(im4?.environments.en.toLowerCase()).not.toContain("soil");

    const c3h = VALIDATED_COATING_SYSTEMS.find((s) => s.id === "sys-c3-h");
    expect(c3h?.ndftUm).toBe("200");

    expect(VALIDATED_SURFACE_PREP.length).toBe(7);
    expect(VALIDATED_CORROSIVITY.length).toBe(10);
    expect(VALIDATED_COATING_SYSTEMS.length).toBeGreaterThanOrEqual(6);
    expect(VALIDATED_GALVANIC_SERIES.length).toBeGreaterThanOrEqual(14);
    expect(VALIDATED_PRESERVATION_CLASSES.length).toBe(4);
    expect(VALIDATED_ASME_PIPE_MARKING.length).toBeGreaterThanOrEqual(7);
    expect(VALIDATED_ASME_PIPE_SIZES.length).toBe(5);
  });
});
