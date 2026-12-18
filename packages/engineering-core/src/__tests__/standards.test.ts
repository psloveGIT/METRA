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
});
