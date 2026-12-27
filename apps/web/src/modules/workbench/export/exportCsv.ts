import {
  type CalculationSheet,
  formatCalculationFieldValue,
  formatIso7200DocNumber,
  type WorkbenchProject,
} from "@metra/engineering-core";
import { DISCIPLINE_LABELS } from "../copy";
import type { ReportLanguage } from "../pdf/canvasRenderer";

export interface TabularExportOptions {
  readonly project: WorkbenchProject;
  readonly sheets: readonly CalculationSheet[];
  readonly language: ReportLanguage;
}

/**
 * Neutralizes spreadsheet CSV formula injection on untrusted/free-text cells.
 */
export function sanitizeCsvCell(raw: string): string {
  const s = String(raw ?? "");
  if (s === "") return "";
  const first = s[0] ?? "";
  const isFormulaTrigger =
    first === "=" ||
    first === "+" ||
    first === "@" ||
    first === "\t" ||
    first === "\r" ||
    (first === "-" && !/^-\d+(?:\.\d+)?(?:\s|$)/.test(s));
  const safe = isFormulaTrigger ? `'${s}` : s;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function pickTitle(
  text: { readonly fa: string; readonly en: string },
  lang: ReportLanguage,
): string {
  if (lang === "fa") return text.fa;
  if (lang === "en") return text.en;
  return text.en === text.fa ? text.en : `${text.en} / ${text.fa}`;
}

export function buildProjectCsv(opts: TabularExportOptions): string {
  const { project, sheets, language } = opts;
  const docNo = formatIso7200DocNumber(project.code, project.revision);
  const rows: string[][] = [
    ["ISO 7200 Doc No.", docNo],
    ["Project Code", project.code],
    ["Project Title", project.title],
    ["Client", project.client],
    ["Discipline", pickTitle(DISCIPLINE_LABELS[project.discipline], language)],
    ["Engineer", project.engineer],
    ["Revision", project.revision],
    ["Document Status", project.docStatus ?? "IFA"],
    [],
    [
      "Sheet #",
      "Module",
      "Tool",
      "Section",
      "Parameter",
      "Value",
      "Unit",
      "Verdict",
      "Standards",
      "Frozen",
      "Note",
    ],
  ];

  sheets.forEach((sheet, idx) => {
    const stds = sheet.standardRefs.map((r) => `${r.standard} (${r.edition})`).join("; ");
    const verdict = sheet.verdict ? pickTitle(sheet.verdict.label, language) : "";
    const tool = pickTitle(sheet.toolTitle, language);
    const frozenLabel = sheet.frozen ? "YES" : "NO";

    for (const f of sheet.inputs) {
      rows.push([
        String(idx + 1),
        sheet.moduleId,
        tool,
        "Input",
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
      rows.push([
        String(idx + 1),
        sheet.moduleId,
        tool,
        "Output",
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
      rows.push([
        String(idx + 1),
        sheet.moduleId,
        tool,
        "Summary",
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

  // Prepend UTF-8 BOM so Microsoft Excel on Windows displays Persian characters cleanly
  return `\uFEFF${rows.map((r) => r.map(sanitizeCsvCell).join(",")).join("\r\n")}\r\n`;
}

export function exportProjectCsv(opts: TabularExportOptions): {
  readonly filename: string;
  readonly byteLength: number;
} {
  const csv = buildProjectCsv(opts);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const cleanCode = opts.project.code.replace(/[^A-Za-z0-9-_]+/g, "-") || "METRA";
  const cleanRev = opts.project.revision.replace(/[^A-Za-z0-9]+/g, "") || "Rev0";
  const filename = `${cleanCode}-Calculations-${cleanRev}.csv`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);

  return { filename, byteLength: blob.size };
}
