import { splitBidiSegments } from "@core/ui/bidi";
import {
  type BilingualText,
  type CalculationSheet,
  formatCalculationFieldValue,
  formatIso7200DocNumber,
  hasPersianOrArabic,
  ISO_7200_STANDARD_REF,
  type StandardReference,
  toPersianDigits,
  type WorkbenchProject,
} from "@metra/engineering-core";
import { DISCIPLINE_LABELS } from "../copy";
import type { PdfJpegPage } from "./pdfPackager";

export type ReportLanguage = "fa" | "en" | "both";

export interface RenderSheetOptions {
  readonly project: WorkbenchProject;
  readonly sheets: readonly CalculationSheet[];
  readonly language: ReportLanguage;
  readonly includeStandardsTable: boolean;
  readonly includeNotes: boolean;
  readonly includeDisclaimer: boolean;
  readonly issueDate?: string;
}

export interface SheetPagePlanItem {
  readonly sheet: CalculationSheet;
  readonly index: number;
  readonly isContinuation: boolean;
}

export interface PagePlan {
  readonly items: readonly SheetPagePlanItem[];
  readonly showStandards: boolean;
  readonly showSignOff: boolean;
}

// 150 DPI A4 dimensions (210 × 297 mm)
const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN = 68;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_H = 56;
const CONTENT_BOTTOM = PAGE_H - MARGIN - FOOTER_H;
const SIGN_OFF_H = 104;
const MAX_NOTE_LINES = 8;
const MAX_SUMMARY_LINES = 14;
const PARAGRAPH_GAP_H = 8;
const NOTE_LINE_H = 20;
const MAX_ROWS_PER_SLICE = 28;

const FONT_FA = '"Vazirmatn Variable", system-ui, sans-serif';
const FONT_EN = '"Inter Variable", system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono Variable", monospace';

const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  a: "ₐ",
  e: "ₑ",
  h: "ₕ",
  i: "ᵢ",
  k: "ₖ",
  l: "ₗ",
  m: "ₘ",
  n: "ₙ",
  o: "ₒ",
  p: "ₚ",
  r: "ᵣ",
  s: "ₛ",
  t: "ₜ",
  u: "ᵤ",
  v: "ᵥ",
  x: "ₓ",
};

function formatPdfText(raw: string): string {
  return raw.replace(/([A-Za-zΔφµΩ])_([A-Za-z0-9]{1,7})/g, (_match, base: string, sub: string) => {
    const chars = sub.split("");
    const mapped = chars.map((ch) => SUBSCRIPT_MAP[ch.toLowerCase()]);
    if (mapped.every((m) => m !== undefined)) {
      return `${base}${mapped.join("")}`;
    }
    return `${base}${sub}`;
  });
}

export function isolatePdfLtrRuns(text: string): string {
  if (!hasPersianOrArabic(text)) return text;
  return splitBidiSegments(text)
    .map((seg) => (seg.isLtr ? `\u2066${seg.text}\u2069` : seg.text))
    .join("");
}

function pickBiText(text: BilingualText, lang: ReportLanguage): string {
  if (lang === "fa") return text.fa;
  if (lang === "en") return text.en;
  return text.en.trim() === text.fa.trim() ? text.en : `${text.en} / ${text.fa}`;
}

function biLabel(en: string, fa: string, lang: ReportLanguage): string {
  if (lang === "fa") return fa;
  if (lang === "en") return en;
  return `${en} / ${fa}`;
}

function pickFont(
  text: string,
  weight: 400 | 500 | 600 | 700,
  sizePx: number,
  code = false,
): string {
  if (hasPersianOrArabic(text)) {
    return `${weight} ${sizePx}px ${FONT_FA}`;
  }
  if (code) {
    return `${weight} ${sizePx}px ${FONT_MONO}`;
  }
  return `${weight} ${sizePx}px ${FONT_EN}`;
}

function wrapLinesWithFont(
  ctx: CanvasRenderingContext2D | null,
  text: string,
  font: string,
  maxWidth: number,
  maxLines = MAX_NOTE_LINES,
): string[] {
  const cleaned = formatPdfText(text).replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (!ctx) {
    // Deterministic fallback when measuring outside Canvas2D (e.g. unit test pagination)
    const approxCharsPerLine = Math.max(20, Math.floor(maxWidth / 7.2));
    const lines: string[] = [];
    for (let i = 0; i < cleaned.length && lines.length < maxLines; i += approxCharsPerLine) {
      lines.push(cleaned.slice(i, i + approxCharsPerLine).trim());
    }
    return lines;
  }

  ctx.save();
  ctx.font = font;
  const words = cleaned.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  let truncated = false;

  for (let i = 0; i < words.length; i++) {
    const word = words[i] ?? "";
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) {
          truncated = true;
          break;
        }
      }
      current = word;
    }
  }
  if (!truncated && current) {
    lines.push(current);
  }
  if (truncated && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const prev = lines[lastIdx] ?? "";
    lines[lastIdx] = prev.length > 3 ? `${prev.slice(0, prev.length - 1)}…` : `${prev}…`;
  }
  ctx.restore();
  return lines;
}

