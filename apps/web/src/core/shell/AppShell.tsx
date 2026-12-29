import { useI18n } from "@core/i18n/useI18n";
import { usePwaInstall } from "@core/pwa/usePwaInstall";
import {
  areAllModuleSearchEntriesCached,
  getModuleByRoute,
  loadAllModuleSearchEntries,
  MODULE_REGISTRY,
  resolveModuleCommands,
} from "@core/registry/moduleRegistry";
import { useHashRoute } from "@core/router/useHashRoute";
import { useCommandPalette } from "@core/state/CommandPaletteProvider";
import { useComparison } from "@core/state/ComparisonProvider";
import { useTheme } from "@core/theme/ThemeProvider";
import { STYLE_META, VALID_STYLES } from "@core/theme/types";
import {
  AppErrorBoundary,
  DynamicFavicon,
  MetraLogo,
  MicroLedStatus,
  renderBidiProse,
  SlideDrawer,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { type SearchEntry, toPersianDigits, type WorkbenchModuleId } from "@metra/engineering-core";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ClipboardList,
  Download,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DashboardView } from "./DashboardView";

const LazyCommandPalette = lazy(() => import("@core/ui/CommandPalette"));
const LazyComparisonDrawer = lazy(() => import("@core/ui/ComparisonDrawer"));
const LazyDisplayControlsDrawer = lazy(() => import("./DisplayControlsDrawer"));
const LazyAiCopilotDrawer = lazy(() => import("@core/ai/AiCopilotDrawer"));
const LazyPwaInstallModal = lazy(() => import("@core/pwa/PwaInstallModal"));
const LazyPwaUpdateToast = lazy(() => import("./PwaUpdateToast"));

