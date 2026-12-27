import {
  deduplicateBookmarksByRoute,
  formatCalculationFieldValue,
  formatIso7200DocNumber,
  ISO_7200_STANDARD_REF,
  isSafeCompanyLogoDataUrl,
  MAX_COMPANY_LOGO_DATA_URL_LEN,
  normalizeBookmarkRoute,
  parseWorkspaceBackup,
  sanitizeCompanyLogoDataUrl,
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
      // Backward-compatible defaults for legacy Phase 6 backups
      expect(parsed.data.projects[0]?.docStatus).toBe("IFA");
      expect(parsed.data.projects[0]?.revisionHistory).toEqual([]);
      expect(parsed.data.calculationSheets[0]?.frozen).toBe(false);
    }

    // Round-trip Phase 7B Pro fields (docStatus, revisionHistory, companyLogoDataUrl, frozen)
    const proBackup = {
      ...valid,
      projects: [
        {
          ...valid.projects[0],
          docStatus: "IFC",
          revisionHistory: [
            {
              id: "rev-1",
              rev: "Rev. A",
              date: "2026-12-27",
              status: "IFC",
              description: "Issued for Construction",
              by: "Lead Eng",
            },
          ],
          companyLogoDataUrl: "data:image/png;base64,iVBORw0KGgo=",
        },
      ],
      calculationSheets: [
        {
          ...valid.calculationSheets[0],
          frozen: true,
        },
      ],
    };
    const proParsed = parseWorkspaceBackup(JSON.stringify(proBackup));
    expect(proParsed.ok).toBe(true);
    if (proParsed.ok) {
      expect(proParsed.data.projects[0]?.docStatus).toBe("IFC");
      expect(proParsed.data.projects[0]?.revisionHistory).toHaveLength(1);
      expect(proParsed.data.projects[0]?.companyLogoDataUrl).toBe(
        "data:image/png;base64,iVBORw0KGgo=",
      );
      expect(proParsed.data.calculationSheets[0]?.frozen).toBe(true);
      expect(JSON.stringify(proParsed.data)).not.toContain("apiKey");
      expect(JSON.stringify(proParsed.data)).not.toContain("aiMessages");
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

  it("sanitizes companyLogoDataUrl strictly blocking SVG XSS, javascript:, non-base64 & oversized URLs", () => {
    const validPng = "data:image/png;base64,iVBORw0KGgo=";
    const validJpeg = "data:image/jpeg;base64,/9j/4AAQ=";
    const validWebp = "data:image/webp;base64,UklGRh4=";
    expect(isSafeCompanyLogoDataUrl(validPng)).toBe(true);
    expect(sanitizeCompanyLogoDataUrl(validJpeg)).toBe(validJpeg);
    expect(sanitizeCompanyLogoDataUrl(validWebp)).toBe(validWebp);

    const svgXss = "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+";
    expect(sanitizeCompanyLogoDataUrl(svgXss)).toBeUndefined();
    expect(sanitizeCompanyLogoDataUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeCompanyLogoDataUrl("data:image/png;base64,not!valid")).toBeUndefined();
    expect(
      sanitizeCompanyLogoDataUrl(
        `data:image/png;base64,${"A".repeat(MAX_COMPANY_LOGO_DATA_URL_LEN)}`,
      ),
    ).toBeUndefined();

    const badBackup = parseWorkspaceBackup(
      JSON.stringify({
        schemaVersion: 1,
        app: "METRA",
        exportedAt: "2026-12-27T00:00:00.000Z",
        projects: [
          {
            id: "prj-xss",
            code: "MTR-XSS",
            title: "XSS Test",
            client: "",
            discipline: "mechanical",
            engineer: "",
            revision: "Rev. 0",
            companyLogoDataUrl: svgXss,
            notes: "",
            createdAt: 1700000000000,
            updatedAt: 1700000000000,
          },
        ],
        calculationSheets: [],
        bookmarks: [],
      }),
    );
    expect(badBackup.ok).toBe(false);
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