/**
 * Splits a single calculation sheet whose input/output row count exceeds one A4 page
 * into sequential slices so rows never overflow the page footer.
 */
export function splitOversizedSheet(
  sheet: CalculationSheet,
  maxRowsPerSlice = MAX_ROWS_PER_SLICE,
): SheetPagePlanItem[] {
  const maxRows = Math.max(sheet.inputs.length, sheet.outputs.length);
  if (maxRows <= maxRowsPerSlice) {
    return [{ sheet, index: 0, isContinuation: false }];
  }
  const slices: SheetPagePlanItem[] = [];
  for (let start = 0; start < maxRows; start += maxRowsPerSlice) {
    const isLast = start + maxRowsPerSlice >= maxRows;
    slices.push({
      sheet: {
        ...sheet,
        inputs: sheet.inputs.slice(start, start + maxRowsPerSlice),
        outputs: sheet.outputs.slice(start, start + maxRowsPerSlice),
        verdict: isLast ? sheet.verdict : undefined,
        userNote: isLast ? sheet.userNote : "",
      },
      index: 0,
      isContinuation: start > 0,
    });
  }
  return slices;
}

function measureNoteHeight(
  ctx: CanvasRenderingContext2D | null,
  sheet: CalculationSheet,
  includeNotes: boolean,
  language: ReportLanguage,
): { readonly noteH: number; readonly lines: string[] } {
  if (!includeNotes || !sheet.userNote.trim()) {
    return { noteH: 0, lines: [] };
  }
  const prefix =
    language === "fa"
      ? "یادداشت مهندس: "
      : language === "both"
        ? "Note / یادداشت: "
        : "Engineer Note: ";
  const fullText = `${prefix}${sheet.userNote}`;
  const font = pickFont(fullText, 400, 14, false);
  const lines = wrapLinesWithFont(ctx, fullText, font, CONTENT_W - 40, MAX_NOTE_LINES);
  const noteH = Math.max(40, 20 + Math.max(lines.length, 1) * NOTE_LINE_H);
  return { noteH, lines };
}

export interface MeasuredSummaryLine {
  readonly text: string;
  readonly align: "left" | "right";
  readonly isGapBefore?: boolean;
}

export interface ProjectNotesLayout {
  readonly boxH: number;
  readonly lines: readonly MeasuredSummaryLine[];
  readonly heading: string;
}

export function measureProjectNotesLayout(
  ctx: CanvasRenderingContext2D | null,
  notes: string | undefined,
  includeNotes: boolean,
  language: ReportLanguage,
): ProjectNotesLayout {
  const raw = notes ?? "";
  if (!includeNotes || !raw.trim()) {
    return { boxH: 0, lines: [], heading: "" };
  }
  const heading = biLabel(
    "Executive Summary / Project Notes",
    "خلاصه فنی و یادداشت پروژه",
    language,
  );
  const paragraphs = raw
    .split(/\r?\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (paragraphs.length === 0) {
    return { boxH: 0, lines: [], heading: "" };
  }

  const lines: MeasuredSummaryLine[] = [];
  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const remaining = MAX_SUMMARY_LINES - lines.length;
    if (remaining <= 0) break;
    const para = paragraphs[pIdx] ?? "";
    const font = pickFont(para, 400, 14, false);
    const wrapped = wrapLinesWithFont(ctx, para, font, CONTENT_W - 32, remaining);
    const align: "left" | "right" =
      language === "fa"
        ? "right"
        : language === "en"
          ? "left"
          : hasPersianOrArabic(para)
            ? "right"
            : "left";
    wrapped.forEach((text, lineIdx) => {
      lines.push({
        text,
        align,
        isGapBefore: pIdx > 0 && lineIdx === 0,
      });
    });
  }

  const gapCount = lines.filter((l) => l.isGapBefore).length;
  const boxH = 38 + Math.max(lines.length, 1) * NOTE_LINE_H + gapCount * PARAGRAPH_GAP_H + 10;
  return { boxH, lines, heading };
}

function measureSheetCardHeight(
  ctx: CanvasRenderingContext2D | null,
  sheet: CalculationSheet,
  includeNotes: boolean,
  language: ReportLanguage,
): number {
  const headerH = 58;
  const rowsCount = Math.max(sheet.inputs.length, sheet.outputs.length, 1);
  const tableH = 34 + rowsCount * 30;
  const verdictH = sheet.verdict ? 38 : 0;
  const { noteH } = measureNoteHeight(ctx, sheet, includeNotes, language);
  return headerH + tableH + verdictH + (noteH > 0 ? noteH + 8 : 0) + 24;
}

export function measureRevisionTableHeight(
  revisionHistory: WorkbenchProject["revisionHistory"],
): number {
  const count = Math.min(revisionHistory?.length ?? 0, 6);
  if (count === 0) return 0;
  return 46 + count * 22 + 16;
}

