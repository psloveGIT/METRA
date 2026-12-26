import { useI18n } from "@core/i18n/useI18n";
import { MODULE_REGISTRY } from "@core/registry/moduleRegistry";
import { navigateToRoute } from "@core/router/useHashRoute";
import { renderBidiProse, SurfaceCard, TechValue } from "@core/ui";
import { useWorkbench } from "@core/workbench";
import { ArrowUpRight, Bookmark, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { WORKBENCH_COPY } from "./copy";

export function BookmarksTab() {
  const { t, isRtl } = useI18n();
  const { bookmarks, updateBookmarkNote, deleteBookmark } = useWorkbench();
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");

  const modules = useMemo(() => {
    const set = new Set(bookmarks.map((b) => b.moduleId));
    return ["all", ...Array.from(set)];
  }, [bookmarks]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookmarks.filter((b) => {
      if (moduleFilter !== "all" && b.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return (
        b.title.en.toLowerCase().includes(q) ||
        b.title.fa.includes(q) ||
        b.route.toLowerCase().includes(q) ||
        (b.note ?? "").toLowerCase().includes(q)
      );
    });
  }, [bookmarks, moduleFilter, search]);

  return (
    <SurfaceCard
      code="BOOKMARKS"
      title={t(WORKBENCH_COPY.tabs.bookmarks)}
      subtitle={
        isRtl
          ? "دسترسی سریع آفلاین به ابزارها و تب‌های نشانک‌شده"
          : "Quick offline access to your bookmarked engineering tools and tabs"
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isRtl ? "جستجو در نشانک‌ها..." : "Search bookmarks..."}
          className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-3 py-1.5 text-xs text-ink outline-none focus:border-accent w-full sm:max-w-xs"
        />
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          aria-label={isRtl ? "فیلتر ماژول" : "Filter by module"}
          className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink"
        >
          {modules.map((m) => {
            const mod = m === "all" ? undefined : MODULE_REGISTRY.find((item) => item.id === m);
            return (
              <option key={m} value={m}>
                {m === "all" ? (isRtl ? "همه ماژول‌ها" : "All Modules") : mod ? t(mod.title) : m}
              </option>
            );
          })}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-control)] metra-border border-dashed border-border bg-surface-recessed p-8 text-center">
          <Bookmark className="h-7 w-7 text-ink-subtle" aria-hidden="true" />
          <p className="text-sm font-semibold text-ink">{t(WORKBENCH_COPY.bookmarks.emptyTitle)}</p>
          <p className="max-w-md text-xs text-ink-muted">{t(WORKBENCH_COPY.bookmarks.emptyHint)}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((b) => (
            <div
              key={b.id}
              data-testid="wb-bookmark-card"
              className="metra-border flex flex-col gap-2 rounded-[var(--radius-control)] border-border bg-surface-recessed p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <TechValue className="text-[10px] font-semibold text-accent">
                      {b.moduleId}
                    </TechValue>
                    {b.standardCode && (
                      <TechValue className="text-[10px] text-ink-subtle">
                        {`· ${b.standardCode}`}
                      </TechValue>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-ink">
                    {renderBidiProse(t(b.title), isRtl)}
                  </div>
                  <TechValue className="text-[10px] text-ink-subtle">{b.route}</TechValue>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => navigateToRoute(b.route)}
                    className="metra-control-border border-accent bg-surface hover:bg-accent hover:text-accent-fg text-accent inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer"
                  >
                    <span>{isRtl ? "باز کردن" : "Open"}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBookmark(b.id)}
                    aria-label={isRtl ? "حذف نشانک" : "Remove bookmark"}
                    className="metra-control-border border-border bg-surface p-1 text-status-danger rounded cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={b.note ?? ""}
                onChange={(e) => updateBookmarkNote(b.id, e.target.value)}
                placeholder={isRtl ? "یادداشت کوتاه..." : "Quick note..."}
                className="metra-control-border border-border bg-surface rounded px-2.5 py-1 text-[11px] text-ink outline-none focus:border-accent"
              />
            </div>
          ))}
        </div>
      )}
    </SurfaceCard>
  );
}
