import {
  deduplicateBookmarksByRoute,
  formatCalculationFieldValue,
  formatIso7200DocNumber,
  ISO_7200_STANDARD_REF,
  normalizeBookmarkRoute,
  parseWorkspaceBackup,
  WorkspaceBackupSchema,
} from "@metra/engineering-core";
import { describe, expect, it } from "vitest";

describe("MOD-08 workbench core schemas & ISO 7200 helpers", () => {
  it("exports verified ISO 7200 standard reference", () => {
    expect(ISO_7200_STANDARD_REF.standard).toBe("ISO 7200");
    expect(ISO_7200_STANDARD_REF.edition).toBe("2004");
    expect(ISO_7200_STANDARD_REF.publisher).toBe("ISO");
    expect(ISO_7200_STANDARD_REF.verifiedByTest).toBe(true);
  });

  it("formats ISO 7200 document numbers deterministically", () => {
    expect(formatIso7200DocNumber("MTR-PRJ-001", "Rev. 0")).toBe("MTR-CALC-MTR-PRJ-001-REV0");
    expect(formatIso7200DocNumber(" unit 4/boiler ", "A")).toBe("MTR-CALC-UNIT-4-BOILER-A");
    expect(formatIso7200DocNumber("", "")).toBe("MTR-CALC-PRJ-REV0");
  });

  it("normalizes bookmark routes cleanly", () => {
    expect(normalizeBookmarkRoute("#/mechanical/?tab=iso286&d=50")).toBe(
      "/mechanical?d=50&tab=iso286",
    );
    expect(normalizeBookmarkRoute("converter")).toBe("/converter");
    expect(normalizeBookmarkRoute("#/")).toBe("/");
  });

  it("validates workspace JSON backups and rejects invalid payloads safely", () => {
    const valid = {
      schemaVersion: 1,
      app: "METRA",
      exportedAt: "2026-12-26T12:00:00.000Z",
      projects: [
        {
          id: "prj-1",
          code: "MTR-PRJ-001",
          title: "Unit 2 Feedwater",
          client: "Power Co",
          discipline: "mechanical",
          engineer: "A. Engineer",
          revision: "Rev. 0",
          notes: "",
          createdAt: 1700000000000,
          updatedAt: 1700000000000,
        },
      ],
      calculationSheets: [
        {
          id: "sheet-1",
          projectId: "prj-1",
          moduleId: "mechanical",
          toolTitle: { fa: "تلرانس ISO 286", en: "ISO 286 Fit" },
          route: "/mechanical?tab=iso286",
          standardRefs: [ISO_7200_STANDARD_REF],
          inputs: [{ label: { fa: "قطر", en: "Diameter" }, value: "50", unit: "mm" }],
          outputs: [
            {
              label: { fa: "لقی", en: "Clearance" },
              value: "+9 to +50",
              unit: "µm",
              highlight: true,
            },
          ],
          verdict: { status: "nominal", label: { fa: "لقی آزاد", en: "Clearance fit" } },
          userNote: "Shaft bearing seat",
          order: 0,
          createdAt: 1700000000000,
          updatedAt: 1700000000000,
        },
      ],
      bookmarks: [
        {
          id: "bm-1",
          route: "/mechanical?tab=iso286",
          moduleId: "mechanical",
          title: { fa: "مکانیک", en: "Mechanical" },
          createdAt: 1700000000000,
        },
      ],
    };

    expect(WorkspaceBackupSchema.safeParse(valid).success).toBe(true);
    const parsed = parseWorkspaceBackup(JSON.stringify(valid));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.projects).toHaveLength(1);
      expect(parsed.data.calculationSheets).toHaveLength(1);
    }

    const badJson = parseWorkspaceBackup("{broken json");
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) expect(badJson.error).toBe("invalid-json");

    const badSchema = parseWorkspaceBackup(
      JSON.stringify({ schemaVersion: 2, app: "OTHER", projects: [] }),
    );
    expect(badSchema.ok).toBe(false);
    if (!badSchema.ok) expect(badSchema.error).toBe("invalid-schema");

    // Reject orphaned calculationSheets referencing non-existent projectId
    const orphanBackup = {
      ...valid,
      calculationSheets: [
        {
          ...valid.calculationSheets[0],
          projectId: "prj-missing",
        },
      ],
    };
    const orphanRes = parseWorkspaceBackup(JSON.stringify(orphanBackup));
    expect(orphanRes.ok).toBe(false);
    if (!orphanRes.ok) {
      expect(orphanRes.error).toBe("invalid-schema");
      expect(orphanRes.details).toContain("calculationSheets.0.projectId");
    }
  });

  it("deduplicates bookmarks by normalized route and formats bilingual field values", () => {
    const deduped = deduplicateBookmarksByRoute([
      {
        id: "bm-old",
        route: "#/mechanical/?tab=iso286&d=50",
        moduleId: "mechanical",
        title: { fa: "قدیمی", en: "Old" },
        createdAt: 1000,
      },
      {
        id: "bm-new",
        route: "/mechanical?d=50&tab=iso286",
        moduleId: "mechanical",
        title: { fa: "جدید", en: "New" },
        createdAt: 2000,
      },
      {
        id: "bm-other",
        route: "/converter",
        moduleId: "converter",
        title: { fa: "مبدل", en: "Converter" },
        createdAt: 1500,
      },
    ]);
    expect(deduped).toHaveLength(2);
    expect(deduped[0]?.id).toBe("bm-new");
    expect(deduped[0]?.route).toBe("/mechanical?d=50&tab=iso286");
    expect(deduped[1]?.id).toBe("bm-other");

    expect(formatCalculationFieldValue("42.5", "fa")).toBe("42.5");
    expect(formatCalculationFieldValue({ fa: "فولاد", en: "Steel" }, "fa")).toBe("فولاد");
    expect(formatCalculationFieldValue({ fa: "فولاد", en: "Steel" }, "en")).toBe("Steel");
    expect(formatCalculationFieldValue({ fa: "فولاد", en: "Steel" }, "both")).toBe("Steel / فولاد");
    expect(formatCalculationFieldValue({ fa: "PT100", en: "PT100" }, "both")).toBe("PT100");
  });
});
