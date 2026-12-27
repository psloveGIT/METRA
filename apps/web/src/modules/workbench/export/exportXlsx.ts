import {
  type CalculationSheet,
  formatCalculationFieldValue,
  formatIso7200DocNumber,
  type WorkbenchProject,
} from "@metra/engineering-core";
import { DISCIPLINE_LABELS } from "../copy";
import type { ReportLanguage } from "../pdf/canvasRenderer";

export interface XlsxExportOptions {
  readonly project: WorkbenchProject;
  readonly sheets: readonly CalculationSheet[];
  readonly language: ReportLanguage;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = (CRC32_TABLE[(crc ^ (bytes[i] ?? 0)) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function stripIllegalXml10Chars(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code === 0x09 || code === 0x0a || code === 0x0d || (code >= 0x20 && code !== 0x7f)) {
      out += input[i] ?? "";
    }
  }
  return out;
}

function xmlEscape(raw: string): string {
  return stripIllegalXml10Chars(String(raw ?? ""))
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colRef(index0: number): string {
  let n = index0 + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function buildWorksheetXml(
  rows: ReadonlyArray<ReadonlyArray<string>>,
  rtl: boolean,
  headerRowIndices: ReadonlySet<number>,
): string {
  const rowXml = rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1;
      const styleAttr = headerRowIndices.has(rIdx) ? ' s="1"' : "";
      const cellXml = cells
        .map((val, cIdx) => {
          const ref = `${colRef(cIdx)}${rNum}`;
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${xmlEscape(val)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rNum}">${cellXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"${rtl ? ' rightToLeft="1"' : ""}/></sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <sheetData>${rowXml}</sheetData>
</worksheet>`;
}

interface ZipEntryInput {
  readonly name: string;
  readonly content: string;
}

/**
 * Pure-TS minimal stored (method 0) PK-ZIP writer with exact CRC-32 & UTF-8 flag (0x0800).
 */
function buildStoredZip(entries: readonly ZipEntryInput[]): Uint8Array {
  const enc = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const dataBytes = enc.encode(entry.content);
    const checksum = crc32(dataBytes);

    const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract
    lv.setUint16(6, 0x0800, true); // General purpose bit flag: UTF-8
    lv.setUint16(8, 0, true); // Compression method: stored
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0x5421, true); // Mod date
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    local.set(dataBytes, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory file header signature
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) {
    out.set(p, pos);
    pos += p.length;
  }
  for (const p of centralParts) {
    out.set(p, pos);
    pos += p.length;
  }
  out.set(eocd, pos);
  return out;
}

function pickTitle(
  text: { readonly fa: string; readonly en: string },
  lang: ReportLanguage,
): string {
  if (lang === "fa") return text.fa;
  if (lang === "en") return text.en;
  return text.en === text.fa ? text.en : `${text.en} / ${text.fa}`;
}

export function buildProjectXlsxBytes(opts: XlsxExportOptions): Uint8Array {
  const { project, sheets, language } = opts;
  const isFa = language === "fa";
  const docNo = formatIso7200DocNumber(project.code, project.revision);

  const sheet1Rows: string[][] = [
    [isFa ? "مشخصات پروژه (ISO 7200)" : "Project Metadata (ISO 7200)", ""],
    [isFa ? "شماره مدرک" : "ISO 7200 Doc No.", docNo],
    [isFa ? "کد پروژه" : "Project Code", project.code],
    [isFa ? "عنوان پروژه" : "Title", project.title],
    [isFa ? "کارفرما" : "Client", project.client],
    [
      isFa ? "رشته مهندسی" : "Discipline",
      pickTitle(DISCIPLINE_LABELS[project.discipline], language),
    ],
    [isFa ? "مهندس تهیه‌کننده" : "Prepared By", project.engineer],
    [isFa ? "ویرایش فعلی" : "Revision", project.revision],
    [isFa ? "وضعیت مدرک" : "Document Status", project.docStatus ?? "IFA"],
    [isFa ? "خلاصه فنی / یادداشت" : "Executive Summary / Notes", project.notes],
    [],
    [
      isFa ? "تاریخچه ویرایش‌ها" : "Revision History",
      isFa ? "تاریخ" : "Date",
      isFa ? "وضعیت" : "Status",
      isFa ? "شرح تغییر" : "Description",
      isFa ? "توسط" : "By",
    ],
  ];

  const revHeaderIdx = sheet1Rows.length - 1;
  for (const rev of project.revisionHistory ?? []) {
    sheet1Rows.push([rev.rev, rev.date, rev.status, rev.description, rev.by]);
  }

  const sheet2Rows: string[][] = [
    [
      isFa ? "ردیف" : "Sheet #",
      isFa ? "ماژول" : "Module",
      isFa ? "ابزار محاسباتی" : "Tool",
      isFa ? "بخش" : "Section",
      isFa ? "پارامتر" : "Parameter",
      isFa ? "مقدار" : "Value",
      isFa ? "یکا" : "Unit",
      isFa ? "نتیجه / حکم" : "Verdict",
      isFa ? "استاندارد مرجع" : "Standards",
      isFa ? "قفل‌شده" : "Frozen",
      isFa ? "یادداشت مهندس" : "Note",
    ],
  ];

  sheets.forEach((sheet, idx) => {
    const stds = sheet.standardRefs.map((r) => `${r.standard} (${r.edition})`).join("; ");
    const verdict = sheet.verdict ? pickTitle(sheet.verdict.label, language) : "";
    const tool = pickTitle(sheet.toolTitle, language);
    const frozenLabel = sheet.frozen ? (isFa ? "بله" : "YES") : isFa ? "خیر" : "NO";

    for (const f of sheet.inputs) {
      sheet2Rows.push([
        String(idx + 1),
        sheet.moduleId,
        tool,
        isFa ? "ورودی" : "Input",
        pickTitle(f.label, language),
        formatCalculationFieldValue(f.value, language),
        f.unit ?? "",
        verdict,
        stds,
        frozenLabel,
        sheet.userNote,
      ]);
    }
    for (const f of sheet.outputs) {
      sheet2Rows.push([
        String(idx + 1),
        sheet.moduleId,
        tool,
        isFa ? "نتیجه" : "Output",
        pickTitle(f.label, language),
        formatCalculationFieldValue(f.value, language),
        f.unit ?? "",
        verdict,
        stds,
        frozenLabel,
        sheet.userNote,
      ]);
    }
    if (sheet.inputs.length === 0 && sheet.outputs.length === 0) {
      sheet2Rows.push([
        String(idx + 1),
        sheet.moduleId,
        tool,
        isFa ? "خلاصه" : "Summary",
        "—",
        "—",
        "",
        verdict,
        stds,
        frozenLabel,
        sheet.userNote,
      ]);
    }
  });

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${isFa ? "مشخصات پروژه" : "Project Info"}" sheetId="1" r:id="rId1"/>
    <sheet name="${isFa ? "محاسبات" : "Calculations"}" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>`;

  return buildStoredZip([
    { name: "[Content_Types].xml", content: contentTypes },
    { name: "_rels/.rels", content: rootRels },
    { name: "xl/workbook.xml", content: workbook },
    { name: "xl/_rels/workbook.xml.rels", content: workbookRels },
    { name: "xl/styles.xml", content: styles },
    {
      name: "xl/worksheets/sheet1.xml",
      content: buildWorksheetXml(sheet1Rows, isFa, new Set([0, revHeaderIdx])),
    },
    {
      name: "xl/worksheets/sheet2.xml",
      content: buildWorksheetXml(sheet2Rows, isFa, new Set([0])),
    },
  ]);
}

export function exportProjectXlsx(opts: XlsxExportOptions): {
  readonly filename: string;
  readonly byteLength: number;
} {
  const bytes = buildProjectXlsxBytes(opts);
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const cleanCode = opts.project.code.replace(/[^A-Za-z0-9-_]+/g, "-") || "METRA";
  const cleanRev = opts.project.revision.replace(/[^A-Za-z0-9]+/g, "") || "Rev0";
  const filename = `${cleanCode}-Calculations-${cleanRev}.xlsx`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);

  return { filename, byteLength: bytes.byteLength };
}