export function AppShell() {
  const {
    prefs,
    displayControlsOpen,
    toggleMode,
    toggleContrast,
    setStyle,
    setDisplayControlsOpen,
  } = useTheme();
  const { t, dict, toggleLocale, isRtl } = useI18n();
  const { route, search, navigate } = useHashRoute();
  const { projects, activeProjectId, isBookmarked, toggleBookmark } = useWorkbench();
  const {
    isOpen: paletteOpen,
    open: openCommandPalette,
    close: closeCommandPalette,
  } = useCommandPalette();
  const {
    items: comparisonItems,
    isOpen: comparisonOpen,
    setOpen: setComparisonOpen,
  } = useComparison();
  const { isStandalone, canNativePrompt, isIos, promptInstall } = usePwaInstall();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [paletteMounted, setPaletteMounted] = useState(false);
  const [comparisonMounted, setComparisonMounted] = useState(false);
  const [displayMounted, setDisplayMounted] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMounted, setAiMounted] = useState(false);
  const [aiInitialTab, setAiInitialTab] = useState<"chat" | "nameplate" | "settings">("chat");
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [installModalMounted, setInstallModalMounted] = useState(false);
  const [loadedModuleSearchEntries, setLoadedModuleSearchEntries] = useState<
    readonly SearchEntry[] | null
  >(null);
  const searchEntriesCompleteRef = useRef(false);
  const aiOpenRef = useRef(aiOpen);
  aiOpenRef.current = aiOpen;

  useEffect(() => {
    if (!paletteMounted || !paletteOpen || searchEntriesCompleteRef.current) {
      return;
    }
    let active = true;
    void loadAllModuleSearchEntries().then((entries) => {
      if (!active || entries.length === 0) {
        return;
      }
      setLoadedModuleSearchEntries(entries);
      searchEntriesCompleteRef.current = areAllModuleSearchEntriesCached();
    });
    return () => {
      active = false;
    };
  }, [paletteMounted, paletteOpen]);

  const handleInstallClick = useCallback(async () => {
    if (canNativePrompt) {
      const outcome = await promptInstall();
      if (outcome !== "unavailable") {
        return;
      }
    }
    setInstallModalMounted(true);
    setInstallModalOpen(true);
  }, [canNativePrompt, promptInstall]);

  useEffect(() => {
    if (paletteOpen) setPaletteMounted(true);
    if (comparisonOpen) setComparisonMounted(true);
    if (displayControlsOpen) setDisplayMounted(true);
    if (aiOpen) setAiMounted(true);
  }, [paletteOpen, comparisonOpen, displayControlsOpen, aiOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.altKey &&
        !event.shiftKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        (event.code === "KeyA" || event.key.toLowerCase() === "a")
      ) {
        const target = event.target;
        const isEditable =
          target instanceof HTMLElement &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable);
        if (isEditable && !aiOpenRef.current) {
          return;
        }
        event.preventDefault();
        setAiInitialTab("chat");
        setAiMounted(true);
        setAiOpen((prev) => !prev);
      }
    };
    const onOpenAi = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: "chat" | "nameplate" | "settings" }>).detail;
      if (detail?.tab === "chat" || detail?.tab === "nameplate" || detail?.tab === "settings") {
        setAiInitialTab(detail.tab);
      } else {
        setAiInitialTab("chat");
      }
      setAiMounted(true);
      setAiOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("metra:open-ai-copilot", onOpenAi);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("metra:open-ai-copilot", onOpenAi);
    };
  }, []);

  const activeModule = useMemo(() => getModuleByRoute(route), [route]);
  const isUnknownRoute = route !== "/" && !activeModule;
  const fullRoute = `${route}${search}`;
  const currentBookmarked = activeModule ? isBookmarked(fullRoute) : false;
  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null,
    [activeProjectId, projects],
  );

  const searchEntries = useMemo<readonly SearchEntry[]>(() => {
    if (!paletteMounted) {
      return [];
    }

    const moduleEntries: readonly SearchEntry[] =
      loadedModuleSearchEntries ??
      MODULE_REGISTRY.map((mod) => ({
        id: `mod-${mod.id}`,
        kind: "module" as const,
        moduleId: mod.id,
        route: mod.route,
        code: mod.code,
        order: mod.phase * 10,
        title: mod.title,
        subtitle: mod.subtitle,
        keywords: [mod.id, mod.code, mod.route],
        standardRef: mod.standards[0],
      }));

    const styleActions: SearchEntry[] = VALID_STYLES.map((styleId, idx) => ({
      id: `action-style-${styleId}`,
      kind: "action",
      code: STYLE_META[styleId].code,
      order: 100 + idx,
      title: STYLE_META[styleId].name,
      subtitle: STYLE_META[styleId].description,
      keywords: [styleId, "style", "theme", "سبک"],
      actionId: `style:${styleId}`,
    }));

    const utilityActions: SearchEntry[] = [
      {
        id: "action-toggle-mode",
        kind: "action",
        order: 110,
        title: { fa: "تغییر حالت تاریک / روشن", en: "Toggle Dark / Light Mode" },
        keywords: ["dark", "light", "theme", "تاریک", "روشن"],
        actionId: "toggle:mode",
      },
      {
        id: "action-toggle-outdoor",
        kind: "action",
        order: 111,
        title: {
          fa: "تغییر کنتراست بالای نور خورشید",
          en: "Toggle Outdoor Sunlight High-Contrast",
        },
        keywords: ["outdoor", "sunlight", "contrast", "aaa", "خورشید", "کنتراست"],
        actionId: "toggle:outdoor",
      },
      {
        id: "action-toggle-locale",
        kind: "action",
        order: 112,
        title: { fa: "تغییر زبان (فارسی / انگلیسی)", en: "Switch Language (FA / EN)" },
        keywords: ["language", "persian", "english", "rtl", "ltr", "زبان", "فارسی"],
        actionId: "toggle:locale",
      },
      {
        id: "action-open-ai-copilot",
        kind: "action",
        code: "Alt+A",
        order: 113,
        title: { fa: "باز کردن دستیار مهندسی AI", en: "Open Engineering AI Copilot" },
        keywords: ["ai", "copilot", "gapgpt", "nameplate", "دستیار", "هوش مصنوعی", "پلاک"],
        actionId: "open:ai",
      },
    ];

    return [
      {
        id: "nav-dashboard",
        kind: "module",
        route: "/",
        code: "HOME",
        order: 0,
        title: dict.nav.dashboard,
        subtitle: dict.appTagline,
        keywords: ["dashboard", "home", "داشبورد", "خانه"],
      },
      ...moduleEntries,
      ...styleActions,
      ...utilityActions,
    ];
  }, [paletteMounted, loadedModuleSearchEntries, dict]);

  const handleExecuteSearchEntry = useCallback(
    (entry: SearchEntry) => {
      if (entry.actionId?.startsWith("style:")) {
        const styleId = entry.actionId.slice("style:".length);
        if ((VALID_STYLES as readonly string[]).includes(styleId)) {
          setStyle(styleId as (typeof VALID_STYLES)[number]);
        }
        return;
      }
      if (entry.actionId === "toggle:mode") {
        toggleMode();
        return;
      }
      if (entry.actionId === "toggle:outdoor") {
        toggleContrast();
        return;
      }
      if (entry.actionId === "toggle:locale") {
        toggleLocale();
        return;
      }
      if (entry.actionId === "open:ai") {
        setAiInitialTab("chat");
        setAiMounted(true);
        setAiOpen(true);
        return;
      }
      if (entry.route) {
        navigate(entry.route);
      }
    },
    [navigate, setStyle, toggleContrast, toggleLocale, toggleMode],
  );

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const offlineStatusCard = (
    <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2.5">
      <MicroLedStatus status="nominal" label={t(dict.topbar.offlineReadyBadge)} />
      <p className="mt-1 text-[10px] leading-relaxed text-ink-subtle">
        {renderBidiProse(t(dict.footer.zeroWiki), isRtl)}
      </p>
    </div>
  );

  const compareBadgeClass = `${
    comparisonItems.length > 0 ? "inline-flex" : "hidden sm:inline-flex"
  } min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums metra-border ${
    comparisonItems.length > 0
      ? "border-accent bg-accent text-accent-fg"
      : "border-border-strong bg-surface text-ink"
  }`;

  const navItems = (
    <nav className="flex flex-col gap-1" aria-label={t(dict.nav.modules)}>
      <button
        type="button"
        onClick={() => {
          navigate("/");
          setMobileNavOpen(false);
        }}
        className={`metra-transition flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer ${
          route === "/"
            ? "bg-accent text-accent-fg"
            : "text-ink-muted hover:bg-surface-elevated hover:text-ink"
        }`.trim()}
      >
        <span className="inline-flex items-center gap-2">
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t(dict.nav.dashboard)}</span>
        </span>
      </button>

      <div className="mt-3 mb-1 px-2 text-[10px] font-semibold tracking-wider text-ink-subtle uppercase">
        {t(dict.nav.modules)}
      </div>

      {MODULE_REGISTRY.map((mod) => {
        const Icon = mod.icon;
        const active = route === mod.route;
        return (
          <button
            key={mod.id}
            type="button"
            onClick={() => {
              navigate(mod.route);
              setMobileNavOpen(false);
            }}
            className={`metra-transition flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer ${
              active
                ? "bg-accent text-accent-fg"
                : "text-ink-muted hover:bg-surface-elevated hover:text-ink"
            }`.trim()}
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(mod.title)}</span>
            </span>
            {mod.status === "active" ? (
              <span
                title={t(dict.dashboard.phaseBadgeActive)}
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  active ? "bg-accent-fg" : "bg-status-ok"
                }`.trim()}
              />
            ) : isRtl ? (
              <span className="tabular-nums shrink-0 text-[10px] opacity-80">
                {`فاز ${toPersianDigits(String(mod.phase))}`}
              </span>
            ) : (
              <TechValue className="shrink-0 text-[10px] opacity-80">{`P${mod.phase}`}</TechValue>
            )}
          </button>
        );
      })}
    </nav>
  );

  const iconBtnCls =
    "metra-transition metra-control-border border-border bg-surface-recessed text-ink inline-flex h-8 w-[30px] items-center justify-center rounded-[var(--radius-control)] cursor-pointer";

  return (
    <div className="min-h-dvh flex flex-col bg-transparent text-ink print:block print:h-auto print:min-h-0 print:overflow-visible">
      <DynamicFavicon />

      {/* Top Navigation Bar (fixed for iOS standalone safe-area reliability) */}
      <header
        className="print:hidden metra-no-print metra-header-glass fixed top-0 inset-x-0 z-30 h-[var(--metra-header-total-h)] metra-border-b border-border"
        style={{ paddingTop: "var(--metra-header-safe-top)" }}
      >
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-1 sm:gap-2 px-2 sm:px-5">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              data-testid="mobile-menu-button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t(dict.nav.openMenu)}
              className={`${iconBtnCls} sm:h-9 sm:w-9 shrink-0 lg:hidden`}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center cursor-pointer"
            >
              <MetraLogo size={28} compact />
            </button>
          </div>

          {/* Search Command Palette Trigger */}
          <button
            type="button"
            data-testid="command-palette-trigger"
            onClick={openCommandPalette}
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-border-strong text-ink-muted hidden sm:flex items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-1.5 text-xs sm:w-72 md:w-96 lg:w-[26rem] xl:w-[30rem] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span className="truncate">{t(dict.topbar.searchPlaceholder)}</span>
            </span>
            <kbd className="font-mono rounded metra-border border-border bg-surface px-1.5 py-0.5 text-[10px] text-ink-muted shrink-0">
              {dict.topbar.searchShortcut}
            </kbd>
          </button>

          {/* Topbar Action Cluster */}
          <div className="flex items-center gap-[3px] sm:gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="mobile-command-palette-trigger"
              onClick={openCommandPalette}
              aria-label={t(dict.commandPalette.title)}
              className={`${iconBtnCls} sm:hidden`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            {!isStandalone ? (
              <button
                type="button"
                data-testid="pwa-install-btn"
                onClick={() => void handleInstallClick()}
                aria-label={isRtl ? "نصب برنامه" : "Install App"}
                className={`${iconBtnCls} hover:border-accent sm:h-9 sm:w-auto gap-1.5 sm:px-2.5 text-xs font-medium`}
              >
                <Download className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="hidden xl:inline">{isRtl ? "نصب" : "Install"}</span>
              </button>
            ) : null}

            <button
              type="button"
              data-testid="ai-copilot-trigger"
              onClick={() => {
                setAiInitialTab("chat");
                setAiMounted(true);
                setAiOpen(true);
              }}
              aria-label={t(dict.topbar.aiCopilot)}
              className={`${iconBtnCls} hover:border-accent sm:h-9 sm:w-auto gap-1.5 sm:px-2.5 text-xs font-medium`}
            >
              <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span className="hidden md:inline">{t(dict.topbar.aiCopilot)}</span>
            </button>

            <button
              type="button"
              data-testid="comparison-drawer-trigger"
              onClick={() => setComparisonOpen(true)}
              aria-label={t(dict.topbar.comparisonTray)}
              className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-border-strong text-ink inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-[var(--radius-control)] px-1 sm:px-2.5 text-xs font-medium cursor-pointer"
            >
              <GitCompareArrows className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span className="hidden md:inline">{t(dict.topbar.comparisonTray)}</span>
              {isRtl ? (
                <span data-testid="comparison-count-badge" className={compareBadgeClass}>
                  {toPersianDigits(String(comparisonItems.length))}
                </span>
              ) : (
                <bdi
                  data-testid="comparison-count-badge"
                  dir="ltr"
                  className={`font-mono ${compareBadgeClass}`}
                >
                  {comparisonItems.length}
                </bdi>
              )}
            </button>

            <button
              type="button"
              data-testid="locale-toggle"
              onClick={toggleLocale}
              className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-border-strong text-ink inline-flex h-8 sm:h-9 items-center justify-center rounded-[var(--radius-control)] px-1.5 sm:px-2.5 text-xs font-semibold cursor-pointer"
            >
              <TechValue>
                {prefs.locale === "fa" ? dict.topbar.switchToEn : dict.topbar.switchToFa}
              </TechValue>
            </button>

            <button
              type="button"
              data-testid="mode-toggle"
              onClick={toggleMode}
              aria-label={t(dict.display.colorMode)}
              className={`${iconBtnCls} hover:border-border-strong sm:h-9 sm:w-9`}
            >
              {prefs.mode === "dark" ? (
                <Sun className="h-4 w-4 text-accent" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              data-testid="display-controls-trigger"
              onClick={() => setDisplayControlsOpen(true)}
              aria-label={t(dict.topbar.displayControls)}
              className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex h-8 w-[30px] sm:h-9 sm:w-auto items-center justify-center gap-1.5 rounded-[var(--radius-control)] sm:px-3 text-xs font-medium cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t(dict.topbar.displayControls)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Container */}
      <div className="metra-header-offset mx-auto flex w-full max-w-[1600px] flex-1 pt-[var(--metra-header-total-h)] print:block print:max-w-none print:h-auto print:overflow-visible print:pt-0">
        <aside className="print:hidden metra-no-print hidden lg:flex w-72 shrink-0 sticky top-[var(--metra-header-total-h)] h-[calc(100dvh-var(--metra-header-total-h))] overflow-y-auto metra-scrollbar flex-col justify-between metra-border-e border-border bg-surface p-3.5">
          {navItems}
          <div className="mt-6">{offlineStatusCard}</div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col print:block print:h-auto print:overflow-visible">
          <main className="min-w-0 flex-1 px-3 py-4 sm:px-6 sm:py-6 print:block print:h-auto print:overflow-visible print:p-0">
            {activeModule ? (
              <>
                <div className="print:hidden metra-no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-1.5 text-xs">
                  <div className="flex min-w-0 items-center gap-1.5 text-ink-muted">
                    <button
                      type="button"
                      onClick={() => navigate("/")}
                      className="hover:text-accent cursor-pointer whitespace-nowrap"
                    >
                      {t(dict.nav.dashboard)}
                    </button>
                    <span aria-hidden="true">/</span>
                    <span className="truncate font-medium text-ink">{t(activeModule.title)}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      data-testid="global-bookmark-toggle"
                      aria-pressed={currentBookmarked}
                      onClick={() =>
                        toggleBookmark({
                          route: fullRoute,
                          moduleId: activeModule.id as WorkbenchModuleId,
                          title: activeModule.title,
                          subtitle: activeModule.subtitle,
                          standardCode: activeModule.standards[0]?.standard,
                        })
                      }
                      className={`metra-transition metra-control-border inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium cursor-pointer ${
                        currentBookmarked
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-surface text-ink-muted hover:border-accent hover:text-ink"
                      }`.trim()}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={currentBookmarked ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                      <span>
                        {currentBookmarked
                          ? isRtl
                            ? "نشانک‌شده"
                            : "Bookmarked"
                          : isRtl
                            ? "نشانک"
                            : "Bookmark"}
                      </span>
                    </button>
                    {activeModule.id !== "workbench" && (
                      <button
                        type="button"
                        onClick={() => navigate("/workbench")}
                        className="metra-transition metra-control-border border-border bg-surface hover:border-accent text-ink-muted hover:text-ink inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium cursor-pointer"
                      >
                        <ClipboardList className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span className="hidden sm:inline">{isRtl ? "میزکار" : "Workbench"}</span>
                        {activeProject && (
                          <TechValue className="text-[10px] text-accent">
                            {activeProject.code}
                          </TechValue>
                        )}
                      </button>
                    )}
                  </div>
                </div>
                <AppErrorBoundary key={route} variant="inline">
                  <Suspense
                    fallback={
                      <div className="metra-surface p-6 text-xs text-ink-muted">
                        <TechValue>Loading...</TechValue>
                      </div>
                    }
                  >
                    <activeModule.component />
                  </Suspense>
                </AppErrorBoundary>
              </>
            ) : isUnknownRoute ? (
              <SurfaceCard
                code="404"
                title={t(dict.notFound.title)}
                subtitle={t(dict.notFound.description)}
                headerAction={
                  <AlertTriangle className="h-5 w-5 text-status-warn" aria-hidden="true" />
                }
              >
                <div>
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-medium cursor-pointer"
                  >
                    <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t(dict.notFound.back)}</span>
                  </button>
                </div>
              </SurfaceCard>
            ) : (
              <DashboardView />
            )}
          </main>

          {/* Footer */}
          <footer className="print:hidden metra-no-print metra-border-t border-border bg-surface px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-[11px] text-ink-muted sm:px-6 sm:pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <span className="leading-relaxed">
                {renderBidiProse(t(dict.footer.architecture), isRtl)}
              </span>
              <TechValue className="shrink-0 text-[11px] text-ink-subtle">METRA v2.0</TechValue>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <SlideDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title={dict.appName}
        subtitle={t(dict.appTagline)}
        side="start"
        widthClass="w-72 max-w-[85vw]"
      >
        <div className="flex min-h-full flex-col">
          {navItems}
          <div className="mt-auto flex flex-col gap-2.5 pt-6">
            {!isStandalone ? (
              <button
                type="button"
                data-testid="mobile-drawer-install-btn"
                onClick={() => {
                  setMobileNavOpen(false);
                  void handleInstallClick();
                }}
                className="metra-transition metra-control-border border-accent bg-accent-soft text-accent hover:bg-accent hover:text-accent-fg flex w-full items-center justify-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{isRtl ? "نصب برنامه (آفلاین)" : "Install App (Offline)"}</span>
              </button>
            ) : null}
            {offlineStatusCard}
          </div>
        </div>
      </SlideDrawer>

      {/* Lazy Root-Level Overlays (Deferred until first open) */}
      {paletteMounted ? (
        <AppErrorBoundary
          variant="overlay"
          onReset={() => {
            closeCommandPalette();
            setPaletteMounted(false);
          }}
        >
          <Suspense fallback={null}>
            <LazyCommandPalette
              entries={searchEntries}
              onExecuteEntry={handleExecuteSearchEntry}
              resolveCommands={resolveModuleCommands}
            />
          </Suspense>
        </AppErrorBoundary>
      ) : null}
      {comparisonMounted ? (
        <AppErrorBoundary
          variant="overlay"
          onReset={() => {
            setComparisonOpen(false);
            setComparisonMounted(false);
          }}
        >
          <Suspense fallback={null}>
            <LazyComparisonDrawer />
          </Suspense>
        </AppErrorBoundary>
      ) : null}
      {displayMounted ? (
        <AppErrorBoundary
          variant="overlay"
          onReset={() => {
            setDisplayControlsOpen(false);
            setDisplayMounted(false);
          }}
        >
          <Suspense fallback={null}>
            <LazyDisplayControlsDrawer />
          </Suspense>
        </AppErrorBoundary>
      ) : null}
      {aiMounted ? (
        <AppErrorBoundary
          variant="overlay"
          onReset={() => {
            setAiOpen(false);
            setAiMounted(false);
          }}
        >
          <Suspense fallback={null}>
            <LazyAiCopilotDrawer
              open={aiOpen}
              initialTab={aiInitialTab}
              onClose={() => setAiOpen(false)}
            />
          </Suspense>
        </AppErrorBoundary>
      ) : null}
      {installModalMounted ? (
        <AppErrorBoundary
          variant="overlay"
          onReset={() => {
            setInstallModalOpen(false);
            setInstallModalMounted(false);
          }}
        >
          <Suspense fallback={null}>
            <LazyPwaInstallModal
              open={installModalOpen}
              isIos={isIos}
              onClose={() => setInstallModalOpen(false)}
            />
          </Suspense>
        </AppErrorBoundary>
      ) : null}
      <Suspense fallback={null}>
        <LazyPwaUpdateToast />
      </Suspense>
      <div id="metra-eyecare-overlay" aria-hidden="true" />
    </div>
  );
}
