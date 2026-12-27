import { describe, expect, it } from "vitest";
import {
  definePlannedStandardRef,
  defineStandardRef,
  formatStandardCitation,
  isVerifiedStandardRef,
  StandardReferenceSchema,
} from "../standards.js";

describe("StandardReferenceSchema governance", () => {
  it("validates approved authoritative standard references", () => {
    const ref = defineStandardRef({
      standard: "BIPM SI Brochure",
      edition: "9th Ed. (2019)",
      publisher: "BIPM",
      clause: "Section 2.2.1",
      verifiedByTest: true,
    });

    const ralRef = defineStandardRef({
      standard: "RAL Classic",
      edition: "213 Colors",
      publisher: "RAL gGmbH",
      verifiedByTest: true,
    });

    expect(Object.isFrozen(ref)).toBe(true);
    expect(isVerifiedStandardRef(ref)).toBe(true);
    expect(isVerifiedStandardRef(ralRef)).toBe(true);
    expect(formatStandardCitation(ref)).toBe("BIPM SI Brochure (9th Ed. (2019)) — Section 2.2.1");
  });

  it("distinguishes planned standard references from test-verified ones", () => {
    const planned = definePlannedStandardRef({
      standard: "ISO 9712",
      edition: "2021",
      publisher: "ISO",
    });

    expect(Object.isFrozen(planned)).toBe(true);
    expect(planned.status).toBe("planned");
    expect(isVerifiedStandardRef(planned)).toBe(false);
  });

  it("approves expanded industrial, power-plant, and regional publishers", () => {
    const addedPublishers = [
      "API",
      "TEMA",
      "ISIRI",
      "IPS",
      "MSS",
      "BS",
      "GOST",
      "VGB",
      "IAPWS",
      "ASHRAE",
      "HI",
    ] as const;

    for (const publisher of addedPublishers) {
      const verified = defineStandardRef({
        standard: `${publisher} Ref`,
        edition: "2024",
        publisher,
        verifiedByTest: true,
      });
      const planned = definePlannedStandardRef({
        standard: `${publisher} Planned`,
        edition: "2024",
        publisher,
      });
      expect(isVerifiedStandardRef(verified)).toBe(true);
      expect(isVerifiedStandardRef(planned)).toBe(false);
      expect(planned.status).toBe("planned");
    }
  });

  it("rejects unapproved publishers and unverified StandardReferenceSchema payloads", () => {
    for (const publisher of ["UnverifiedPress", "RAL", "ATEX"]) {
      const badPublisher = StandardReferenceSchema.safeParse({
        standard: "Sample Table",
        edition: "2024",
        publisher,
        verifiedByTest: true,
      });
      expect(badPublisher.success).toBe(false);
    }

    const unverified = StandardReferenceSchema.safeParse({
      standard: "ASME B36.10M",
      edition: "2022",
      publisher: "ASME",
      verifiedByTest: false,
    });
    expect(unverified.success).toBe(false);
  });

  it("accepts optional Persian clauseFa and notesFa fields cleanly", () => {
    const ref = defineStandardRef({
      standard: "NACE MR0175 / ISO 15156-3",
      edition: "2020",
      publisher: "NACE",
      clause: "Section A.2",
      clauseFa: "بخش A.2",
      notes: "PREN_W reference.",
      notesFa: "مرجع PREN_W برای آلیاژهای مقاوم به خوردگی.",
      verifiedByTest: true,
    });
    expect(ref.clauseFa).toBe("بخش A.2");
    expect(ref.notesFa).toContain("PREN_W");

    const planned = definePlannedStandardRef({
      standard: "ISO 12944",
      edition: "2018",
      publisher: "ISO",
      clauseFa: "بخش ۵",
      notesFa: "پوشش‌های محافظتی.",
    });
    expect(planned.clauseFa).toBe("بخش ۵");
    expect(planned.notesFa).toBe("پوشش‌های محافظتی.");
  });
});
