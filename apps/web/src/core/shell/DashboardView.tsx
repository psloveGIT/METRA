import { useI18n } from "@core/i18n/useI18n";
import { MODULE_REGISTRY } from "@core/registry/moduleRegistry";
import type { MetraModuleCategory } from "@core/registry/types";
import { navigateToRoute } from "@core/router/useHashRoute";
import { useCommandPalette } from "@core/state/CommandPaletteProvider";
import {
  AppErrorBoundary,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { toPersianDigits } from "@metra/engineering-core";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileDown,
  FlaskConical,
  FolderOpen,
  Search,
  Sparkles,
} from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";

const LazyMetrologicalVerificationPanel = lazy(() => import("./MetrologicalVerificationPanel"));

type CategoryFilter = "all" | MetraModuleCategory;

interface StarterWorkflow {
  readonly id: string;
  readonly code: string;
  readonly route: string;
  readonly title: { readonly fa: string; readonly en: string };
}

const STARTER_WORKFLOWS: readonly StarterWorkflow[] = [
  {
    id: "b313-wall",
    code: "ASME B31.3",
    route: "/process-piping?tab=thickness",
    title: { fa: "ضخامت جدار لوله", en: "Pipe Wall Thickness" },
  },
  {
    id: "api610-pump",
    code: "API 610",
    route: "/plant-equipment?tab=pumps",
    title: { fa: "پمپ و قوانین تشابه", en: "Centrifugal Pump Laws" },
  },
  {
    id: "iec-cable",
    code: "IEC 60364",
    route: "/electrical?tab=cables",
    title: { fa: "سایزینگ کابل", en: "Cable Sizing" },
  },
  {
    id: "ral-213",
    code: "RAL 213",
    route: "/coatings?tab=ral",
    title: { fa: "پالت رنگ صنعتی", en: "Classic Color Palette" },
  },
];

