import { hasPersianOrArabic, StandardReferenceSchema } from "@metra/engineering-core";
import { MaterialGradeSchema } from "@metra/engineering-core/materials";
import { describe, expect, it } from "vitest";
import {
  getMaterialById,
  MATERIAL_FAMILY_ORDER,
  MATERIALS_CATALOG,
  materialsDataset,
  searchMaterials,
} from "../datasets/materials/index.js";
import { LAZY_DATASET_IDS } from "../index.js";

describe("@metra/standards-data materials catalog verification", () => {
  it("exports 43 unique verified grades across all 4 families as a lazy dataset", () => {
    expect(LAZY_DATASET_IDS).toContain(materialsDataset.id);
    expect(MATERIALS_CATALOG.length).toBeGreaterThanOrEqual(32);
    expect(MATERIALS_CATALOG).toHaveLength(43);

    const families = new Set(MATERIALS_CATALOG.map((g) => g.family));
    for (const f of MATERIAL_FAMILY_ORDER) {
      expect(families.has(f)).toBe(true);
    }

    const ids = new Set<string>();
    for (const grade of MATERIALS_CATALOG) {
      expect(ids.has(grade.id)).toBe(false);
      ids.add(grade.id);

      expect(MaterialGradeSchema.safeParse(grade).success).toBe(true);
      expect(StandardReferenceSchema.safeParse(grade.standardRef).success).toBe(true);
      expect(grade.standardRef.verifiedByTest).toBe(true);

      expect(hasPersianOrArabic(grade.name.fa)).toBe(true);
      expect(hasPersianOrArabic(grade.name.en)).toBe(false);
      expect(hasPersianOrArabic(grade.code)).toBe(false);
      expect(hasPersianOrArabic(grade.applications.fa)).toBe(true);
      expect(hasPersianOrArabic(grade.applications.en)).toBe(false);

      if (grade.family !== "polymers-elastomers") {
        const eqCount = Object.values(grade.equivalents).filter(Boolean).length;
        expect(eqCount, `Grade ${grade.id} missing cross-standard equivalents`).toBeGreaterThan(0);
      }
    }
  });

  it("supports cross-standard and bilingual search across ASTM, UNS, EN, DIN, ISIRI, and Persian digits", () => {
    expect(searchMaterials("1.4404").some((g) => g.id === "aisi-316l")).toBe(true);
    expect(searchMaterials("S31603").some((g) => g.id === "aisi-316l")).toBe(true);
    expect(searchMaterials("۳۱۶L").some((g) => g.id === "aisi-316l")).toBe(true);
    expect(searchMaterials("St37").some((g) => g.id === "en-s235jr")).toBe(true);
    expect(searchMaterials("ISIRI 3132").some((g) => g.id === "en-s235jr")).toBe(true);
    expect(searchMaterials("P91").some((g) => g.id === "astm-a335-p91")).toBe(true);
    expect(searchMaterials("X65").some((g) => g.id === "api-5l-x65")).toBe(true);
    expect(searchMaterials("A106B").some((g) => g.id === "astm-a106-b")).toBe(true);
    expect(searchMaterials("Viton").some((g) => g.id === "fkm-viton")).toBe(true);

    const al6061 = getMaterialById("al-6061-t6");
    expect(al6061?.chemistry?.other).toContain("Mg");
  });

  it("enforces remediated metallurgical specs and authoritative citations", () => {
    const a194 = getMaterialById("astm-a194-2h");
    expect(a194?.mechanical.minYieldMpa).toBeUndefined();
    expect(a194?.mechanical.minTensileMpa).toBeUndefined();
    expect(a194?.mechanical.proofLoadMpa).toBe("1205");
    expect(a194?.naceSourService?.en).toContain("235 HBW");

    const p91 = getMaterialById("astm-a335-p91");
    expect(p91?.mechanical.hardnessDisplay).toContain("190–250 HBW");
    expect(p91?.naceSourService?.en).toContain("≥ 190 HBW");

    const c36000 = getMaterialById("brass-c36000");
    expect(c36000?.equivalents.enNumber).toBe("CW603N");
    expect(c36000?.equivalents.din).toContain("2.0375");
    expect(c36000?.equivalents.gost).toBeUndefined();
    expect(c36000?.mechanical.minYieldMpa).toBe("170");
    expect(c36000?.mechanical.minTensileMpa).toBe("380");

    const al5083 = getMaterialById("al-5083-h111");
    expect(al5083?.specification).toContain("EN 485-2");

    const pa66 = getMaterialById("pa66-nylon");
    expect(pa66?.mechanical.minTensileMpa).toBe("75");

    for (const grade of MATERIALS_CATALOG) {
      expect(JSON.stringify(grade)).not.toContain("ISO 1785");
    }
  });
});
