import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute, useHashRoute } from "@core/router/useHashRoute";
import {
  AppModal,
  MicroLedStatus,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { useWorkbench } from "@core/workbench";
import type { SharedSheetPayload } from "@core/workbench/shareQr";
import { formatCalculationFieldValue, ISO_7200_STANDARD_REF } from "@metra/engineering-core";
import { useEffect, useMemo, useState } from "react";
import { BackupTab } from "./BackupTab";
import { BookmarksTab } from "./BookmarksTab";
import { WORKBENCH_COPY, type WorkbenchTabId } from "./copy";
import { ProjectsTab } from "./ProjectsTab";
import { PdfExportTab } from "./pdf/PdfExportTab";

const VALID_TABS: readonly WorkbenchTabId[] = ["projects", "pdf", "bookmarks", "backup"];

function parseTab(raw: string | null): WorkbenchTabId {
  if (raw === "export") {
    return "pdf";
  }
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as WorkbenchTabId;
  }
  return "projects";
}

export default function WorkbenchModuleView() {
  const { t, isRtl } = useI18n();
  const { search } = useHashRoute();
  const { projects, activeProjectId, setActiveProjectId, saveCalculation, storageError } =
    useWorkbench();

  const initialParams = new URLSearchParams(search);
  const [activeTab, setActiveTab] = useState<WorkbenchTabId>(() =>
    parseTab(initialParams.get("tab")),
  );
  const [sharedModalOpen, setSharedModalOpen] = useState(false);
  const [sharedPayload, setSharedPayload] = useState<SharedSheetPayload | null>(null);
  const [sharedError, setSharedError] = useState<string | null>(null);
  const [savingShared, setSavingShared] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    if (tab === "export") {
      setActiveTab("pdf");
    } else if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as WorkbenchTabId);
    }
    const prj = params.get("project");
    if (prj && projects.some((p) => p.id === prj)) {
      setActiveProjectId(prj);
    }
  }, [projects, search, setActiveProjectId]);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const shareToken = params.get("share");
    if (!shareToken) return undefined;
    let active = true;
    setSharedModalOpen(true);
    setSharedPayload(null);
    setSharedError(null);
    void import("@core/workbench/shareQr")
      .then(({ decodeSharedSheetPayload }) => {
        if (!active) return;
        const decoded = decodeSharedSheetPayload(shareToken);
        if (decoded.ok) {
          setSharedPayload(decoded.data);
        } else {
          setSharedError(
            decoded.error === "too-large"
              ? isRtl
                ? "لینک اشتراک‌گذاری بیش از حد بزرگ است."
                : "Shared payload exceeds maximum allowed size."
              : isRtl
                ? "ساختار لینک یا کد QR اشتراک‌گذاری نامعتبر است."
                : "Invalid or corrupted shared calculation link.",
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setSharedError(
          isRtl
            ? "بارگذاری ماژول رمزگشایی لینک اشتراک‌گذاری ناموفق بود."
            : "Failed to load offline share link decoder.",
        );
      });
    return () => {
      active = false;
    };
  }, [search, isRtl]);

  const closeSharedModal = () => {
    setSharedModalOpen(false);
    setSharedPayload(null);
    setSharedError(null);
    navigateToRoute("/workbench?tab=projects");
  };

  const handleImportSharedSheet = async () => {
    if (!sharedPayload || savingShared || sharedError) return;
    setSavingShared(true);
    try {
      const saved = saveCalculation(
        {
          moduleId: sharedPayload.m,
          toolTitle: sharedPayload.t,
          route: sharedPayload.r,
          standardRefs: sharedPayload.s,
          inputs: sharedPayload.i,
          outputs: sharedPayload.o,
          verdict: sharedPayload.vd,
        },
        {
          projectId: activeProject?.id,
          userNote: sharedPayload.n ?? "",
        },
      );
      setActiveProjectId(saved.project.id);
      setActiveTab("projects");
      const persistRes = await saved.persistPromise;
      if (!persistRes.ok) {
        setSharedError(
          isRtl
            ? "محاسبه در حافظه موقت اضافه شد، اما ذخیره در حافظه آفلاین (IndexedDB) ناموفق بود."
            : "Sheet added to memory, but saving to offline storage (IndexedDB) failed.",
        );
        return;
      }
      closeSharedModal();
    } finally {
      setSavingShared(false);
    }
  };

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null,
    [activeProjectId, projects],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="print:hidden metra-no-print flex flex-col gap-5">
        <SurfaceCard
          code="MOD-08"
          title={t(WORKBENCH_COPY.header.title)}
          subtitle={t(WORKBENCH_COPY.header.subtitle)}
          calibrationTicks
        >
          <div
            className="flex flex-wrap items-center gap-2"
            data-testid="workbench-standards-strip"
          >
            <StandardBadge refData={ISO_7200_STANDARD_REF} />
          </div>
        </SurfaceCard>

        <SegmentedControl
          ariaLabel="MOD-08 Workbench"
          gridClassName="grid-cols-2 sm:grid-cols-4"
          value={activeTab}
          onChange={(v) => setActiveTab(v as WorkbenchTabId)}
          options={VALID_TABS.map((id) => ({
            value: id,
            label: t(WORKBENCH_COPY.tabs[id]),
          }))}
          dataTestId="workbench-tabs"
        />

        {storageError && (
          <div
            role="alert"
            data-testid="workbench-storage-error"
            className="metra-border rounded-[var(--radius-control)] border-status-warn bg-surface-recessed px-3 py-2 text-xs text-status-warn"
          >
            {isRtl
              ? `هشدار حافظه آفلاین (IndexedDB): ${storageError}. تغییرات ممکن است فقط به‌صورت موقت در حافظه نگهداری شوند.`
              : `Offline storage warning (IndexedDB): ${storageError}. Changes may remain in memory only.`}
          </div>
        )}
      </div>

      {activeTab === "projects" && (
        <ProjectsTab
          activeProject={activeProject}
          onSelectProject={setActiveProjectId}
          onGoToPdf={() => setActiveTab("pdf")}
        />
      )}
      {activeTab === "pdf" && <PdfExportTab activeProject={activeProject} />}
      {activeTab === "bookmarks" && <BookmarksTab />}
      {activeTab === "backup" && <BackupTab />}

      <AppModal
        open={sharedModalOpen}
        onClose={closeSharedModal}
        title={isRtl ? "دریافت محاسبه اشتراک‌گذاری‌شده (آفلاین)" : "Import Shared Calculation"}
        subtitle={sharedPayload ? (isRtl ? sharedPayload.t.fa : sharedPayload.t.en) : undefined}
        maxWidthClass="max-w-lg"
        footer={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeSharedModal}
              className="metra-control-border border-border bg-surface text-ink rounded-[var(--radius-control)] px-3 py-1.5 text-xs cursor-pointer"
            >
              {isRtl ? "بستن" : "Cancel"}
            </button>
            {sharedPayload && !sharedError ? (
              <button
                type="button"
                data-testid="wb-shared-import-confirm"
                disabled={savingShared}
                onClick={() => {
                  void handleImportSharedSheet();
                }}
                className="metra-control-border border-accent bg-accent text-accent-fg disabled:opacity-50 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                {savingShared
                  ? isRtl
                    ? "در حال ذخیره..."
                    : "Saving..."
                  : isRtl
                    ? "ذخیره در پروژه فعال"
                    : "Save to Active Project"}
              </button>
            ) : null}
          </div>
        }
      >
        <div data-testid="wb-shared-import-modal" className="flex flex-col gap-3">
          {sharedError ? (
            <p role="alert" className="text-xs text-status-danger">
              {renderBidiProse(sharedError, isRtl)}
            </p>
          ) : sharedPayload ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {sharedPayload.s.map((ref) => (
                  <StandardBadge key={`${ref.standard}-${ref.edition}`} refData={ref} compact />
                ))}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
                  <div className="mb-1 text-[10px] font-semibold text-ink-subtle">
                    {isRtl ? "ورودی‌ها" : "Inputs"}
                  </div>
                  {(() => {
                    const seen = new Map<string, number>();
                    return sharedPayload.i.map((f) => {
                      const baseKey = `${f.label.en}|${f.value}|${f.unit ?? ""}`;
                      const occ = (seen.get(baseKey) ?? 0) + 1;
                      seen.set(baseKey, occ);
                      return (
                        <div
                          key={`si-${baseKey}-${occ}`}
                          className="flex justify-between gap-2 py-0.5"
                        >
                          <span className="text-ink-muted">
                            {renderBidiProse(isRtl ? f.label.fa : f.label.en, isRtl)}
                          </span>
                          <TechValue>
                            {`${formatCalculationFieldValue(f.value, isRtl ? "fa" : "en")}${f.unit ? ` ${f.unit}` : ""}`}
                          </TechValue>
                        </div>
                      );
                    });
                  })()}
                </div>
                <div className="rounded-[var(--radius-control)] metra-border border-accent/40 bg-surface-recessed p-2.5">
                  <div className="mb-1 text-[10px] font-semibold text-accent">
                    {isRtl ? "نتایج" : "Results"}
                  </div>
                  {(() => {
                    const seen = new Map<string, number>();
                    return sharedPayload.o.map((f) => {
                      const baseKey = `${f.label.en}|${f.value}|${f.unit ?? ""}`;
                      const occ = (seen.get(baseKey) ?? 0) + 1;
                      seen.set(baseKey, occ);
                      return (
                        <div
                          key={`so-${baseKey}-${occ}`}
                          className="flex justify-between gap-2 py-0.5"
                        >
                          <span className="text-ink-muted">
                            {renderBidiProse(isRtl ? f.label.fa : f.label.en, isRtl)}
                          </span>
                          <TechValue className={f.highlight ? "font-bold text-accent" : ""}>
                            {`${formatCalculationFieldValue(f.value, isRtl ? "fa" : "en")}${f.unit ? ` ${f.unit}` : ""}`}
                          </TechValue>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
              {sharedPayload.vd ? (
                <MicroLedStatus
                  status={sharedPayload.vd.status}
                  label={isRtl ? sharedPayload.vd.label.fa : sharedPayload.vd.label.en}
                />
              ) : null}
              {sharedPayload.n ? (
                <p className="text-[11px] text-ink-muted">
                  {renderBidiProse(sharedPayload.n, isRtl)}
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-xs text-ink-muted">
              {isRtl ? "در حال رمزگشایی لینک..." : "Decoding shared link..."}
            </p>
          )}
        </div>
      </AppModal>
    </div>
  );
}
