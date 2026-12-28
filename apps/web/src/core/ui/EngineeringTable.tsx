import { useI18n } from "@core/i18n/useI18n";
import { type ComparisonCandidate, useComparison } from "@core/state/ComparisonProvider";
import {
  type AnyStandardReference,
  compare,
  normalizeForSearch,
  toPersianDigits,
  tryDec,
} from "@metra/engineering-core";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Plus, Search } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { renderBidiProse } from "./BidiText";
import { StandardBadge } from "./StandardBadge";
import { TechValue } from "./TechValue";

export interface EngineeringTableColumn<T> {
  readonly id: string;
  readonly header: string;
  readonly align?: "start" | "end" | "center";
  readonly nowrap?: boolean;
  readonly sortValue?: (row: T) => string | number;
  readonly render: (row: T) => ReactNode;
  readonly widthClass?: string;
}

export interface EngineeringTableProps<T extends { readonly id: string }> {
  readonly rows: readonly T[];
  readonly columns: readonly EngineeringTableColumn<T>[];
  readonly searchTextForRow?: (row: T) => string;
  readonly searchPlaceholder?: string;
  readonly initialQuery?: string;
  readonly standardRef?: AnyStandardReference;
  readonly standardRefs?: readonly AnyStandardReference[];
  readonly toolbarExtra?: ReactNode;
  readonly enableCompare?: boolean;
  readonly getCompareItem?: (row: T) => ComparisonCandidate;
  readonly initialSortColumnId?: string;
  readonly maxHeightClass?: string;
  readonly className?: string;
}