export function paginateCalculationSheets(
  sheets: readonly CalculationSheet[],
  options: {
    readonly includeNotes: boolean;
    readonly includeStandardsTable: boolean;
    readonly language: ReportLanguage;
    readonly uniqueRefsCount: number;
    readonly projectNotes?: string;
    readonly revisionCount?: number;
    readonly ctx?: CanvasRenderingContext2D | null;
    readonly maxRowsPerSlice?: number;
  },
): PagePlan[] {
  const ctx = options.ctx ?? null;
  const plans: PagePlan[] = [];
  let currentItems: SheetPagePlanItem[] = [];
  const summaryMeta = measureProjectNotesLayout(
    ctx,
    options.projectNotes,
    options.includeNotes,
    options.language,
  );
  const revH =
    options.revisionCount && options.revisionCount > 0
      ? 46 + Math.min(options.revisionCount, 6) * 22 + 16
      : 0;
  let cursorY = MARGIN + 196 + 26 + revH + (summaryMeta.boxH > 0 ? summaryMeta.boxH + 18 : 0);

  for (let i = 0; i < sheets.length; i++) {
    const rawSheet = sheets[i];
    if (!rawSheet) continue;
    const slices = splitOversizedSheet(rawSheet, options.maxRowsPerSlice ?? MAX_ROWS_PER_SLICE);
    for (const slice of slices) {
      const item: SheetPagePlanItem = {
        sheet: slice.sheet,
        index: i,
        isContinuation: slice.isContinuation,
      };
      const h = measureSheetCardHeight(ctx, item.sheet, options.includeNotes, options.language);
      if (currentItems.length > 0 && cursorY + h > CONTENT_BOTTOM) {
        plans.push({ items: currentItems, showStandards: false, showSignOff: false });
        currentItems = [];
        cursorY = MARGIN + 76 + 22;
      }
      currentItems.push(item);
      cursorY += h + 20;
    }
  }

  const stdTableH = options.includeStandardsTable ? 48 + options.uniqueRefsCount * 26 + 20 : 0;
  const tailH = stdTableH + SIGN_OFF_H;

  if (cursorY + tailH > CONTENT_BOTTOM && currentItems.length > 0) {
    plans.push({ items: currentItems, showStandards: false, showSignOff: false });
    plans.push({
      items: [],
      showStandards: options.includeStandardsTable,
      showSignOff: true,
    });
  } else {
    plans.push({
      items: currentItems,
      showStandards: options.includeStandardsTable,
      showSignOff: true,
    });
  }

  return plans;
}

