import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { ISO_7200_STANDARD_REF } from "@metra/engineering-core";
import { useEffect, useMemo, useState } from "react";
import { BackupTab } from "./BackupTab";
import { BookmarksTab } from "./BookmarksTab";
import { WORKBENCH_COPY, type WorkbenchTabId } from "./copy";
import { ProjectsTab } from "./ProjectsTab";
import { PdfExportTab } from "./pdf/PdfExportTab";

const VALID_TABS: readonly WorkbenchTabId[] = ["projects", "pdf", "bookmarks", "backup"];

function parseTab(raw: string | null): WorkbenchTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as WorkbenchTabId;
  }
  return "projects";
}

export default function WorkbenchModuleView() {
  const { t, isRtl } = useI18n();
  const { search } = useHashRoute();
  const { projects, activeProjectId, setActiveProjectId, storageError } = useWorkbench();

  const initialParams = new URLSearchParams(search);
  const [activeTab, setActiveTab] = useState<WorkbenchTabId>(() =>
    parseTab(initialParams.get("tab")),
  );

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as WorkbenchTabId);
    }
    const prj = params.get("project");
    if (prj && projects.some((p) => p.id === prj)) {
      setActiveProjectId(prj);
    }
  }, [projects, search, setActiveProjectId]);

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
          headerAction={
            <span className="metra-border rounded-md border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold tracking-wider text-ink-muted">
              {t(WORKBENCH_COPY.header.badge)}
            </span>
          }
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
    </div>
  );
}
