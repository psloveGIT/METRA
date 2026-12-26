import { formatIso7200DocNumber } from "@metra/engineering-core";
import { type RenderSheetOptions, renderCalculationSheetToJpegPages } from "./canvasRenderer";
import { packageJpegPagesToPdf } from "./pdfPackager";

export interface ExportPdfResult {
  readonly filename: string;
  readonly byteLength: number;
  readonly pageCount: number;
}

export async function exportCalculationSheetPdf(
  opts: RenderSheetOptions,
): Promise<ExportPdfResult> {
  const pages = await renderCalculationSheetToJpegPages(opts);
  const docNo = formatIso7200DocNumber(opts.project.code, opts.project.revision);
  const pdfBytes = packageJpegPagesToPdf(pages, {
    title: `${docNo} — ${opts.project.title}`,
    author: opts.project.engineer || "METRA User",
    subject: `ISO 7200 Calculation Sheet (${opts.language.toUpperCase()})`,
    creator: "METRA v1.0",
    producer: "METRA Offline ISO 7200 PDF Engine",
  });

  const cleanCode = opts.project.code.replace(/[^A-Za-z0-9-_]+/g, "-") || "METRA";
  const cleanRev = opts.project.revision.replace(/[^A-Za-z0-9]+/g, "") || "Rev0";
  const filename = `${cleanCode}-Calculation-Sheet-${cleanRev}.pdf`;

  const arrayBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);

  return {
    filename,
    byteLength: pdfBytes.byteLength,
    pageCount: pages.length,
  };
}