function drawMetraEmblem(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(32, 5);
  ctx.lineTo(51, 13);
  ctx.lineTo(59, 32);
  ctx.lineTo(51, 51);
  ctx.lineTo(32, 59);
  ctx.lineTo(13, 51);
  ctx.lineTo(5, 32);
  ctx.lineTo(13, 13);
  ctx.closePath();
  ctx.fillStyle = "#F8FAFC";
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = "#0052CC";
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(19, 43);
  ctx.lineTo(19, 22);
  ctx.lineTo(32, 35);
  ctx.lineTo(45, 22);
  ctx.lineTo(45, 43);
  ctx.lineWidth = 4.25;
  ctx.strokeStyle = "#0F172A";
  ctx.stroke();

  ctx.fillStyle = "#EA580C";
  ctx.fillRect(24, 45, 16, 3.2);
  ctx.beginPath();
  ctx.arc(32, 35, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws text with box alignment strictly decoupled from script shaping direction.
 * Pure-Latin labels inside RTL label columns remain right-aligned cleanly.
 */
function drawAlignedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  xLeft: number,
  y: number,
  width: number,
  align: "left" | "right",
  opts: { weight?: 400 | 500 | 600 | 700; size?: number; color?: string; code?: boolean } = {},
) {
  const formatted = formatPdfText(text);
  const weight = opts.weight ?? 400;
  const size = opts.size ?? 18;
  const containsPersian = hasPersianOrArabic(formatted);
  ctx.save();
  ctx.fillStyle = opts.color ?? "#0F172A";
  ctx.font = pickFont(formatted, weight, size, opts.code);
  ctx.textBaseline = "top";
  ctx.direction = containsPersian ? "rtl" : "ltr";
  if (align === "right") {
    ctx.textAlign = "right";
    ctx.fillText(
      containsPersian ? isolatePdfLtrRuns(formatted) : formatted,
      xLeft + width,
      y,
      width,
    );
  } else {
    ctx.textAlign = "left";
    ctx.fillText(containsPersian ? isolatePdfLtrRuns(formatted) : formatted, xLeft, y, width);
  }
  ctx.restore();
}

async function loadLogoImage(dataUrl: string | undefined): Promise<HTMLImageElement | null> {
  if (!dataUrl || !/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function drawTitleBlock(
  ctx: CanvasRenderingContext2D,
  opts: RenderSheetOptions,
  docNo: string,
  issueDate: string,
  pageNum: number,
  totalPages: number,
  isCompact: boolean,
  logoImg: HTMLImageElement | null,
): number {
  const lang = opts.language;
  const isRtl = lang === "fa";
  const boxAlign: "left" | "right" = isRtl ? "right" : "left";
  const blockH = isCompact ? 76 : 196;
  const y0 = MARGIN;

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2;
  ctx.fillRect(MARGIN, y0, CONTENT_W, blockH);
  ctx.strokeRect(MARGIN, y0, CONTENT_W, blockH);

  if (logoImg && logoImg.naturalWidth > 0 && logoImg.naturalHeight > 0) {
    const slotW = isCompact ? 58 : 70;
    const slotH = isCompact ? 50 : 60;
    const ratio = Math.min(slotW / logoImg.naturalWidth, slotH / logoImg.naturalHeight);
    const dw = logoImg.naturalWidth * ratio;
    const dh = logoImg.naturalHeight * ratio;
    ctx.drawImage(logoImg, MARGIN + 14 + (slotW - dw) / 2, y0 + 11 + (slotH - dh) / 2, dw, dh);
  } else {
    drawMetraEmblem(ctx, MARGIN + 16, y0 + 12, isCompact ? 50 : 60);
  }

  if (isCompact) {
    drawAlignedText(ctx, `METRA v1.0 · ${docNo}`, MARGIN + 78, y0 + 16, CONTENT_W - 280, "left", {
      weight: 700,
      size: 20,
      code: true,
    });
    drawAlignedText(ctx, opts.project.title, MARGIN + 78, y0 + 44, CONTENT_W - 280, boxAlign, {
      weight: 500,
      size: 16,
      color: "#334155",
    });
    const pgLabel =
      lang === "fa"
        ? `صفحه ${toPersianDigits(String(pageNum))} از ${toPersianDigits(String(totalPages))}`
        : lang === "both"
          ? `Page ${pageNum}/${totalPages} · ص ${toPersianDigits(String(pageNum))}`
          : `Page ${pageNum} of ${totalPages}`;
    drawAlignedText(ctx, pgLabel, MARGIN + CONTENT_W - 200, y0 + 28, 184, "right", {
      weight: 600,
      size: 15,
      color: "#0F172A",
    });
    return y0 + blockH + 22;
  }

  const row1H = 82;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.moveTo(MARGIN, y0 + row1H);
  ctx.lineTo(MARGIN + CONTENT_W, y0 + row1H);
  ctx.stroke();

  const headerTitle =
    lang === "fa"
      ? "برگه محاسبات مهندسی (ISO 7200)"
      : lang === "both"
        ? "Engineering Calculation Sheet · برگه محاسبات مهندسی"
        : "Engineering Calculation Sheet (ISO 7200)";

  drawAlignedText(ctx, "METRA v1.0", MARGIN + 92, y0 + 16, 400, "left", {
    weight: 700,
    size: 22,
    color: "#0052CC",
    code: true,
  });
  drawAlignedText(ctx, headerTitle, MARGIN + 92, y0 + 45, CONTENT_W - 360, boxAlign, {
    weight: 700,
    size: 19,
    color: "#0F172A",
  });

  // Doc No box top-right
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(MARGIN + CONTENT_W - 270, y0 + 1, 269, row1H - 2);
  ctx.strokeStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.moveTo(MARGIN + CONTENT_W - 270, y0);
  ctx.lineTo(MARGIN + CONTENT_W - 270, y0 + row1H);
  ctx.stroke();
  drawAlignedText(
    ctx,
    biLabel("ISO 7200 DOC NO.", "شماره مدرک ISO 7200", lang),
    MARGIN + CONTENT_W - 256,
    y0 + 14,
    242,
    boxAlign,
    {
      weight: 600,
      size: 12,
      color: "#475569",
    },
  );
  drawAlignedText(ctx, docNo, MARGIN + CONTENT_W - 256, y0 + 38, 242, boxAlign, {
    weight: 700,
    size: 15,
    color: "#0F172A",
    code: true,
  });

  const disciplineText = pickBiText(DISCIPLINE_LABELS[opts.project.discipline], lang);
  const rowH = (blockH - row1H) / 2;
  const colW = CONTENT_W / 3;
  const cells = [
    {
      label: biLabel("Project", "پروژه", lang),
      value: `${opts.project.code} — ${opts.project.title}`,
      align: boxAlign,
      code: false,
    },
    {
      label: biLabel("Client", "کارفرما", lang),
      value: opts.project.client || "—",
      align: boxAlign,
      code: false,
    },
    {
      label: biLabel("Discipline", "رشته مهندسی", lang),
      value: disciplineText,
      align: boxAlign,
      code: false,
    },
    {
      label: biLabel("Prepared By", "تهیه‌کننده", lang),
      value: opts.project.engineer || "—",
      align: boxAlign,
      code: false,
    },
    {
      label: biLabel("Revision / Status / Date", "ویرایش / وضعیت / تاریخ", lang),
      value: `${opts.project.revision} (${opts.project.docStatus ?? "IFA"}) · ${issueDate}`,
      align: boxAlign,
      code: true,
    },
    {
      label: biLabel("Language / Page", "زبان / صفحه", lang),
      value:
        lang === "fa"
          ? `فارسی (RTL) · صفحه ${toPersianDigits(String(pageNum))} از ${toPersianDigits(String(totalPages))}`
          : lang === "both"
            ? `FA+EN · ${pageNum} / ${totalPages}`
            : `EN LTR · Page ${pageNum} of ${totalPages}`,
      align: boxAlign,
      code: lang === "en",
    },
  ];

  for (let r = 0; r < 2; r++) {
    const ry = y0 + row1H + r * rowH;
    if (r === 1) {
      ctx.beginPath();
      ctx.moveTo(MARGIN, ry);
      ctx.lineTo(MARGIN + CONTENT_W, ry);
      ctx.stroke();
    }
    for (let c = 0; c < 3; c++) {
      const cx = MARGIN + c * colW;
      if (c > 0) {
        ctx.beginPath();
        ctx.moveTo(cx, ry);
        ctx.lineTo(cx, ry + rowH);
        ctx.stroke();
      }
      const cell = cells[r * 3 + c];
      if (!cell) continue;
      drawAlignedText(ctx, cell.label, cx + 12, ry + 9, colW - 24, boxAlign, {
        weight: 600,
        size: 12,
        color: "#64748B",
      });
      drawAlignedText(ctx, cell.value, cx + 12, ry + 29, colW - 24, cell.align, {
        weight: 600,
        size: 14,
        color: "#0F172A",
        code: cell.code,
      });
    }
  }

  return y0 + blockH + 26;
}

function drawSheetCard(
  ctx: CanvasRenderingContext2D,
  entry: SheetPagePlanItem,
  y: number,
  opts: RenderSheetOptions,
): number {
  const { sheet, index, isContinuation } = entry;
  const lang = opts.language;
  const isRtl = lang === "fa";
  const boxAlign: "left" | "right" = isRtl ? "right" : "left";
  const noteInfo = measureNoteHeight(ctx, sheet, opts.includeNotes, lang);
  const cardH = measureSheetCardHeight(ctx, sheet, opts.includeNotes, lang);

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1.5;
  ctx.fillRect(MARGIN, y, CONTENT_W, cardH);
  ctx.strokeRect(MARGIN, y, CONTENT_W, cardH);

  // Header strip
  ctx.fillStyle = "#F1F5F9";
  ctx.fillRect(MARGIN + 1, y + 1, CONTENT_W - 2, 54);
  const contSuffix = isContinuation
    ? lang === "fa"
      ? " (ادامه)"
      : lang === "both"
        ? " (cont. / ادامه)"
        : " (cont.)"
    : "";
  const titlePrefix = lang === "fa" ? toPersianDigits(String(index + 1)) : String(index + 1);
  const titleText = `${titlePrefix}. ${pickBiText(sheet.toolTitle, lang)}${contSuffix}`;
  drawAlignedText(ctx, titleText, MARGIN + 16, y + 12, CONTENT_W - 32, boxAlign, {
    weight: 700,
    size: 17,
    color: "#0F172A",
  });

  const stdText = sheet.standardRefs.map((r) => `${r.standard} (${r.edition})`).join(" · ");
  drawAlignedText(ctx, stdText || "ISO 7200", MARGIN + 16, y + 36, CONTENT_W - 32, boxAlign, {
    weight: 500,
    size: 12,
    color: "#0052CC",
    code: true,
  });

  // 2-column Inputs | Results tables (mirrored in FA RTL so Inputs sit on RIGHT, Results on LEFT)
  const ty = y + 58;
  const COL_GAP = 24;
  const halfW = (CONTENT_W - 24 - COL_GAP) / 2;
  const drawMiniTable = (tx: number, heading: string, fields: CalculationSheet["inputs"]) => {
    const boxH = 28 + Math.max(fields.length, 1) * 30;
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1;
    ctx.strokeRect(tx, ty + 8, halfW, boxH);
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(tx + 1, ty + 9, halfW - 2, 27);
    drawAlignedText(ctx, heading, tx + 10, ty + 14, halfW - 20, boxAlign, {
      weight: 700,
      size: 13,
      color: "#334155",
    });
    for (let r = 0; r < fields.length; r++) {
      const f = fields[r];
      if (!f) continue;
      const ry = ty + 36 + r * 30;
      if (f.highlight) {
        ctx.fillStyle = "#EFF6FF";
        ctx.fillRect(tx + 1, ry, halfW - 2, 28);
      }
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, ry + 28);
      ctx.lineTo(tx + halfW, ry + 28);
      ctx.stroke();

      const lbl = pickBiText(f.label, lang);
      const rawVal = formatCalculationFieldValue(f.value, lang);
      const val = f.unit ? `${rawVal} ${f.unit}` : rawVal;
      const useCodeFont = f.isCode !== false && !hasPersianOrArabic(val);

      if (isRtl) {
        // RTL row: value on LEFT (left-aligned), label on RIGHT (right-aligned) with clear center gap
        const valW = halfW * 0.4;
        const lblW = halfW * 0.54;
        drawAlignedText(ctx, val, tx + 8, ry + 6, valW, "left", {
          weight: f.highlight ? 700 : 500,
          size: 13,
          color: f.highlight ? "#0052CC" : "#0F172A",
          code: useCodeFont,
        });
        drawAlignedText(ctx, lbl, tx + halfW - 8 - lblW, ry + 6, lblW, "right", {
          weight: 500,
          size: 13,
          color: "#334155",
        });
      } else {
        // LTR / Bilingual row: label on LEFT (left-aligned), value on RIGHT (right-aligned)
        const lblW = halfW * 0.56;
        const valW = halfW * 0.38;
        drawAlignedText(ctx, lbl, tx + 8, ry + 6, lblW, "left", {
          weight: 500,
          size: 13,
          color: "#334155",
        });
        drawAlignedText(ctx, val, tx + halfW - 8 - valW, ry + 6, valW, "right", {
          weight: f.highlight ? 700 : 500,
          size: 13,
          color: f.highlight ? "#0052CC" : "#0F172A",
          code: useCodeFont,
        });
      }
    }
  };

  const inputsX = isRtl ? MARGIN + 12 + halfW + COL_GAP : MARGIN + 12;
  const outputsX = isRtl ? MARGIN + 12 : MARGIN + 12 + halfW + COL_GAP;
  const maxBoxH = 28 + Math.max(sheet.inputs.length, sheet.outputs.length, 1) * 30;
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN + 12 + halfW + COL_GAP / 2, ty + 8);
  ctx.lineTo(MARGIN + 12 + halfW + COL_GAP / 2, ty + 8 + maxBoxH);
  ctx.stroke();
  drawMiniTable(inputsX, biLabel("Inputs", "ورودی‌ها", lang), sheet.inputs);
  drawMiniTable(outputsX, biLabel("Results", "نتایج محاسبه", lang), sheet.outputs);

  let curY = ty + 36 + Math.max(sheet.inputs.length, sheet.outputs.length, 1) * 30 + 6;
  if (sheet.verdict) {
    const bg =
      sheet.verdict.status === "nominal"
        ? "#ECFDF5"
        : sheet.verdict.status === "warning"
          ? "#FFFBEB"
          : "#FEF2F2";
    const fg =
      sheet.verdict.status === "nominal"
        ? "#065F46"
        : sheet.verdict.status === "warning"
          ? "#92400E"
          : "#991B1B";
    ctx.fillStyle = bg;
    ctx.fillRect(MARGIN + 10, curY, CONTENT_W - 20, 30);
    drawAlignedText(
      ctx,
      pickBiText(sheet.verdict.label, lang),
      MARGIN + 20,
      curY + 7,
      CONTENT_W - 40,
      boxAlign,
      {
        weight: 600,
        size: 13,
        color: fg,
      },
    );
    curY += 38;
  }

  if (noteInfo.noteH > 0 && noteInfo.lines.length > 0) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(MARGIN + 10, curY, CONTENT_W - 20, noteInfo.noteH);
    noteInfo.lines.forEach((line, idx) => {
      drawAlignedText(
        ctx,
        line,
        MARGIN + 20,
        curY + 10 + idx * NOTE_LINE_H,
        CONTENT_W - 40,
        boxAlign,
        {
          weight: 400,
          size: 13,
          color: "#334155",
        },
      );
    });
  }

  return y + cardH + 20;
}