export function DashboardView() {
  const { t, dict, isRtl } = useI18n();
  const { open: openCommandPalette } = useCommandPalette();
  const { projects, activeProjectId, calculationSheets, bookmarks } = useWorkbench();
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [verificationOpen, setVerificationOpen] = useState(false);

  const filteredModules = useMemo(() => {
    if (categoryFilter === "all") return MODULE_REGISTRY;
    return MODULE_REGISTRY.filter((mod) => mod.category === categoryFilter);
  }, [categoryFilter]);

  const activeModulesCount = useMemo(
    () => MODULE_REGISTRY.filter((mod) => mod.status === "active").length,
    [],
  );

  const verifiedStandardsCount = useMemo(() => {
    const unique = new Set<string>();
    for (const mod of MODULE_REGISTRY) {
      for (const ref of mod.standards) {
        unique.add(`${ref.standard}|${ref.edition}`);
      }
    }
    return unique.size;
  }, []);

  const activeProject = useMemo(() => {
    if (projects.length === 0) return null;
    return projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;
  }, [projects, activeProjectId]);

  const activeProjectSheetsCount = useMemo(() => {
    if (!activeProject) return calculationSheets.length;
    return calculationSheets.filter((s) => s.projectId === activeProject.id).length;
  }, [activeProject, calculationSheets]);

  const recentBookmarks = useMemo(
    () => [...bookmarks].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4),
    [bookmarks],
  );

  const categoryOptions = useMemo(() => {
    const totalLabel = isRtl
      ? `${t(dict.nav.categories.all)} (${toPersianDigits(String(MODULE_REGISTRY.length))})`
      : `${t(dict.nav.categories.all)} (${MODULE_REGISTRY.length})`;
    return [
      { value: "all" as const, label: totalLabel },
      { value: "core" as const, label: t(dict.nav.categories.core) },
      { value: "discipline" as const, label: t(dict.nav.categories.discipline) },
      { value: "reference" as const, label: t(dict.nav.categories.reference) },
    ];
  }, [t, dict, isRtl]);

  const fmtNum = (n: number) => (isRtl ? toPersianDigits(String(n)) : String(n));

  const heroStatusLabel = isRtl
    ? `نسخه ۲.۰ · ${fmtNum(activeModulesCount)}/${fmtNum(MODULE_REGISTRY.length)} ماژول فعال · آفلاین`
    : `v2.0 · ${activeModulesCount}/${MODULE_REGISTRY.length} Active · Offline-Ready`;

  const openAiCopilot = () => {
    window.dispatchEvent(new CustomEvent("metra:open-ai-copilot", { detail: { tab: "chat" } }));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Production Engineering Command Header */}
      <SurfaceCard
        code="METRA v2.0"
        title={t(dict.dashboard.heroTitle)}
        subtitle={t(dict.dashboard.heroDescription)}
        calibrationTicks
        headerAction={<MicroLedStatus status="nominal" pulse label={heroStatusLabel} />}
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            data-testid="dash-action-search"
            onClick={openCommandPalette}
            className="metra-transition metra-control-border border-accent bg-accent text-accent-fg hover:opacity-95 inline-flex min-h-[42px] items-center justify-between gap-2 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {isRtl ? "جستجوی سریع استاندارد و ابزار" : "Quick Search & Standards"}
              </span>
            </span>
            <TechValue className="shrink-0 rounded bg-black/20 px-1.5 py-0.5 text-[10px]">
              Ctrl+K
            </TechValue>
          </button>

          <button
            type="button"
            data-testid="dash-action-ai"
            onClick={openAiCopilot}
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex min-h-[42px] items-center justify-between gap-2 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span className="truncate">
                {isRtl ? "دستیار مهندسی هوشمند" : "AI Engineering Copilot"}
              </span>
            </span>
            <TechValue className="shrink-0 rounded metra-border border-border bg-surface px-1.5 py-0.5 text-[10px] text-ink-muted">
              Alt+A
            </TechValue>
          </button>

          <button
            type="button"
            data-testid="dash-action-workbench"
            onClick={() => navigateToRoute("/workbench")}
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex min-h-[42px] items-center justify-between gap-2 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <ClipboardList className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span className="truncate">
                {isRtl ? "میزکار پروژه و خروجی PDF" : "Project Workbench & PDF"}
              </span>
            </span>
            <TechValue className="shrink-0 rounded metra-border border-border bg-surface px-1.5 py-0.5 text-[10px] text-ink-muted">
              MOD-08
            </TechValue>
          </button>
        </div>

        {/* Compact 4-KPI Production Summary Row */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 metra-border-t border-border pt-4">
          <ReadoutDisplay
            label={t(dict.dashboard.kpiModules)}
            value={`${fmtNum(activeModulesCount)}/${fmtNum(MODULE_REGISTRY.length)}`}
            caption={
              isRtl
                ? `${fmtNum(activeModulesCount)} ${t(dict.dashboard.phaseBadgeActive)}`
                : `${activeModulesCount} active`
            }
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={t(dict.dashboard.kpiDatasets)}
            value={fmtNum(verifiedStandardsCount)}
            caption={
              isRtl
                ? `${fmtNum(MODULE_REGISTRY.length)} حوزه استاندارد آفلاین`
                : `${MODULE_REGISTRY.length} offline domains`
            }
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={t(dict.dashboard.kpiProjectSheets)}
            value={fmtNum(activeProjectSheetsCount)}
            caption={
              activeProject ? activeProject.code : isRtl ? "بدون پروژه فعال" : "No active project"
            }
            status={activeProject ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={t(dict.dashboard.kpiExternal)}
            value={fmtNum(0)}
            caption={isRtl ? "۱۰۰٪ آفلاین PWA" : "100% Offline PWA"}
            status="nominal"
            size="sm"
          />
        </div>
      </SurfaceCard>

      {/* 2. Live Workspace Continuity Strip */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Active Project Quick-Resume */}
        <div data-testid="dash-active-project-card" className="h-full">
          <SurfaceCard
            code="MOD-08"
            title={isRtl ? "ادامه سریع پروژه فعال" : "Active Project Quick-Resume"}
            subtitle={
              isRtl
                ? "ذخیره‌سازی محلی در Dexie و خروجی استاندارد ISO 7200"
                : "Local Dexie archive with ISO 7200 export readiness"
            }
            className="h-full"
          >
            {activeProject ? (
              <div className="flex flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2 py-0.5 text-[11px] font-semibold text-accent">
                    <TechValue>{activeProject.code}</TechValue>
                  </span>
                  <span className="inline-flex items-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2 py-0.5 text-[11px] text-ink-muted">
                    <TechValue>
                      {activeProject.revision.startsWith("Rev")
                        ? activeProject.revision
                        : `Rev. ${activeProject.revision}`}
                    </TechValue>
                  </span>
                  <span className="inline-flex items-center rounded-[var(--radius-control)] metra-border border-accent bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                    <TechValue>{activeProject.docStatus ?? "IFA"}</TechValue>
                  </span>
                </div>

                <div>
                  <p className="text-sm font-semibold text-ink">
                    {renderBidiProse(activeProject.title, isRtl)}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {isRtl
                      ? `${fmtNum(activeProjectSheetsCount)} برگه محاسباتی ذخیره شده در این پروژه`
                      : `${activeProjectSheetsCount} saved calculation sheet${activeProjectSheetsCount === 1 ? "" : "s"} in this project`}
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigateToRoute("/workbench")}
                    className="metra-transition metra-control-border border-accent bg-accent-soft text-ink hover:bg-accent hover:text-accent-fg inline-flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{isRtl ? "ادامه در میزکار پروژه" : "Resume in Workbench"}</span>
                    <ForwardArrow className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToRoute("/workbench?tab=export")}
                    className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap"
                  >
                    <FileDown className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{isRtl ? "خروجی PDF / XLSX" : "PDF / XLSX Export"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-3">
                <p className="text-xs leading-relaxed text-ink-muted">
                  {isRtl
                    ? "هنوز پروژه‌ای ثبت نشده است. با ۴ قالب آماده صنعتی (پایپینگ، پمپ، برق و پوشش) یک پروژه جدید بسازید."
                    : "No project saved yet. Create a project or launch one of the 4 industrial engineering templates."}
                </p>
                <div>
                  <button
                    type="button"
                    onClick={() => navigateToRoute("/workbench")}
                    className="metra-transition metra-control-border border-accent bg-accent-soft text-ink hover:bg-accent hover:text-accent-fg inline-flex items-center gap-2 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isRtl ? "ایجاد پروژه یا بارگذاری قالب" : "Open Workbench Templates"}
                    </span>
                    <ForwardArrow className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </SurfaceCard>
        </div>

        {/* Pinned Bookmarks / Starter Workflows */}
        <div data-testid="dash-bookmarks-strip" className="h-full">
          <SurfaceCard
            code={recentBookmarks.length > 0 ? "BOOKMARKS" : "SHORTCUTS"}
            title={
              recentBookmarks.length > 0
                ? isRtl
                  ? "نشانک‌های سنجاق‌شده"
                  : "Pinned Bookmarks"
                : isRtl
                  ? "جریان‌های کاری پیشنهادی"
                  : "Starter Engineering Workflows"
            }
            subtitle={
              recentBookmarks.length > 0
                ? isRtl
                  ? "دسترسی مستقیم به ابزارها و تب‌های ذخیره‌شده"
                  : "One-click jump to your saved engineering views"
                : isRtl
                  ? "شروع سریع محاسبات کلیدی در ۴ رشته پرکاربرد"
                  : "Fast deep links into high-frequency design calculators"
            }
            headerAction={
              recentBookmarks.length > 0 ? (
                <button
                  type="button"
                  onClick={() => navigateToRoute("/workbench?tab=bookmarks")}
                  className="metra-transition text-xs font-medium text-accent hover:underline cursor-pointer whitespace-nowrap"
                >
                  {isRtl ? "مدیریت همه" : "Manage all"}
                </button>
              ) : undefined
            }
            className="h-full"
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {recentBookmarks.length > 0
                ? recentBookmarks.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => navigateToRoute(b.route)}
                      className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-start flex flex-col gap-1 rounded-[var(--radius-control)] px-3 py-2 cursor-pointer"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Bookmark
                            className="h-3.5 w-3.5 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <span className="truncate text-xs font-semibold text-ink">
                            {renderBidiProse(t(b.title), isRtl)}
                          </span>
                        </span>
                        <ForwardArrow
                          className="h-3.5 w-3.5 shrink-0 text-ink-subtle"
                          aria-hidden="true"
                        />
                      </span>
                      {b.standardCode ? (
                        <TechValue className="text-[11px] text-ink-muted">
                          {b.standardCode}
                        </TechValue>
                      ) : null}
                    </button>
                  ))
                : STARTER_WORKFLOWS.map((wf) => (
                    <button
                      key={wf.id}
                      type="button"
                      onClick={() => navigateToRoute(wf.route)}
                      className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-start flex flex-col gap-1 rounded-[var(--radius-control)] px-3 py-2 cursor-pointer"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-ink">
                          {renderBidiProse(t(wf.title), isRtl)}
                        </span>
                        <ForwardArrow
                          className="h-3.5 w-3.5 shrink-0 text-ink-subtle"
                          aria-hidden="true"
                        />
                      </span>
                      <TechValue className="text-[11px] text-accent">{wf.code}</TechValue>
                    </button>
                  ))}
            </div>
          </SurfaceCard>
        </div>
      </div>

      {/* 3. Symmetric 10-Module Production Grid (2x5 balanced on tablet/desktop) */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {renderBidiProse(t(dict.dashboard.moduleGridTitle), isRtl)}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {renderBidiProse(t(dict.dashboard.moduleGridSubtitle), isRtl)}
            </p>
          </div>
          <SegmentedControl
            options={categoryOptions}
            value={categoryFilter}
            onChange={setCategoryFilter}
            ariaLabel={t(dict.nav.modules)}
            size="sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredModules.map((mod) => {
            const Icon = mod.icon;
            const primaryStandard = mod.standards[0];
            const isActive = mod.status === "active";
            const phaseStatusLabel = isActive
              ? t(dict.dashboard.phaseBadgeActive)
              : mod.status === "ready"
                ? t(dict.dashboard.phaseBadgeReady)
                : isRtl
                  ? `${t(dict.dashboard.phaseBadgeScheduled)} · فاز ${toPersianDigits(String(mod.phase))}`
                  : `${t(dict.dashboard.phaseBadgeScheduled)} · P${mod.phase}`;

            return (
              <div key={mod.id} data-testid={`dash-module-card-${mod.id}`} className="h-full">
                <SurfaceCard className="h-full">
                  {/* Row 1: Locked code badge + icon */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-1.5 py-0.5 text-[11px] font-medium text-accent">
                      <TechValue>{mod.code}</TechValue>
                    </span>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed text-accent">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Row 2 & 3: Title & Subtitle */}
                  <h3 className="mt-2.5 text-sm font-semibold text-ink sm:text-base">
                    {renderBidiProse(t(mod.title), isRtl)}
                  </h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-ink-muted">
                    {renderBidiProse(t(mod.subtitle), isRtl)}
                  </p>

                  {/* Bottom pinned metadata & CTA */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <MicroLedStatus
                        status={isActive || mod.status === "ready" ? "nominal" : "idle"}
                        pulse={isActive}
                        label={phaseStatusLabel}
                      />
                      {primaryStandard ? <StandardBadge refData={primaryStandard} compact /> : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateToRoute(mod.route)}
                      className={`metra-transition metra-control-border inline-flex w-full items-center justify-between rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        isActive
                          ? "border-accent bg-accent-soft text-ink hover:bg-accent hover:text-accent-fg"
                          : "border-border bg-surface-recessed hover:border-accent text-ink"
                      }`.trim()}
                    >
                      <span>
                        {isActive
                          ? t(dict.dashboard.openActiveModule)
                          : t(dict.dashboard.openModule)}
                      </span>
                      <ForwardArrow
                        className={`h-3.5 w-3.5 ${isActive ? "" : "text-accent"}`.trim()}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </SurfaceCard>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Collapsible Lazy-Loaded Metrological Verification Panel */}
      <section className="flex flex-col gap-3">
        <button
          type="button"
          data-testid="dash-verification-toggle"
          aria-expanded={verificationOpen}
          onClick={() => setVerificationOpen((prev) => !prev)}
          className="metra-transition metra-surface metra-control-border border-border hover:border-accent flex w-full items-center justify-between gap-3 rounded-[var(--radius-card)] px-4 py-3 text-start cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <FlaskConical className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="text-xs font-semibold text-ink sm:text-sm">
              {renderBidiProse(
                isRtl
                  ? "تأییدیه مترولوژیک SI / CODATA و آزمایشگر دقت ۴۰ رقمی"
                  : "SI / CODATA Metrological Reference & 40-Digit Precision Lab",
                isRtl,
              )}
            </span>
          </span>
          {verificationOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
          )}
        </button>

        {verificationOpen ? (
          <AppErrorBoundary variant="inline" onReset={() => setVerificationOpen(false)}>
            <Suspense
              fallback={
                <div className="metra-surface metra-border border-border rounded-[var(--radius-card)] p-5 text-center text-xs text-ink-muted">
                  {isRtl
                    ? "در حال بارگذاری مرجع مترولوژیک..."
                    : "Loading metrological reference..."}
                </div>
              }
            >
              <LazyMetrologicalVerificationPanel />
            </Suspense>
          </AppErrorBoundary>
        ) : null}
      </section>
    </div>
  );
}
