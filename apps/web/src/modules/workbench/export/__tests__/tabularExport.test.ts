import {
  type CalculationSheet,
  ISO_7200_STANDARD_REF,
  type WorkbenchProject,
} from "@metra/engineering-core";
import { describe, expect, it } from "vitest";
import { buildProjectCsv, sanitizeCsvCell } from "../exportCsv";
import { buildProjectXlsxBytes, crc32 } from "../exportXlsx";

const SAMPLE_PROJECT: WorkbenchProject = {
  id: "prj-exp-1",
  code: "MTR-EXP-01",
  title: "واحد ۲ نیروگاه — Pump Package",
  client: "Power Utility",
  discipline: "mechanical",
  engineer: "A. Engineer",
  revision: "Rev. A",
  docStatus: "IFC",
  revisionHistory: [
    {
      id: "r1",
      rev: "Rev. A",
      date: "2026-12-27",
      status: "IFC",
      description: "تأیید نهایی",
      by: "A. Engineer",
    },
  ],
  notes: "خلاصه فنی پمپ سانتریفیوژ",
  createdAt: 1700000000000,
  updatedAt: 1700000000000,
};

const SAMPLE_SHEETS: readonly CalculationSheet[] = [
  {
    id: "s1",
    projectId: "prj-exp-1",
    moduleId: "plant-equipment",
    toolTitle: { fa: "پمپ API 610", en: "API 610 Pump" },
    route: "/plant-equipment?tab=pumps",
    standardRefs: [ISO_7200_STANDARD_REF],
    inputs: [{ label: { fa: "دبی", en: "Flow" }, value: "100", unit: "m³/h", isCode: true }],
    outputs: [
      {
        label: { fa: "توان شفت", en: "Shaft Power" },
        value: "22.5",
        unit: "kW",
        highlight: true,
        isCode: true,
      },
    ],
    verdict: { status: "nominal", label: { fa: "ایمن", en: "Safe" } },
    userNote: '=SUM(A1:A2), "quoted"',
    frozen: true,
    order: 0,
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  },
];

describe("MOD-08 Pro — Offline Tabular Exporters (.xlsx & .csv)", () => {
  it("generates UTF-8 BOM CSV with RFC-4180 quoting and formula-injection escaping", () => {
    expect(sanitizeCsvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(sanitizeCsvCell("+123")).toBe("'+123");
    expect(sanitizeCsvCell("@cmd")).toBe("'@cmd");
    expect(sanitizeCsvCell("-12.5")).toBe("-12.5");
    expect(sanitizeCsvCell("-formula")).toBe("'-formula");
    expect(sanitizeCsvCell('a, "b"')).toBe('"a, ""b"""');

    const csv = buildProjectCsv({
      project: SAMPLE_PROJECT,
      sheets: SAMPLE_SHEETS,
      language: "fa",
    });
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("MTR-EXP-01");
    expect(csv).toContain("IFC");
    expect(csv).toContain("پمپ API 610");
    expect(csv).toContain(`"'=SUM(A1:A2), ""quoted"""`);
    expect(csv).toContain("YES");
  });

  it("computes exact IEEE 802.3 CRC-32 and builds valid OpenXML .xlsx PK-ZIP binary", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);

    const bytes = buildProjectXlsxBytes({
      project: SAMPLE_PROJECT,
      sheets: SAMPLE_SHEETS,
      language: "fa",
    });
    // PK\x03\x04 local header signature
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);

    // EOCD signature near end of archive
    const eocdOffset = bytes.length - 22;
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    expect(dv.getUint32(eocdOffset, true)).toBe(0x06054b50);
    expect(dv.getUint16(eocdOffset + 8, true)).toBe(7);

    const decoded = new TextDecoder("utf-8").decode(bytes);
    expect(decoded).toContain("[Content_Types].xml");
    expect(decoded).toContain("xl/worksheets/sheet1.xml");
    expect(decoded).toContain("xl/worksheets/sheet2.xml");
    expect(decoded).toContain('rightToLeft="1"');
    expect(decoded).toContain("پمپ API 610");
    expect(decoded).toContain("IFC");
    expect(decoded).toContain("تأیید نهایی");
    expect(decoded).toContain("مکانیک");
  });

  it("strips illegal XML 1.0 control chars in XLSX, preserves legal newlines, emits empty-sheet Summary row, and localizes discipline", () => {
    const projectWithCtrl: WorkbenchProject = {
      ...SAMPLE_PROJECT,
      discipline: "piping",
      notes: "Line 1\x00\x0b\x1f\x7f\nLine 2",
    };
    const emptySheet: CalculationSheet = {
      id: "s-empty",
      projectId: SAMPLE_PROJECT.id,
      moduleId: "plant-equipment",
      toolTitle: { fa: "پمپ API 610", en: "API 610 Pump" },
      route: "/plant-equipment?tab=pumps",
      standardRefs: [ISO_7200_STANDARD_REF],
      inputs: [],
      outputs: [],
      verdict: { status: "nominal", label: { fa: "ایمن", en: "Safe" } },
      userNote: "Manual\x0bNote\x1eText",
      frozen: true,
      order: 0,
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
    };
    const csvEn = buildProjectCsv({
      project: projectWithCtrl,
      sheets: [emptySheet],
      language: "en",
    });
    expect(csvEn).toContain("Discipline,Piping");
    expect(csvEn).not.toContain("Discipline,piping");

    const csvFa = buildProjectCsv({
      project: projectWithCtrl,
      sheets: [emptySheet],
      language: "fa",
    });
    expect(csvFa).toContain("لوله‌کشی (Piping)");

    const xlsxBytes = buildProjectXlsxBytes({
      project: projectWithCtrl,
      sheets: [emptySheet],
      language: "en",
    });
    const dv = new DataView(xlsxBytes.buffer, xlsxBytes.byteOffset, xlsxBytes.byteLength);
    const dec = new TextDecoder("utf-8");
    const entries = new Map<string, string>();
    let off = 0;
    while (off + 30 <= xlsxBytes.length && dv.getUint32(off, true) === 0x04034b50) {
      const dataLen = dv.getUint32(off + 18, true);
      const nameLen = dv.getUint16(off + 26, true);
      const extraLen = dv.getUint16(off + 28, true);
      const name = dec.decode(xlsxBytes.subarray(off + 30, off + 30 + nameLen));
      const start = off + 30 + nameLen + extraLen;
      entries.set(name, dec.decode(xlsxBytes.subarray(start, start + dataLen)));
      off = start + dataLen;
    }
    const sheet1Xml = entries.get("xl/worksheets/sheet1.xml") ?? "";
    const sheet2Xml = entries.get("xl/worksheets/sheet2.xml") ?? "";
    expect(sheet1Xml).toContain("Line 1\nLine 2");
    expect(sheet2Xml).toContain("ManualNoteText");
    expect(sheet2Xml).toContain(">Summary<");
    expect(sheet1Xml).toContain(">Piping<");
    for (const xml of [sheet1Xml, sheet2Xml]) {
      for (let i = 0; i < xml.length; i++) {
        const c = xml.charCodeAt(i);
        const legal = c === 0x09 || c === 0x0a || c === 0x0d || (c >= 0x20 && c !== 0x7f);
        expect(legal, `illegal XML 1.0 char 0x${c.toString(16)} at ${i}`).toBe(true);
      }
    }
  });
});