function drawSignOffStrip(
  ctx: CanvasRenderingContext2D,
  project: WorkbenchProject,
  y: number,
  lang: ReportLanguage,
): number {
  const isRtl = lang === "fa";
  const boxAlign: "left" | "right" = isRtl ? "right" : "left";
  const boxH = 82;
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 1.5;
  ctx.fillRect(MARGIN, y, CONTENT_W, boxH);
  ctx.strokeRect(MARGIN, y, CONTENT_W, boxH);

  const cols = [
    {
      role: biLabel("Prepared By", "تهیه‌کننده", lang),
      name: project.engineer || "—",
    },
    {
      role: biLabel("Checked By", "کنترل‌کننده", lang),
      name: "—",
    },
    {
      role: biLabel("Approved By", "تصویب‌کننده", lang),
      name: "—",
    },
  ];
  const colW = CONTENT_W / 3;
  cols.forEach((col, i) => {
    const cx = MARGIN + (isRtl ? (2 - i) * colW : i * colW);
    if (i > 0) {
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1;
      const lineX = MARGIN + i * colW;
      ctx.beginPath();
      ctx.moveTo(lineX, y);
      ctx.lineTo(lineX, y + boxH);
      ctx.stroke();
    }
    drawAlignedText(ctx, col.role, cx + 12, y + 10, colW - 24, boxAlign, {
      weight: 700,
      size: 12,
      color: "#475569",
    });
    drawAlignedText(ctx, col.name, cx + 12, y + 32, colW - 24, boxAlign, {
      weight: 600,
      size: 13,
      color: "#0F172A",
    });
    drawAlignedText(
      ctx,
      biLabel("Signature / Date: ____________", "امضا / تاریخ: ____________", lang),
      cx + 12,
      y + 56,
      colW - 24,
      boxAlign,
      {
        weight: 400,
        size: 11,
        color: "#64748B",
      },
    );
  });

  return y + boxH + 16;
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  includeDisclaimer: boolean,
  lang: ReportLanguage,
  pageNum: number,
  totalPages: number,
) {
  const isRtl = lang === "fa";
  const fy = PAGE_H - MARGIN - 38;
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN, fy);
  ctx.lineTo(PAGE_W - MARGIN, fy);
  ctx.stroke();

  const note = includeDisclaimer
    ? isRtl
      ? "این گزارش به‌صورت ۱۰۰٪ آفلاین توسط METRA v1.0 تولید شده است؛ پیش از اجرای نهایی مقادیر را با ویرایش اصلی استاندارد تطبیق دهید."
      : "Generated 100% offline by METRA v1.0. Verify stamped designs against the governing original standard edition."
    : "METRA v1.0 — Offline ISO 7200 Engineering Workbench";

  drawAlignedText(ctx, note, MARGIN, fy + 12, CONTENT_W - 150, isRtl ? "right" : "left", {
    weight: 400,
    size: 12,
    color: "#64748B",
  });
  drawAlignedText(ctx, `${pageNum} / ${totalPages}`, PAGE_W - MARGIN - 120, fy + 12, 120, "right", {
    weight: 600,
    size: 12,
    color: "#475569",
    code: true,
  });
}

function canvasToJpegBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Canvas toBlob returned null"));
          return;
        }
        void blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(reject);
      },
      "image/jpeg",
      0.92,
    );
  });
}

export async function renderCalculationSheetToJpegPages(
  opts: RenderSheetOptions,
): Promise<PdfJpegPage[]> {
  if (typeof document !== "undefined" && document.fonts) {
    await Promise.allSettled([
      document.fonts.load('400 24px "Vazirmatn Variable"'),
      document.fonts.load('700 24px "Vazirmatn Variable"'),
      document.fonts.load('400 24px "Inter Variable"'),
      document.fonts.load('700 24px "Inter Variable"'),
      document.fonts.load('500 24px "JetBrains Mono Variable"'),
      document.fonts.ready,
    ]);
  }

  const issueDate = opts.issueDate ?? new Date().toISOString().slice(0, 10);
  const docNo = formatIso7200DocNumber(opts.project.code, opts.project.revision);
  const lang = opts.language;
  const isRtl = lang === "fa";

  const refMap = new Map<string, StandardReference>();
  refMap.set(
    `${ISO_7200_STANDARD_REF.standard}|${ISO_7200_STANDARD_REF.edition}`,
    ISO_7200_STANDARD_REF,
  );
  for (const s of opts.sheets) {
    for (const r of s.standardRefs) {
      refMap.set(`${r.standard}|${r.edition}`, r);
    }
  }
  const uniqueRefs = Array.from(refMap.values());
  const logoImg = await loadLogoImage(opts.project.companyLogoDataUrl);

  const measureCanvas = document.createElement("canvas");
  measureCanvas.width = 10;
  measureCanvas.height = 10;
  const measureCtx = measureCanvas.getContext("2d");

  const plans = paginateCalculationSheets(opts.sheets, {
    includeNotes: opts.includeNotes,
    includeStandardsTable: opts.includeStandardsTable,
    language: lang,
    uniqueRefsCount: uniqueRefs.length,
    projectNotes: opts.project.notes,
    revisionCount: opts.project.revisionHistory?.length ?? 0,
    ctx: measureCtx,
  });

  const totalPages = Math.max(plans.length, 1);
  const rendered: PdfJpegPage[] = [];

  for (let p = 0; p < totalPages; p++) {
    const plan = plans[p] ?? { items: [], showStandards: false, showSignOff: false };
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not acquire Canvas2D context");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    let y = drawTitleBlock(ctx, opts, docNo, issueDate, p + 1, totalPages, p > 0, logoImg);
    if (p === 0) {
      const revRows = (opts.project.revisionHistory ?? []).slice(-6);
      if (revRows.length > 0) {
        const revBoxH = 46 + revRows.length * 22;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1;
        ctx.fillRect(MARGIN, y, CONTENT_W, revBoxH);
        ctx.strokeRect(MARGIN, y, CONTENT_W, revBoxH);
        ctx.fillStyle = "#F1F5F9";
        ctx.fillRect(MARGIN + 1, y + 1, CONTENT_W - 2, 22);
        drawAlignedText(
          ctx,
          biLabel("Revision History", "تاریخچه ویرایش‌ها", lang),
          MARGIN + 12,
          y + 5,
          CONTENT_W - 24,
          isRtl ? "right" : "left",
          { weight: 700, size: 12, color: "#334155" },
        );
        const colWidths = [96, 128, 96, CONTENT_W - 96 - 128 - 96 - 160, 160];
        const colXs: number[] = [];
        if (isRtl) {
          let rightEdge = MARGIN + CONTENT_W;
          for (const w of colWidths) {
            rightEdge -= w;
            colXs.push(rightEdge);
          }
        } else {
          let leftEdge = MARGIN;
          for (const w of colWidths) {
            colXs.push(leftEdge);
            leftEdge += w;
          }
        }
        const colAlign: "left" | "right" = isRtl ? "right" : "left";
        const headers = [
          biLabel("Rev", "ویرایش", lang),
          biLabel("Date", "تاریخ", lang),
          biLabel("Status", "وضعیت", lang),
          biLabel("Description", "شرح تغییر", lang),
          biLabel("By", "توسط", lang),
        ];
        headers.forEach((h, i) => {
          const x = (colXs[i] ?? MARGIN) + 6;
          const w = (colWidths[i] ?? 100) - 12;
          drawAlignedText(ctx, h, x, y + 27, w, colAlign, {
            weight: 600,
            size: 11,
            color: "#64748B",
          });
        });
        revRows.forEach((rev, rIdx) => {
          const ry = y + 46 + rIdx * 22;
          ctx.strokeStyle = "#E2E8F0";
          ctx.beginPath();
          ctx.moveTo(MARGIN, ry);
          ctx.lineTo(MARGIN + CONTENT_W, ry);
          ctx.stroke();
          const vals = [rev.rev, rev.date, rev.status, rev.description || "—", rev.by || "—"];
          vals.forEach((val, ci) => {
            const x = (colXs[ci] ?? MARGIN) + 6;
            const w = (colWidths[ci] ?? 100) - 12;
            drawAlignedText(ctx, val, x, ry + 4, w, colAlign, {
              weight: ci === 0 ? 700 : 400,
              size: 11,
              color: ci === 0 ? "#0052CC" : "#1E293B",
              code: ci < 3,
            });
          });
        });
        y += revBoxH + 16;
      }

      const summaryInfo = measureProjectNotesLayout(
        ctx,
        opts.project.notes,
        opts.includeNotes,
        lang,
      );
      if (summaryInfo.boxH > 0 && summaryInfo.lines.length > 0) {
        ctx.fillStyle = "#F8FAFC";
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1;
        ctx.fillRect(MARGIN, y, CONTENT_W, summaryInfo.boxH);
        ctx.strokeRect(MARGIN, y, CONTENT_W, summaryInfo.boxH);
        drawAlignedText(
          ctx,
          summaryInfo.heading,
          MARGIN + 16,
          y + 10,
          CONTENT_W - 32,
          isRtl ? "right" : "left",
          { weight: 700, size: 13, color: "#334155" },
        );
        let lineY = y + 34;
        for (const line of summaryInfo.lines) {
          if (line.isGapBefore) {
            lineY += PARAGRAPH_GAP_H;
          }
          drawAlignedText(ctx, line.text, MARGIN + 16, lineY, CONTENT_W - 32, line.align, {
            weight: 400,
            size: 14,
            color: "#1E293B",
          });
          lineY += NOTE_LINE_H;
        }
        y += summaryInfo.boxH + 18;
      }
    }
    for (const entry of plan.items) {
      y = drawSheetCard(ctx, entry, y, opts);
    }

    if (plan.items.length === 0 && !plan.showStandards) {
      drawAlignedText(
        ctx,
        isRtl
          ? "هیچ محاسبه‌ای برای چاپ انتخاب نشده است."
          : lang === "both"
            ? "No calculations selected / هیچ محاسبه‌ای انتخاب نشده است."
            : "No calculations selected for this report.",
        MARGIN + 20,
        y + 40,
        CONTENT_W - 40,
        isRtl ? "right" : "left",
        { weight: 500, size: 18, color: "#64748B" },
      );
      y += 96;
    }

    if (plan.showStandards && uniqueRefs.length > 0) {
      ctx.fillStyle = "#F8FAFC";
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1;
      const boxH = 44 + uniqueRefs.length * 26;
      ctx.fillRect(MARGIN, y, CONTENT_W, boxH);
      ctx.strokeRect(MARGIN, y, CONTENT_W, boxH);
      drawAlignedText(
        ctx,
        biLabel("Authoritative Standards Summary", "فهرست استانداردهای مرجع", lang),
        MARGIN + 14,
        y + 12,
        CONTENT_W - 28,
        isRtl ? "right" : "left",
        { weight: 700, size: 16, color: "#0F172A" },
      );
      uniqueRefs.forEach((r, idx) => {
        const ry = y + 40 + idx * 26;
        drawAlignedText(
          ctx,
          `${r.standard} (${r.edition}) — ${r.publisher}${r.clause ? ` · ${r.clause}` : ""}`,
          MARGIN + 14,
          ry,
          CONTENT_W - 28,
          "left",
          { weight: 500, size: 13, color: "#334155", code: true },
        );
      });
      y += boxH + 18;
    }

    if (plan.showSignOff) {
      drawSignOffStrip(ctx, opts.project, y, lang);
    }

    drawFooter(ctx, opts.includeDisclaimer, lang, p + 1, totalPages);
    const jpegBytes = await canvasToJpegBytes(canvas);
    rendered.push({ jpegBytes, widthPx: PAGE_W, heightPx: PAGE_H });
  }

  return rendered;
}
