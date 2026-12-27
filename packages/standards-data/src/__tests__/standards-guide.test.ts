import { APPROVED_PUBLISHERS, StandardReferenceSchema } from "@metra/engineering-core";
import { describe, expect, it } from "vitest";
import {
  findStandardGuide,
  getStandardGuideById,
  STANDARDS_GUIDE_ENTRIES,
  standardsGuideDataset,
} from "../datasets/standards-guide.js";

describe("Standards Encyclopedia dataset (standards-guide)", () => {
  it("validates dataset metadata and all 37 bilingual guide entries", () => {
    const parsedRef = StandardReferenceSchema.safeParse(standardsGuideDataset.standardRef);
    expect(parsedRef.success).toBe(true);
    expect(standardsGuideDataset.standardRef.verifiedByTest).toBe(true);
    expect(STANDARDS_GUIDE_ENTRIES.length).toBe(37);

    for (const entry of STANDARDS_GUIDE_ENTRIES) {
      expect(entry.fullName.fa.length).toBeGreaterThan(0);
      expect(entry.fullName.en.length).toBeGreaterThan(0);
      expect(entry.region.fa.length).toBeGreaterThan(0);
      expect(entry.region.en.length).toBeGreaterThan(0);
      expect(entry.summary.fa.length).toBeGreaterThan(0);
      expect(entry.summary.en.length).toBeGreaterThan(0);
      expect(entry.howToRead.fa.length).toBeGreaterThan(0);
      expect(entry.howToRead.en.length).toBeGreaterThan(0);
      expect(entry.examples.length).toBeGreaterThanOrEqual(2);
      for (const ex of entry.examples) {
        expect(ex.code.length).toBeGreaterThanOrEqual(2);
        expect(ex.meaning.fa.length).toBeGreaterThan(0);
        expect(ex.meaning.en.length).toBeGreaterThan(0);
      }
    }
  });

  it("includes all 25 requested organizations and covers every APPROVED_PUBLISHER", () => {
    const requiredIds = [
      "astm",
      "asme",
      "api",
      "tema",
      "din",
      "en",
      "iso",
      "iec",
      "isiri",
      "ips",
      "mss",
      "nema",
      "atex-iecex",
      "ip-iec-60529",
      "ik-iec-62262",
      "ieee",
      "nfpa-nec",
      "aws",
      "nace-ampp",
      "sspc",
      "ral",
      "bs",
      "gost",
      "vgb-kks",
      "iapws",
    ] as const;

    for (const id of requiredIds) {
      expect(getStandardGuideById(id)).toBeDefined();
    }

    for (const publisher of APPROVED_PUBLISHERS) {
      const match = findStandardGuide({ standard: "Test Document", publisher });
      expect(match, `Missing guide entry for publisher ${publisher}`).toBeDefined();
    }
  });

  it("prioritizes specialized standardPatterns over publisher fallback", () => {
    expect(findStandardGuide({ standard: "IEC 60529", publisher: "IEC" })?.id).toBe("ip-iec-60529");
    expect(findStandardGuide({ standard: "IEC 62262", publisher: "IEC" })?.id).toBe("ik-iec-62262");
    expect(findStandardGuide({ standard: "IEC 60079 Series", publisher: "IEC" })?.id).toBe(
      "atex-iecex",
    );
    expect(
      findStandardGuide({ standard: "Directive 2014/34/EU (ATEX)", publisher: "EU" })?.id,
    ).toBe("atex-iecex");
    expect(findStandardGuide({ standard: "VGB-B 105 (KKS)", publisher: "VGB" })?.id).toBe(
      "vgb-kks",
    );
    expect(findStandardGuide({ standard: "NAMUR NE 43", publisher: "NAMUR" })?.id).toBe("namur");
    expect(findStandardGuide({ standard: "EIA-96", publisher: "EIA" })?.id).toBe("eia");
    expect(findStandardGuide({ standard: "DIN VDE 0276", publisher: "DIN" })?.id).toBe("din");
    expect(findStandardGuide({ standard: "EN 62444", publisher: "EN" })?.id).toBe("en");
    expect(findStandardGuide({ standard: "ISA-5.1", publisher: "ISA" })?.id).toBe("isa");
    expect(findStandardGuide({ standard: "IEC 61508 / IEC 61511", publisher: "IEC" })?.id).toBe(
      "iec",
    );
    expect(findStandardGuide({ standard: "NEMA 250", publisher: "NEMA" })?.id).toBe("nema");
    expect(
      findStandardGuide({ standard: "IEEE Std 141 / IEC 60831-1", publisher: "IEEE" })?.id,
    ).toBe("ieee");
    expect(findStandardGuide({ standard: "IEC 60751", publisher: "IEC" })?.id).toBe("iec");

    // Word-boundary IP/IK rating checks (including IP20-IP44 and negative substring matches)
    for (const ipStd of ["IP20", "IP44", "IP65", "IP69K", "IEC 60529"]) {
      expect(findStandardGuide({ standard: ipStd, publisher: "IEC" })?.id).toBe("ip-iec-60529");
    }
    for (const ikStd of ["IK08", "IK10", "IEC 62262"]) {
      expect(findStandardGuide({ standard: ikStd, publisher: "IEC" })?.id).toBe("ik-iec-62262");
    }
    expect(findStandardGuide({ standard: "PIP600", publisher: "ISO" })?.id).toBe("iso");
    expect(findStandardGuide({ standard: "SIK08", publisher: "ISO" })?.id).toBe("iso");

    // Persian copy accuracy checks
    expect(getStandardGuideById("ip-iec-60529")?.summary.fa).toContain("دورقمی");
    expect(getStandardGuideById("ip-iec-60529")?.summary.fa).not.toContain("دوزبانه");
    expect(getStandardGuideById("api")?.howToRead.fa).toContain("سری 5");
    expect(getStandardGuideById("api")?.howToRead.fa).toContain("سری 600");
  });
});
