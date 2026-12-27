import {
  AI_SETTINGS_CHANGED_EVENT,
  hasStoredApiKey,
  readAiSettings,
  readStoredApiKey,
} from "@core/ai/storage";
import { useI18n } from "@core/i18n/useI18n";
import {
  MicroLedStatus,
  renderBidiProse,
  SegmentedControl,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { toPersianDigits, type WorkbenchProject } from "@metra/engineering-core";
import { Download, FileJson, FileSpreadsheet, FileText, Printer, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { WORKBENCH_COPY } from "../copy";
import { CalculationSheetDocument } from "./CalculationSheetDocument";
import type { ReportLanguage } from "./canvasRenderer";

export interface PdfExportTabProps {
  readonly activeProject: WorkbenchProject | null;
}

export function PdfExportTab({ activeProject }: PdfExportTabProps) {
  const { t, locale, isRtl } = useI18n();
  const { calculationSheets, exportWorkspaceJson, updateProject } = useWorkbench();

  const [reportLang, setReportLang] = useState<ReportLanguage>(locale === "fa" ? "fa" : "en");
  const [excludedIds, setExcludedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [includeStandardsTable, setIncludeStandardsTable] = useState(true);
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeDisclaimer, setIncludeDisclaimer] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [aiReady, setAiReady] = useState<boolean>(() => hasStoredApiKey());
  const [draftingSummary, setDraftingSummary] = useState(false);
  const [aiSummaryMeta, setAiSummaryMeta] = useState<{
    readonly model: string;
    readonly latencyMs: number;
  } | null>(null);
  const [aiSummaryError, setAiSummaryError] = useState<{
    readonly message: string;
    readonly techDetail?: string;
  } | null>(null);
  const [undoSummarySnapshot, setUndoSummarySnapshot] = useState<{
    readonly projectId: string;
    readonly notes: string;
  } | null>(null);
  const activeProjectIdRef = useRef<string | undefined>(activeProject?.id);
  activeProjectIdRef.current = activeProject?.id;

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onSettingsChanged = () => setAiReady(hasStoredApiKey());
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener(AI_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener(AI_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    };
  }, []);

  const activeProjectId = activeProject?.id;
  useEffect(() => {
    void activeProjectId;
    setExcludedIds(new Set());
    setStatusMessage(null);
    setStatusError(null);
    setAiSummaryMeta(null);
    setAiSummaryError(null);
    setUndoSummarySnapshot(null);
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

  const handleExportXlsx = async () => {
    if (!activeProject) return;
    setExporting(true);
    setStatusError(null);
    setStatusMessage(null);
    try {
      const { exportProjectXlsx } = await import("../export/exportXlsx");
      const res = exportProjectXlsx({
        project: activeProject,
        sheets: includedSheets,
        language: reportLang,
      });
      setStatusMessage(
        isRtl
          ? `فایل اکسل ${res.filename} (${Math.round(res.byteLength / 1024)} KB) با موفقیت ذخیره شد.`
          : `Downloaded Excel ${res.filename} (${Math.round(res.byteLength / 1024)} KB).`,
      );
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "XLSX export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleExportCsv = async () => {
    if (!activeProject) return;
    setExporting(true);
    setStatusError(null);
    setStatusMessage(null);
    try {
      const { exportProjectCsv } = await import("../export/exportCsv");
      const res = exportProjectCsv({
        project: activeProject,
        sheets: includedSheets,
        language: reportLang,
      });
      setStatusMessage(
        isRtl
          ? `فایل CSV ${res.filename} (UTF-8 BOM) با موفقیت ذخیره شد.`
          : `Downloaded CSV ${res.filename} (UTF-8 BOM).`,
      );
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : "CSV export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleDraftSummaryWithAi = async () => {
    if (!activeProject || !online || !aiReady || includedSheets.length === 0) return;
    const targetProjectId = activeProject.id;
    const prevNotes = activeProject.notes;
    setDraftingSummary(true);
    setAiSummaryError(null);
    setAiSummaryMeta(null);
    try {
      const { draftFormalEngineeringSummary, formatLocalizedAiError } = await import(
        "@core/ai/gapgptClient"
      );
      try {
        const res = await draftFormalEngineeringSummary({
          project: activeProject,
          sheets: includedSheets,
          language: reportLang,
          settings: readAiSettings(),
          apiKey: readStoredApiKey(),
        });
        updateProject(targetProjectId, { notes: res.content });
        setIncludeNotes(true);
        if (activeProjectIdRef.current === targetProjectId) {
          if (prevNotes.trim().length > 0) {
            setUndoSummarySnapshot({ projectId: targetProjectId, notes: prevNotes });
          } else {
            setUndoSummarySnapshot(null);
          }
          setAiSummaryMeta({ model: res.model, latencyMs: res.latencyMs });
        }
      } catch (err) {
        if (activeProjectIdRef.current === targetProjectId) {
          setAiSummaryError(formatLocalizedAiError(err, locale));
        }
      }
    } catch {
      if (activeProjectIdRef.current === targetProjectId) {
        setAiSummaryError({
          message: isRtl
            ? "بارگذاری ماژول دستیار هوش مصنوعی ناموفق بود."
            : "Could not load the AI summary module.",
        });
      }
    } finally {
      if (activeProjectIdRef.current === targetProjectId) {
        setDraftingSummary(false);
      }
    }
  };

  const handleUndoAiSummary = () => {
    if (!activeProject || !undoSummarySnapshot) return;
    if (undoSummarySnapshot.projectId !== activeProject.id) return;
    updateProject(activeProject.id, { notes: undoSummarySnapshot.notes });
    setUndoSummarySnapshot(null);
    setAiSummaryMeta(null);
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
                  data-testid="wb-export-xlsx"
                  disabled={exporting}
                  onClick={() => {
                    void handleExportXlsx();
                  }}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink disabled:opacity-50 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{isRtl ? "اکسل (.xlsx)" : "Export Excel (.xlsx)"}</span>
                </button>
                <button
                  type="button"
                  data-testid="wb-export-csv"
                  disabled={exporting}
                  onClick={() => {
                    void handleExportCsv();
                  }}
                  className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink disabled:opacity-50 inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{isRtl ? "خروجی CSV" : "Export CSV (.csv)"}</span>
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

            {/* Executive Summary / Optional AI Formal Report Writer */}
            <div className="metra-border-t border-border pt-3 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="wb-executive-summary-input"
                  className="text-xs font-medium text-ink-muted"
                >
                  {renderBidiProse(
                    isRtl
                      ? "خلاصه فنی و یادداشت اجرایی گزارش (ISO 7200)"
                      : "Executive Summary / Project Notes (ISO 7200)",
                    isRtl,
                  )}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="wb-ai-draft-summary-btn"
                    disabled={!online || !aiReady || draftingSummary || includedSheets.length === 0}
                    onClick={() => {
                      void handleDraftSummaryWithAi();
                    }}
                    className="metra-transition metra-control-border border-accent bg-accent-soft hover:bg-accent hover:text-accent-fg text-ink disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>
                      {draftingSummary
                        ? isRtl
                          ? "در حال نگارش..."
                          : "Drafting summary..."
                        : renderBidiProse(
                            isRtl
                              ? "نگارش خلاصه فنی (هوش مصنوعی — Claude Haiku 5.5)"
                              : "Draft Engineering Summary (AI — Claude Haiku 5.5)",
                            isRtl,
                          )}
                    </span>
                  </button>
                  {!aiReady && online ? (
                    <button
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("metra:open-ai-copilot", {
                            detail: { tab: "settings" },
                          }),
                        )
                      }
                      className="text-[11px] font-medium text-accent hover:underline cursor-pointer"
                    >
                      {renderBidiProse(isRtl ? "تنظیم کلید API" : "Configure AI key", isRtl)}
                    </button>
                  ) : null}
                </div>
              </div>
              <textarea
                id="wb-executive-summary-input"
                data-testid="wb-executive-summary-input"
                rows={3}
                value={activeProject.notes}
                onChange={(e) => updateProject(activeProject.id, { notes: e.target.value })}
                placeholder={
                  isRtl
                    ? "خلاصه مهندسی یا یادداشت پروژه برای درج در ابتدای گزارش PDF..."
                    : "Optional executive summary or engineering notes rendered inside the ISO 7200 PDF..."
                }
                className="metra-control-border border-border focus:border-accent bg-surface-recessed rounded-[var(--radius-control)] px-3 py-2 text-xs text-ink outline-none"
              />
              {!online ? (
                <p className="text-[11px] text-ink-subtle">
                  {isRtl
                    ? "در حالت آفلاین تولید خلاصه با هوش مصنوعی غیرفعال است؛ متن را می‌توانید به‌صورت دستی ویرایش کنید."
                    : "Offline mode: AI drafting is disabled, manual editing works offline."}
                </p>
              ) : !aiReady ? (
                <p className="text-[11px] text-ink-subtle">
                  {renderBidiProse(
                    isRtl
                      ? "برای فعال‌سازی نگارش خودکار با claude-haiku-5-5، کلید API را در تنظیمات دستیار AI (Alt+A) وارد کنید."
                      : "Enter your API key in AI Settings (Alt+A) to enable claude-haiku-5-5 summary drafting.",
                    isRtl,
                  )}
                </p>
              ) : null}
              {aiSummaryMeta ? (
                <div
                  data-testid="wb-ai-summary-status"
                  className="flex flex-wrap items-center gap-2 text-[11px] text-status-ok"
                >
                  <MicroLedStatus
                    status="nominal"
                    label={isRtl ? "خلاصه فنی درج شد" : "Summary drafted"}
                  />
                  <TechValue>{aiSummaryMeta.model}</TechValue>
                  <TechValue>{`${aiSummaryMeta.latencyMs} ms`}</TechValue>
                  {undoSummarySnapshot?.projectId === activeProject.id ? (
                    <button
                      type="button"
                      data-testid="wb-ai-summary-undo"
                      onClick={handleUndoAiSummary}
                      className="metra-control-border border-border bg-surface hover:border-accent text-ink rounded-[var(--radius-control)] px-2 py-0.5 text-[10px] font-medium cursor-pointer"
                    >
                      {isRtl ? "بازگردانی یادداشت قبلی" : "Restore previous note"}
                    </button>
                  ) : null}
                </div>
              ) : null}
              {aiSummaryError ? (
                <div
                  role="alert"
                  className="metra-border border-status-danger bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] text-status-danger flex items-start justify-between gap-2"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span>{renderBidiProse(aiSummaryError.message, isRtl)}</span>
                    {aiSummaryError.techDetail ? (
                      <TechValue className="rounded metra-border border-status-danger/40 bg-surface px-1.5 py-0.5 text-[10px]">
                        {aiSummaryError.techDetail}
                      </TechValue>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiSummaryError(null)}
                    aria-label={isRtl ? "بستن خطا" : "Dismiss error"}
                    className="shrink-0 rounded p-0.5 hover:bg-surface text-status-danger cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>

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
