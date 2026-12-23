import type { ConversionHistoryRecord } from "@core/db/metraDb";
import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, renderScientificSymbol, SurfaceCard } from "@core/ui";
import { hasPersianOrArabic } from "@metra/engineering-core";
import { getQuantityById } from "@metra/standards-data/unit-converter";
import { ArrowRight, History, Trash2 } from "lucide-react";
import { CONVERTER_COPY } from "./copy";

export interface HistoryPanelProps {
  readonly items: readonly ConversionHistoryRecord[];
  readonly onRestore: (record: ConversionHistoryRecord) => void;
  readonly onDelete: (id: number) => void;
  readonly onClearAll: () => void;
}

export function HistoryPanel({ items, onRestore, onDelete, onClearAll }: HistoryPanelProps) {
  const { t, isRtl } = useI18n();

  return (
    <SurfaceCard
      title={t(CONVERTER_COPY.historyTitle)}
      subtitle={t(CONVERTER_COPY.historySubtitle)}
      code="DEXIE"
      headerAction={
        items.length > 0 ? (
          <button
            type="button"
            data-testid="clear-history-button"
            onClick={onClearAll}
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-status-danger hover:text-status-danger text-ink-muted inline-flex w-full md:w-auto items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-medium cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(CONVERTER_COPY.clearHistory)}</span>
          </button>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-4 py-6 text-center">
          <History className="h-5 w-5 text-ink-subtle" aria-hidden="true" />
          <p className="mt-2 text-xs font-medium text-ink">{t(CONVERTER_COPY.historyEmptyTitle)}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
            {t(CONVERTER_COPY.historyEmptyHint)}
          </p>
        </div>
      ) : (
        <ul
          data-testid="converter-history-list"
          className="flex max-h-[320px] flex-col gap-1.5 overflow-y-auto metra-scrollbar pe-0.5"
        >
          {items.map((item, idx) => {
            const qty = getQuantityById(item.quantityId);
            const fromUnit = qty?.units.find((u) => u.id === item.fromUnitId);
            const toUnit = qty?.units.find((u) => u.id === item.toUnitId);
            const deltaPrefix = item.mode === "delta" ? "Δ" : "";
            const fromLabel = fromUnit?.symbol ?? item.fromUnitId;
            const toLabel = toUnit?.symbol ?? item.toUnitId;
            const expr = `${deltaPrefix}${item.inputValue} ${fromLabel} → ${deltaPrefix}${item.outputValue} ${toLabel}`;
            const key = item.id !== undefined ? String(item.id) : `${item.createdAt}-${idx}`;

            return (
              <li
                key={key}
                className="flex items-center gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-1.5"
              >
                <button
                  type="button"
                  onClick={() => onRestore(item)}
                  aria-label={`${t(CONVERTER_COPY.restoreHistoryItem)}: ${expr}`}
                  className="metra-transition min-w-0 flex-1 rounded-[var(--radius-control)] px-2 py-1 text-start hover:bg-surface cursor-pointer"
                >
                  <bdi
                    dir="ltr"
                    className={`inline-flex max-w-full items-center gap-1.5 overflow-x-auto overflow-y-hidden whitespace-nowrap tabular-nums text-xs font-semibold text-ink metra-scrollbar py-0.5 ${
                      hasPersianOrArabic(item.inputValue) ? "" : "font-mono"
                    }`.trim()}
                  >
                    <span>
                      {deltaPrefix}
                      {item.inputValue} {renderScientificSymbol(fromLabel)}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      {deltaPrefix}
                      {item.outputValue} {renderScientificSymbol(toLabel)}
                    </span>
                  </bdi>
                  {qty ? (
                    <span className="mt-0.5 block truncate text-[11px] text-ink-muted">
                      {renderBidiProse(t(qty.name), isRtl)}
                    </span>
                  ) : null}
                </button>
                {item.id !== undefined ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (item.id !== undefined) {
                        onDelete(item.id);
                      }
                    }}
                    aria-label={t(CONVERTER_COPY.deleteHistoryItem)}
                    className="metra-transition metra-control-border border-transparent hover:border-status-danger hover:text-status-danger text-ink-subtle inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </SurfaceCard>
  );
}
