import { type CalculationSheet, ISO_7200_STANDARD_REF } from "@metra/engineering-core";
import { describe, expect, it } from "vitest";
import {
  isolatePdfLtrRuns,
  measureProjectNotesLayout,
  paginateCalculationSheets,
  splitOversizedSheet,
} from "./canvasRenderer";
import { encodePdfString, packageJpegPagesToPdf } from "./pdfPackager";

// Minimal valid JPEG SOI + APP0 + EOI stub bytes for packager verification
const SAMPLE_JPEG = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
  0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
]);

function decodeLatin1(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += String.fromCharCode(bytes[i] ?? 0);
  }
  return out;
}

describe("pdfPackager (zero-dependency PDF-1.4 A4 writer)", () => {
  it("encodes pure ASCII titles as literal strings and Persian/Unicode titles as UTF-16BE BOM hex", () => {
    expect(encodePdfString("METRA (v1.0)")).toBe("(METRA \\(v1.0\\))");
    const fa = encodePdfString("پمپ");
    expect(fa.startsWith("<FEFF")).toBe(true);
    expect(fa.endsWith(">")).toBe(true);
    // "پ" = U+067E, "م" = U+0645, "پ" = U+067E
    expect(fa).toBe("<FEFF067E0645067E>");
  });

  it("packages 1-page and 3-page A4 PDFs with exact byte-offset xref table", () => {
    const onePage = packageJpegPagesToPdf(
      [{ jpegBytes: SAMPLE_JPEG, widthPx: 1240, heightPx: 1754 }],
      { title: "برگه محاسبات MTR-PRJ-001" },
    );
    const oneText = decodeLatin1(onePage);

    expect(oneText.startsWith("%PDF-1.4\n")).toBe(true);
    expect(oneText).toContain("/MediaBox [0 0 595.28 841.89]");
    expect(oneText).toContain("/Count 1");
    expect(oneText).toContain("/Title <FEFF");
    expect(oneText.trimEnd().endsWith("%%EOF")).toBe(true);

    // Verify startxref points directly to "xref\n" and every xref entry matches "<objNum> 0 obj\n"
    const startXrefMatch = oneText.match(/startxref\n(\d+)\n%%EOF/);
    expect(startXrefMatch).not.toBeNull();
    const xrefPos = Number(startXrefMatch?.[1]);
    expect(oneText.slice(xrefPos, xrefPos + 5)).toBe("xref\n");

    const threePage = packageJpegPagesToPdf(
      [
        { jpegBytes: SAMPLE_JPEG, widthPx: 1240, heightPx: 1754 },
        { jpegBytes: SAMPLE_JPEG, widthPx: 1240, heightPx: 1754 },
        { jpegBytes: SAMPLE_JPEG, widthPx: 1240, heightPx: 1754 },
      ],
      { title: "METRA-PRJ-003" },
    );
    const threeText = decodeLatin1(threePage);
    expect(threeText).toContain("/Count 3");
    const threeXrefPos = Number(threeText.match(/startxref\n(\d+)\n%%EOF/)?.[1]);
    expect(threeText.slice(threeXrefPos, threeXrefPos + 5)).toBe("xref\n");

    const xrefSection = threeText.slice(threeXrefPos).split("trailer")[0] ?? "";
    const lines = xrefSection.split("\n");
    // "xref", "0 13", entry 0 (free) + 12 objects (3 base + 3*3 page objs) + trailing empty string
    expect(lines[1]).toBe("0 13");
    expect(lines.length).toBe(16);

    for (let objNum = 1; objNum <= 12; objNum++) {
      const entry = lines[2 + objNum] ?? "";
      expect(entry.length).toBe(19); // 10 digits + space + 5 digits + space + n + trailing space (+ \n = 20 bytes)
      const offset = Number(entry.slice(0, 10));
      expect(threeText.slice(offset, offset + `${objNum} 0 obj\n`.length)).toBe(
        `${objNum} 0 obj\n`,
      );
    }
  });

  it("throws when called with zero pages", () => {
    expect(() => packageJpegPagesToPdf([], { title: "Empty" })).toThrow();
  });

  it("splits oversized calculation sheets (>28 rows) cleanly across continuation pages", () => {
    const oversized: CalculationSheet = {
      id: "calc-big",
      projectId: "prj-1",
      moduleId: "mechanical",
      toolTitle: { fa: "جدول بزرگ ۴۵ ردیفی", en: "Large 45-Row Calculation" },
      route: "/mechanical",
      standardRefs: [ISO_7200_STANDARD_REF],
      inputs: Array.from({ length: 45 }, (_, i) => ({
        label: { fa: `ورودی ${i + 1}`, en: `Input ${i + 1}` },
        value: String(i + 1),
        unit: "mm",
        isCode: true,
      })),
      outputs: Array.from({ length: 45 }, (_, i) => ({
        label: { fa: `خروجی ${i + 1}`, en: `Output ${i + 1}` },
        value: String((i + 1) * 2),
        unit: "MPa",
        isCode: true,
      })),
      verdict: { status: "nominal", label: { fa: "معتبر", en: "Valid" } },
      userNote: "Continuation note should appear on the final slice only.",
      frozen: false,
      order: 0,
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
    };

    const slices = splitOversizedSheet(oversized, 28);
    expect(slices).toHaveLength(2);
    expect(slices[0]?.isContinuation).toBe(false);
    expect(slices[0]?.sheet.inputs).toHaveLength(28);
    expect(slices[0]?.sheet.verdict).toBeUndefined();
    expect(slices[0]?.sheet.userNote).toBe("");
    expect(slices[1]?.isContinuation).toBe(true);
    expect(slices[1]?.sheet.inputs).toHaveLength(17);
    expect(slices[1]?.sheet.verdict?.status).toBe("nominal");
    expect(slices[1]?.sheet.userNote).toContain("Continuation note");

    const plans = paginateCalculationSheets([oversized], {
      includeNotes: true,
      includeStandardsTable: true,
      language: "both",
      uniqueRefsCount: 2,
      maxRowsPerSlice: 28,
    });
    expect(plans.length).toBeGreaterThanOrEqual(2);
    expect(plans.some((p) => p.items.some((item) => item.isContinuation))).toBe(true);
    expect(plans.at(-1)?.showSignOff).toBe(true);
  });

  it("isolates parenthetical Latin tokens and project codes cleanly for RTL PDF rendering (QA-111)", () => {
    expect(isolatePdfLtrRuns("برگه محاسبات مهندسی (ISO 7200)")).toBe(
      "برگه محاسبات مهندسی \u2066(ISO 7200)\u2069",
    );
    expect(isolatePdfLtrRuns("چندرشته‌ای (Multi-Discipline)")).toBe(
      "چندرشته‌ای \u2066(Multi-Discipline)\u2069",
    );
    expect(isolatePdfLtrRuns("MTR-PRJ-001 — پروژه نمونه")).toBe(
      "\u2066MTR-PRJ-001\u2069 — پروژه نمونه",
    );
    expect(isolatePdfLtrRuns("آب دریا (< 50 °C)")).toBe("آب دریا \u2066(< 50 °C)\u2069");
  });

  it("preserves bilingual multi-paragraph Executive Summary separation and per-script alignment (M-06)", () => {
    const layout = measureProjectNotesLayout(
      null,
      "English summary paragraph per ISO 7200.\n\nخلاصه فنی فارسی مطابق با استاندارد ISO 7200.",
      true,
      "both",
    );
    expect(layout.boxH).toBeGreaterThan(0);
    expect(layout.lines.length).toBeGreaterThanOrEqual(2);
    expect(layout.lines[0]?.align).toBe("left");
    expect(layout.lines[0]?.isGapBefore).toBe(false);
    const faLine = layout.lines.find((l) => l.align === "right");
    expect(faLine).toBeDefined();
    expect(faLine?.isGapBefore).toBe(true);
    expect(faLine?.text).toContain("خلاصه فنی فارسی");

    const disabled = measureProjectNotesLayout(null, "Some text\n\nمتن", false, "both");
    expect(disabled.boxH).toBe(0);
    expect(disabled.lines).toEqual([]);
  });
});
