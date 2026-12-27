import { useI18n } from "@core/i18n/useI18n";
import { useCommandPalette } from "@core/state/CommandPaletteProvider";
import {
  createSearchIndex,
  type Locale,
  type SearchEntry,
  type SearchEntryKind,
} from "@metra/engineering-core";
import { CornerDownLeft, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { renderBidiProse } from "./BidiText";
import { isTopOverlay, pushOverlay, removeOverlay } from "./overlayStack";
import { renderScientificSymbol } from "./symbolFormat";
import { TechValue } from "./TechValue";

export interface CommandPaletteProps {
  readonly entries: readonly SearchEntry[];
  readonly onExecuteEntry: (entry: SearchEntry) => void;
  readonly resolveCommands?: (query: string, locale: Locale) => Promise<readonly SearchEntry[]>;
}

interface PaletteDisplayRow {
  readonly entry: SearchEntry;
  readonly isLive: boolean;
}

export function CommandPalette({ entries, onExecuteEntry, resolveCommands }: CommandPaletteProps) {
  const { isOpen, close } = useCommandPalette();
  const { t, dict, locale, isRtl } = useI18n();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [liveEntries, setLiveEntries] = useState<readonly SearchEntry[]>([]);
  const reqIdRef = useRef(0);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 639px)").matches
      : false,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const listboxId = useId();
  const overlayId = useId();

  const index = useMemo(() => createSearchIndex(entries), [entries]);

  const staticResults = useMemo(
    () =>
      index.search(query, {
        limit: 16,
        preferredLocale: locale,
      }),
    [index, query, locale],
  );

  useEffect(() => {
    if (!isOpen || !resolveCommands) {
      reqIdRef.current += 1;
      setLiveEntries([]);
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      reqIdRef.current += 1;
      setLiveEntries([]);
      return;
    }
    const currentReq = reqIdRef.current + 1;
    reqIdRef.current = currentReq;
    void resolveCommands(trimmed, locale)
      .then((resolved) => {
        if (reqIdRef.current !== currentReq) return;
        setLiveEntries(resolved);
        if (resolved.length > 0) {
          setActiveIndex(0);
        }
      })
      .catch(() => {
        if (reqIdRef.current !== currentReq) return;
        setLiveEntries([]);
      });
  }, [isOpen, query, locale, resolveCommands]);

  const results = useMemo<readonly PaletteDisplayRow[]>(() => {
    if (liveEntries.length === 0) {
      return staticResults.map((r) => ({ entry: r.entry, isLive: false }));
    }
    const seen = new Set<string>();
    const merged: PaletteDisplayRow[] = [];
    for (const live of liveEntries) {
      if (seen.has(live.id)) continue;
      seen.add(live.id);
      merged.push({ entry: live, isLive: true });
    }
    for (const res of staticResults) {
      if (seen.has(res.entry.id)) continue;
      seen.add(res.entry.id);
      merged.push({ entry: res.entry, isLive: false });
    }
    return merged;
  }, [liveEntries, staticResults]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setActiveIndex(0);
    setLiveEntries([]);
    pushOverlay(overlayId);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isTopOverlay(overlayId)) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    };
    window.addEventListener("keydown", onWindowKeyDown, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onWindowKeyDown, true);
      removeOverlay(overlayId);
    };
  }, [isOpen, close, overlayId]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = (event: MediaQueryListEvent) => {
      setIsCompactViewport(event.matches);
    };
    setIsCompactViewport(mq.matches);
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    if (activeIndex >= results.length) {
      setActiveIndex(0);
    }
  }, [results.length, activeIndex]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  const placeholderText = t(
    isCompactViewport
      ? dict.commandPalette.inputPlaceholderShort
      : dict.commandPalette.inputPlaceholder,
  );

  const kindLabel = (kind: SearchEntryKind): string => {
    return t(dict.commandPalette.kinds[kind]);
  };

  const handleSelect = (entry: SearchEntry) => {
    onExecuteEntry(entry);
    close();
  };

  const hasResults = results.length > 0;
  const activeEntry = results[activeIndex]?.entry;
  const activeOptionId = activeEntry ? `${listboxId}-opt-${activeEntry.id}` : undefined;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }
    if (event.key === "Enter") {
      const selected = results[activeIndex];
      if (selected) {
        event.preventDefault();
        handleSelect(selected.entry);
      }
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-3"
      style={{
        paddingTop: "calc(var(--metra-safe-top) + 2.5rem)",
        paddingBottom: "max(1rem, var(--metra-safe-bottom))",
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        aria-hidden="true"
        onClick={close}
        className="fixed inset-0 bg-black/65 metra-transition"
      />
      <div className="metra-surface-elevated metra-overlay-panel relative z-10 w-full max-w-2xl lg:max-w-3xl overflow-hidden">
        <h2 id={titleId} className="sr-only">
          {t(dict.commandPalette.title)}
        </h2>
        <div className="flex items-center gap-2.5 metra-border-b border-border px-3.5 py-3">
          <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={hasResults}
            aria-haspopup="listbox"
            aria-controls={hasResults ? listboxId : undefined}
            aria-activedescendant={hasResults ? activeOptionId : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholderText}
            aria-label={placeholderText}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-subtle"
          />
          <button
            type="button"
            onClick={close}
            aria-label={t(dict.nav.closeMenu)}
            className="metra-transition metra-control-border border-border bg-surface-recessed text-ink-muted hover:text-ink inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto metra-scrollbar p-2">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink">{t(dict.commandPalette.noResults)}</p>
              <p className="mt-1 text-xs text-ink-muted">{t(dict.commandPalette.noResultsHint)}</p>
            </div>
          ) : (
            <div
              id={listboxId}
              className="flex flex-col gap-1"
              role="listbox"
              aria-label={t(dict.commandPalette.title)}
            >
              {results.map(({ entry, isLive }, idx) => {
                const active = idx === activeIndex;
                const optionId = `${listboxId}-opt-${entry.id}`;
                const subtitleText = entry.subtitle ? t(entry.subtitle) : "";
                const forceLtrSubtitle =
                  entry.subtitleIsLtr === true ||
                  entry.kind === "constant" ||
                  entry.kind === "dataset";

                return (
                  <button
                    key={entry.id}
                    id={optionId}
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-testid={isLive ? "command-palette-live-result" : undefined}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(entry)}
                    className={`metra-transition flex w-full items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-start cursor-pointer ${
                      active
                        ? "bg-accent-soft metra-border border-accent text-ink"
                        : isLive
                          ? "metra-border border-accent/60 bg-surface-recessed hover:bg-accent-soft text-ink"
                          : "metra-border border-transparent hover:bg-surface-recessed text-ink"
                    }`.trim()}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-[var(--radius-control)] metra-border px-1.5 py-0.5 text-[10px] font-medium ${
                            isLive
                              ? "border-accent bg-accent text-accent-fg"
                              : "border-border bg-surface-recessed text-ink-muted"
                          }`.trim()}
                        >
                          {kindLabel(entry.kind)}
                        </span>
                        {entry.code ? (
                          <TechValue className="shrink-0 whitespace-nowrap text-xs font-semibold text-accent">
                            {renderScientificSymbol(entry.code)}
                          </TechValue>
                        ) : null}
                        {entry.titleIsLtr ? (
                          <TechValue className="min-w-0 truncate text-sm font-semibold text-ink">
                            {t(entry.title)}
                          </TechValue>
                        ) : (
                          <span className="min-w-0 truncate text-sm font-medium text-ink">
                            {renderBidiProse(t(entry.title), isRtl)}
                          </span>
                        )}
                      </div>
                      {subtitleText ? (
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {forceLtrSubtitle ? (
                            <bdi dir="ltr" className="tabular-nums">
                              {subtitleText}
                            </bdi>
                          ) : (
                            renderBidiProse(subtitleText, isRtl)
                          )}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {entry.standardRef ? (
                        <span className="hidden max-w-[175px] shrink-0 sm:inline-flex">
                          <TechValue className="block max-w-full truncate whitespace-nowrap text-[10px] text-ink-subtle">
                            {entry.standardRef.standard}
                          </TechValue>
                        </span>
                      ) : null}
                      <CornerDownLeft
                        className={`h-3.5 w-3.5 shrink-0 ${active ? "text-accent" : "text-ink-subtle"}`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <footer className="hidden sm:flex items-center metra-border-t border-border bg-surface-recessed px-3.5 py-2 text-[11px] text-ink-muted">
          {renderBidiProse(t(dict.commandPalette.hints), isRtl)}
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export default CommandPalette;
