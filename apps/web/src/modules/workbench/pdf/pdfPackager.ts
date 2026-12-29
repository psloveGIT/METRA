/**
 * Pure zero-dependency PDF-1.4 A4 page packager.
 * Embeds pre-rendered JPEG A4 pages (100% browser HarfBuzz-shaped) into a valid
 * multi-page PDF binary with exact byte-offset xref table and UTF-16BE metadata.
 */

export interface PdfJpegPage {
  readonly jpegBytes: Uint8Array;
  readonly widthPx: number;
  readonly heightPx: number;
}

export interface PdfDocumentMetadata {
  readonly title: string;
  readonly author?: string;
  readonly subject?: string;
  readonly creator?: string;
  readonly producer?: string;
}

const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;

const textEncoder = new TextEncoder();

function encodeAscii(str: string): Uint8Array {
  return textEncoder.encode(str);
}

/**
 * Encodes a string as a PDF literal string (if pure printable ASCII)
 * or as a UTF-16BE hex string with BOM (for Persian / Unicode metadata).
 */
export function encodePdfString(value: string): string {
  let isAscii = true;
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code > 0x7e) {
      isAscii = false;
      break;
    }
  }
  if (isAscii) {
    const escaped = value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    return `(${escaped})`;
  }
  // UTF-16BE with BOM (FEFF)
  let hex = "FEFF";
  for (let i = 0; i < value.length; i++) {
    hex += value.charCodeAt(i).toString(16).toUpperCase().padStart(4, "0");
  }
  return `<${hex}>`;
}

function concatBytes(chunks: readonly Uint8Array[]): Uint8Array {
  let total = 0;
  for (const chunk of chunks) {
    total += chunk.byteLength;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export function packageJpegPagesToPdf(
  pages: readonly PdfJpegPage[],
  metadata: PdfDocumentMetadata,
): Uint8Array {
  if (pages.length === 0) {
    throw new Error("Cannot build PDF with zero pages");
  }

  const chunks: Uint8Array[] = [];
  let cursor = 0;
  const push = (data: Uint8Array) => {
    chunks.push(data);
    cursor += data.byteLength;
  };
  const pushStr = (s: string) => push(encodeAscii(s));

  // Header with binary marker comment
  push(
    new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a,
    ]),
  );

  // Reserve object numbers:
  // 1 = Catalog, 2 = Pages, 3 = Info
  // For each page i: image = 4 + i*3, content = 5 + i*3, page = 6 + i*3
  const pageCount = pages.length;
  const totalObjects = 3 + pageCount * 3;
  const offsets: number[] = new Array(totalObjects + 1).fill(0);

  const startObj = (objNum: number) => {
    offsets[objNum] = cursor;
    pushStr(`${objNum} 0 obj\n`);
  };
  const endObj = () => pushStr("endobj\n");

  const pageKids: string[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageKids.push(`${6 + i * 3} 0 R`);
  }

  // Object 1: Catalog
  startObj(1);
  pushStr("<< /Type /Catalog /Pages 2 0 R >>\n");
  endObj();

  // Object 2: Pages
  startObj(2);
  pushStr(`<< /Type /Pages /Kids [ ${pageKids.join(" ")} ] /Count ${pageCount} >>\n`);
  endObj();

  // Object 3: Info
  const titleStr = encodePdfString(metadata.title);
  const authorStr = encodePdfString(metadata.author ?? "METRA Engineering Workbench");
  const subjectStr = encodePdfString(metadata.subject ?? "ISO 7200 Engineering Calculation Sheet");
  const creatorStr = encodePdfString(metadata.creator ?? "METRA v2.0");
  const producerStr = encodePdfString(metadata.producer ?? "METRA Offline ISO 7200 PDF Engine");
  startObj(3);
  pushStr(
    `<< /Title ${titleStr} /Author ${authorStr} /Subject ${subjectStr} /Creator ${creatorStr} /Producer ${producerStr} >>\n`,
  );
  endObj();

  // Pages
  for (let i = 0; i < pageCount; i++) {
    const page = pages[i];
    if (!page) continue;
    const imgObj = 4 + i * 3;
    const contentObj = 5 + i * 3;
    const pageObj = 6 + i * 3;

    // Image XObject (DCTDecode / JPEG)
    startObj(imgObj);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${page.widthPx} /Height ${page.heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpegBytes.byteLength} >>\nstream\n`,
    );
    push(page.jpegBytes);
    pushStr("\nendstream\n");
    endObj();

    // Content stream drawing image full-bleed across A4 MediaBox
    const streamBody = `q\n${A4_WIDTH_PT.toFixed(2)} 0 0 ${A4_HEIGHT_PT.toFixed(2)} 0 0 cm\n/Im1 Do\nQ\n`;
    const streamBytes = encodeAscii(streamBody);
    startObj(contentObj);
    pushStr(`<< /Length ${streamBytes.byteLength} >>\nstream\n`);
    push(streamBytes);
    pushStr("endstream\n");
    endObj();

    // Page object
    startObj(pageObj);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_WIDTH_PT.toFixed(2)} ${A4_HEIGHT_PT.toFixed(2)}] /Resources << /XObject << /Im1 ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>\n`,
    );
    endObj();
  }

  // Cross-reference table
  const xrefOffset = cursor;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr("0000000000 65535 f \n");
  for (let objNum = 1; objNum <= totalObjects; objNum++) {
    const off = String(offsets[objNum] ?? 0).padStart(10, "0");
    pushStr(`${off} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  );

  return concatBytes(chunks);
}