export function EngineeringTable<T extends { readonly id: string }>({
  rows,
  columns,
  searchTextForRow,
  searchPlaceholder,
  initialQuery,
  standardRef,
  standardRefs,
  toolbarExtra,
  enableCompare = false,
  getCompareItem,
  initialSortColumnId,
  maxHeightClass,
  className = "",
}: EngineeringTableProps<T>) {
  const { t, dict, locale, isRtl } = useI18n();
  const { hasItem, toggleItem, isFull } = useComparison();
  const [query, setQuery] = useState(initialQuery ?? "");

  useEffect(() => {
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);
  const [sortColId, setSortColId] = useState<string | null>(initialSortColumnId ?? null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    canScrollStart: false,
    canScrollEnd: false,
  });

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const hasOverflow = maxScroll > 2;
    const absScroll = Math.abs(el.scrollLeft);
    const canScrollStart = hasOverflow && absScroll > 2;
    const canScrollEnd = hasOverflow && absScroll < maxScroll - 2;
    setScrollState((prev) => {
      if (
        prev.hasOverflow === hasOverflow &&
        prev.canScrollStart === canScrollStart &&
        prev.canScrollEnd === canScrollEnd
      ) {
        return prev;
      }
      return { hasOverflow, canScrollStart, canScrollEnd };
    });
  }, []);

  useEffect(() => {
    let active = true;
    const sync = () => {
      if (active) updateScrollState();
    };
    sync();
    const frame = window.requestAnimationFrame(sync);
    const el = scrollRef.current;
    const table = tableRef.current;
    el?.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => sync()) : null;
    if (el) observer?.observe(el);
    if (table) observer?.observe(table);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(sync);
    }
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      el?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      observer?.disconnect();
    };
  }, [updateScrollState]);

  const resolvedRefs = useMemo(() => {
    if (standardRefs && standardRefs.length > 0) return standardRefs;
    return standardRef ? [standardRef] : [];
  }, [standardRef, standardRefs]);

  const filteredAndSortedRows = useMemo(() => {
    const normQ = normalizeForSearch(query);
    const filtered = !normQ
      ? [...rows]
      : rows.filter((row) => {
          const text = searchTextForRow
            ? searchTextForRow(row)
            : columns.map((col) => (col.sortValue ? String(col.sortValue(row)) : "")).join(" ");
          return normalizeForSearch(text).includes(normQ);
        });

    if (!sortColId) {
      return filtered;
    }

    const activeCol = columns.find((col) => col.id === sortColId);
    if (!activeCol?.sortValue) {
      return filtered;
    }

    const getter = activeCol.sortValue;
    filtered.sort((a, b) => {
      const va = getter(a);
      const vb = getter(b);
      let cmp = 0;

      const da = tryDec(va);
      const db = tryDec(vb);
      if (da && db) {
        cmp = compare(da, db);
      } else {
        cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return filtered;
  }, [rows, columns, query, searchTextForRow, sortColId, sortDir]);

  const handleSort = (columnId: string) => {
    if (sortColId === columnId) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColId(columnId);
      setSortDir("asc");
    }
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`.trim()}>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder ?? t(dict.table.searchPlaceholder)}
              className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed w-full rounded-[var(--radius-control)] py-1.5 ps-8 pe-3 text-xs text-ink outline-none placeholder:text-ink-subtle"
            />
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="tabular-nums text-xs text-ink-muted whitespace-nowrap">
              {locale === "fa" ? (
                toPersianDigits(String(filteredAndSortedRows.length))
              ) : (
                <TechValue>{filteredAndSortedRows.length}</TechValue>
              )}{" "}
              {t(dict.table.recordsCount)}
            </span>
            {scrollState.hasOverflow ? (
              <span
                data-testid="table-scroll-hint"
                className="inline-flex items-center whitespace-nowrap rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2 py-0.5 text-[11px] font-medium text-accent"
              >
                {t(dict.table.swipeHint)}
              </span>
            ) : null}
          </div>
        </div>
        {resolvedRefs.length > 0 || toolbarExtra ? (
          <div className="flex flex-wrap items-center gap-2">
            {resolvedRefs.map((refItem) => (
              <StandardBadge key={`${refItem.standard}-${refItem.edition}`} refData={refItem} />
            ))}
            {toolbarExtra}
          </div>
        ) : null}
      </div>

      <div className="relative metra-control-border border-border bg-surface overflow-hidden rounded-[var(--radius-control)]">
        <div
          aria-hidden="true"
          className={`metra-scroll-fade metra-transition pointer-events-none absolute inset-y-0 start-0 z-20 w-7 ${
            isRtl
              ? "bg-linear-to-l from-surface via-surface/75 to-transparent"
              : "bg-linear-to-r from-surface via-surface/75 to-transparent"
          } ${scrollState.canScrollStart ? "opacity-100" : "opacity-0"}`.trim()}
        />
        <div
          aria-hidden="true"
          className={`metra-scroll-fade metra-transition pointer-events-none absolute inset-y-0 end-0 z-20 w-7 ${
            isRtl
              ? "bg-linear-to-r from-surface via-surface/75 to-transparent"
              : "bg-linear-to-l from-surface via-surface/75 to-transparent"
          } ${scrollState.canScrollEnd ? "opacity-100" : "opacity-0"}`.trim()}
        />
        <div
          ref={scrollRef}
          className={`overflow-x-auto metra-scrollbar ${
            maxHeightClass ??
            (filteredAndSortedRows.length > 10 ? "max-h-[65vh] overflow-y-auto" : "")
          }`.trim()}
        >
          <table ref={tableRef} className="w-full border-collapse text-start text-xs sm:text-sm">
            <thead className="sticky top-0 z-10 bg-[var(--metra-table-head-bg)] shadow-[0_1px_0_var(--metra-border)] text-xs text-ink-muted">
              <tr>
                {enableCompare && getCompareItem ? (
                  <th
                    scope="col"
                    className="sticky top-0 z-10 bg-[var(--metra-table-head-bg)] shadow-[inset_0_-1px_0_var(--metra-border)] w-14 sm:w-16 px-2 py-2 sm:px-3 sm:py-2.5 text-center font-medium whitespace-nowrap"
                  >
                    {t(dict.table.compareColumn)}
                  </th>
                ) : null}
                {columns.map((col) => {
                  const sortable = Boolean(col.sortValue);
                  const isSorted = sortColId === col.id;
                  const alignClass =
                    col.align === "end"
                      ? "text-end"
                      : col.align === "center"
                        ? "text-center"
                        : "text-start";
                  const sortJustifyClass =
                    col.align === "end"
                      ? "justify-end"
                      : col.align === "center"
                        ? "justify-center"
                        : "justify-start";
                  const sortIcon = isSorted ? (
                    sortDir === "asc" ? (
                      <ArrowUp className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
                    ) : (
                      <ArrowDown className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 shrink-0 opacity-45" aria-hidden="true" />
                  );

                  return (
                    <th
                      key={col.id}
                      scope="col"
                      aria-sort={
                        !sortable
                          ? undefined
                          : isSorted
                            ? sortDir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                      }
                      className={`sticky top-0 z-10 bg-[var(--metra-table-head-bg)] shadow-[inset_0_-1px_0_var(--metra-border)] px-3 py-2 sm:px-3.5 sm:py-2.5 font-medium whitespace-nowrap ${alignClass} ${col.widthClass ?? ""}`.trim()}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col.id)}
                          className={`metra-transition flex w-full items-center gap-1 hover:text-ink cursor-pointer ${sortJustifyClass}`.trim()}
                        >
                          {col.align === "end" ? (
                            <>
                              {sortIcon}
                              <span>{renderBidiProse(col.header, isRtl)}</span>
                            </>
                          ) : (
                            <>
                              <span>{renderBidiProse(col.header, isRtl)}</span>
                              {sortIcon}
                            </>
                          )}
                        </button>
                      ) : (
                        renderBidiProse(col.header, isRtl)
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAndSortedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (enableCompare && getCompareItem ? 1 : 0)}
                    className="px-4 py-8 text-center"
                  >
                    <p className="text-sm font-medium text-ink">{t(dict.table.emptyTitle)}</p>
                    <p className="mt-1 text-xs text-ink-muted">{t(dict.table.emptySubtitle)}</p>
                  </td>
                </tr>
              ) : (
                filteredAndSortedRows.map((row) => {
                  const compareCandidate =
                    enableCompare && getCompareItem ? getCompareItem(row) : null;
                  const isSelected = compareCandidate ? hasItem(compareCandidate.id) : false;

                  return (
                    <tr
                      key={row.id}
                      className={`metra-transition hover:bg-surface-elevated ${
                        isSelected ? "bg-accent-soft" : ""
                      }`.trim()}
                    >
                      {compareCandidate ? (
                        <td className="px-2 py-2 sm:px-3 sm:py-2.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleItem(compareCandidate)}
                            disabled={!isSelected && isFull}
                            aria-label={
                              isSelected
                                ? t(dict.table.removeFromCompare)
                                : t(dict.table.selectForCompare)
                            }
                            title={
                              !isSelected && isFull
                                ? t(dict.table.maxCompareReached)
                                : isSelected
                                  ? t(dict.table.removeFromCompare)
                                  : t(dict.table.selectForCompare)
                            }
                            className={`metra-transition metra-control-border inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                              isSelected
                                ? "border-accent bg-accent text-accent-fg"
                                : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong hover:text-ink"
                            }`.trim()}
                          >
                            {isSelected ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </td>
                      ) : null}
                      {columns.map((col) => {
                        const alignClass =
                          col.align === "end"
                            ? "text-end"
                            : col.align === "center"
                              ? "text-center"
                              : "text-start";
                        return (
                          <td
                            key={col.id}
                            className={`px-3 py-2 sm:px-3.5 sm:py-2.5 align-middle text-ink ${alignClass} ${col.nowrap ? "whitespace-nowrap" : ""} ${col.widthClass ?? ""}`.trim()}
                          >
                            {col.render(row)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
