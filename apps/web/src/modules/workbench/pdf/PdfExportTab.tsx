import { useI18n } from "@core/i18n/useI18n";
import { MicroLedStatus, SegmentedControl, SurfaceCard } from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { toPersianDigits, type WorkbenchProject } from "@metra/engineering-core";
import { Download, FileJson, Printer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { WORKBENCH_COPY } from "../copy";
import { CalculationSheetDocument } from "./CalculationSheetDocument";
import type { ReportLanguage } from "./canvasRenderer";

export interface PdfExportTabProps {
  readonly activeProject: WorkbenchProject | null;
}

export function PdfExportTab({ activeProject }: PdfExportTabProps) {
  const { t, locale, isRtl } = useI18n();
  const { calculationSheets, exportWorkspaceJson } = useWorkbench();

  const [reportLang, setReportLang] = useState<ReportLanguage>(locale === "fa" ? "fa" : "en");
  const [excludedIds, setExcludedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [includeStandardsTable, setIncludeStandardsTable] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeDisclaimer, setIncludeDisclaimer] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const activeProjectId = activeProject?.id;
  useEffect(() => {
    void activeProjectId;
    setExcludedIds(new Set());
    setStatusMessage(null);
    setStatusError(null);
  }, [activeProjectId]);

  const projectSheets = useMemo(() => {
    if (!activeProject) return [];
    return calculationSheets
      .filter((s) => s.projectId === activeProject.id)
      .sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
  }, [activeProject, calculationSheets]);

  const includedSheets = useMemo(
    () => projectSheets.filter((s) => !excludedIds.has(s.id)),
    [excludedIds, projectSheets],
  );

  const toggleInclude = (id: string) => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDownloadPdf = async () => {
    if (!activeProject) return;
    setExporting(true);
    setStatusError(null);
    setStatusMessage(null);
    try {
      const { exportCalculationSheetPdf } = await import("./exportPdf");
      const result = await exportCalculationSheetPdf({
        project: activeProject,
        sheets: includedSheets,
        language: reportLang,
        includeStandardsTable,
        includeNotes,
        includeDisclaimer,
      });
      setStatusMessage(
        isRtl
          ? `فایل ${result.filename} (${toPersianDigits(String(result.pageCount))} صفحه · ${Math.round(result.byteLength / 1024)} KB) با موفقیت ذخیره شد.`
          : `Downloaded ${result.filename} (${result.pageCount} page(s) · ${Math.round(result.byteLength / 1024)} KB).`,
      );
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "PDF export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleExportProjectJson = () => {
    if (!activeProject) return;
    const json = exportWorkspaceJson(activeProject.id);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeProject.code.replace(/[^A-Za-z0-9-_]+/g, "-")}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  if (!activeProject) {
    return (
      <SurfaceCard code="ISO 7200" title={t(WORKBENCH_COPY.tabs.pdf)}>
        <p className="text-xs text-ink-muted">{t(WORKBENCH_COPY.pdf.noProject)}</p>
      </SurfaceCard>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="print:hidden metra-no-print">
        <SurfaceCard
          code="ISO 7200"
          title={t(WORKBENCH_COPY.tabs.pdf)}
          subtitle={
            isRtl
              ? "موتور PDF کاملاً آفلاین با فونت‌های درون‌زا (Vazirmatn / Inter / JetBrains Mono) و چاپ برداری A4"
              : "100% offline HarfBuzz-shaped A4 PDF download plus native vector print"
          }
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:items-end">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  {t(WORKBENCH_COPY.pdf.reportLang)}
                </span>
                <SegmentedControl
                  dataTestId="pdf-lang-toggle"
                  ariaLabel={t(WORKBENCH_COPY.pdf.reportLang)}
                  size="sm"
                  value={reportLang}
                  onChange={(v) => setReportLang(v as ReportLanguage)}
                  options={[
                    { value: "fa", label: isRtl ? "فارسی (RTL)" : "FA (RTL)" },
                    { value: "en", label: "English (LTR)" },
                    { value: "both", label: isRtl ? "دوزبانه (FA+EN)" : "Bilingual" },
                  ]}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <button
                  type="button"
                  data-testid="workbench-download-pdf-btn"
                  disabled={exporting}
                  onClick={() => {
                    void handleDownloadPdf();
                  }}
                  className="metra-control-border border-accent bg-accent text-accent-fg disabled:opacity-50 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {exporting
                      ? t(WORKBENCH_COPY.pdf.generating)
                      : t(WORKBENCH_COPY.pdf.downloadBtn)}
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="workbench-print-pdf-btn"
                  onClick={() => window.print()}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{t(WORKBENCH_COPY.pdf.printBtn)}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportProjectJson}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  <FileJson className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{t(WORKBENCH_COPY.pdf.exportProjectJson)}</span>
                </button>
              </div>
            </div>

            <div className="w-full flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink">
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={includeStandardsTable}
                  onChange={(e) => setIncludeStandardsTable(e.target.checked)}
                  className="h-4 w-4 accent-[var(--metra-accent)]"
                />
                <span>{t(WORKBENCH_COPY.pdf.includeStandards)}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={includeNotes}
                  onChange={(e) => setIncludeNotes(e.target.checked)}
                  className="h-4 w-4 accent-[var(--metra-accent)]"
                />
                <span>{t(WORKBENCH_COPY.pdf.includeNotes)}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={includeDisclaimer}
                  onChange={(e) => setIncludeDisclaimer(e.target.checked)}
                  className="h-4 w-4 accent-[var(--metra-accent)]"
                />
                <span>{t(WORKBENCH_COPY.pdf.includeDisclaimer)}</span>
              </label>
            </div>

            {projectSheets.length > 0 && (
              <div className="w-full flex flex-wrap items-center gap-2">
                {projectSheets.map((s) => (
                  <label
                    key={s.id}
                    className="metra-border inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border-border bg-surface-recessed px-2.5 py-1 text-[11px] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={!excludedIds.has(s.id)}
                      onChange={() => toggleInclude(s.id)}
                      className="h-3.5 w-3.5 accent-[var(--metra-accent)]"
                    />
                    <span>{isRtl ? s.toolTitle.fa : s.toolTitle.en}</span>
                  </label>
                ))}
              </div>
            )}

            {(statusMessage || statusError) && (
              <div data-testid="workbench-pdf-status">
                <MicroLedStatus
                  status={statusError ? "limit" : "nominal"}
                  label={statusError ?? statusMessage ?? ""}
                />
              </div>
            )}
          </div>
        </SurfaceCard>
      </div>

      <div className="overflow-x-auto metra-scrollbar pb-2 print:overflow-visible print:pb-0">
        <CalculationSheetDocument
          project={activeProject}
          sheets={includedSheets}
          language={reportLang}
          includeStandardsTable={includeStandardsTable}
          includeNotes={includeNotes}
          includeDisclaimer={includeDisclaimer}
        />
      </div>
    </div>
  );
}
