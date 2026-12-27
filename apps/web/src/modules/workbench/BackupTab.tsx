import { useI18n } from "@core/i18n/useI18n";
import { MicroLedStatus, ReadoutDisplay, SurfaceCard } from "@core/ui";
import { getOfflineStorageCounts, type OfflineStorageCounts, useWorkbench } from "@core/workbench";
import { toPersianDigits } from "@metra/engineering-core";
import { Download, Upload } from "lucide-react";
import { type ChangeEvent, useEffect, useState } from "react";
import { WORKBENCH_COPY } from "./copy";

export function BackupTab() {
  const { t, isRtl } = useI18n();
  const { projects, calculationSheets, bookmarks, exportWorkspaceJson, importWorkspaceJson } =
    useWorkbench();

  const [counts, setCounts] = useState<OfflineStorageCounts>({
    projects: projects.length,
    calculationSheets: calculationSheets.length,
    bookmarks: bookmarks.length,
    conversionHistory: 0,
    comparisonItems: 0,
  });
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    void getOfflineStorageCounts().then((res) => {
      if (res.ok) setCounts(res.data);
    });
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const handleExportFull = () => {
    const json = exportWorkspaceJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `METRA-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImportError(null);
    setImportSuccess(null);
    try {
      const text = await file.text();
      const res = await importWorkspaceJson(text);
      if (!res.ok) {
        if (res.error === "invalid-json") {
          setImportError(
            isRtl ? "فایل انتخاب‌شده JSON معتبر نیست." : "Selected file is not valid JSON.",
          );
        } else if (res.error === "invalid-schema") {
          setImportError(
            isRtl
              ? `ساختار فایل پشتیبان METRA نامعتبر است${res.details ? ` (${res.details})` : ""}.`
              : `Invalid METRA backup schema${res.details ? ` (${res.details})` : ""}.`,
          );
        } else {
          setImportError(res.details ?? "Storage error while importing backup.");
        }
        return;
      }
      setImportSuccess(
        isRtl
          ? `بازیابی انجام شد: ${toPersianDigits(String(res.counts?.projects ?? 0))} پروژه، ${toPersianDigits(String(res.counts?.sheets ?? 0))} محاسبه و ${toPersianDigits(String(res.counts?.bookmarks ?? 0))} نشانک ادغام گردید.`
          : `Imported ${res.counts?.projects ?? 0} project(s), ${res.counts?.sheets ?? 0} calculation(s), and ${res.counts?.bookmarks ?? 0} bookmark(s).`,
      );
    } catch {
      setImportError(isRtl ? "خطا در خواندن فایل." : "Could not read the selected file.");
    }
  };

  return (
    <SurfaceCard
      code="DEXIE v4"
      title={t(WORKBENCH_COPY.backup.title)}
      subtitle={t(WORKBENCH_COPY.backup.subtitle)}
      headerAction={
        <MicroLedStatus
          status={online ? "nominal" : "warning"}
          label={
            online
              ? isRtl
                ? "آنلاین (کش PWA آماده)"
                : "Online (PWA Ready)"
              : isRtl
                ? "حالت آفلاین"
                : "Offline Mode"
          }
        />
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <ReadoutDisplay
            label={isRtl ? "پروژه‌ها" : "Projects"}
            value={isRtl ? toPersianDigits(String(projects.length)) : String(projects.length)}
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "محاسبات ذخیره‌شده" : "Calculations"}
            value={
              isRtl
                ? toPersianDigits(String(calculationSheets.length))
                : String(calculationSheets.length)
            }
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "نشانک‌ها" : "Bookmarks"}
            value={isRtl ? toPersianDigits(String(bookmarks.length)) : String(bookmarks.length)}
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "تاریخچه مبدل" : "Converter History"}
            value={
              isRtl
                ? toPersianDigits(String(counts.conversionHistory))
                : String(counts.conversionHistory)
            }
            status="idle"
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "سینی مقایسه" : "Compare Tray"}
            value={
              isRtl
                ? toPersianDigits(String(counts.comparisonItems))
                : String(counts.comparisonItems)
            }
            status="idle"
            size="sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 metra-border-t border-border pt-4">
          <button
            type="button"
            data-testid="workbench-export-json-btn"
            onClick={handleExportFull}
            className="metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(WORKBENCH_COPY.backup.exportFull)}</span>
          </button>

          <label className="metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-medium cursor-pointer">
            <Upload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{t(WORKBENCH_COPY.backup.importLabel)}</span>
            <input
              type="file"
              accept=".json,application/json"
              data-testid="workbench-import-json-input"
              onChange={(e) => {
                void handleImportFile(e);
              }}
              className="sr-only"
            />
          </label>
        </div>

        {importSuccess && (
          <div
            data-testid="workbench-import-success"
            className="metra-border rounded-[var(--radius-control)] border-status-ok bg-surface-recessed px-3 py-2 text-xs text-status-ok"
          >
            {importSuccess}
          </div>
        )}
        {importError && (
          <div
            role="alert"
            data-testid="workbench-import-error"
            className="metra-border rounded-[var(--radius-control)] border-status-danger bg-surface-recessed px-3 py-2 text-xs text-status-danger"
          >
            {importError}
          </div>
        )}
      </div>
    </SurfaceCard>
  );
}
