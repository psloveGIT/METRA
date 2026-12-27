import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  renderBidiProse,
  renderScientificSymbol,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import type { AnyStandardReference } from "@metra/engineering-core";
import type { QuantityDefinition, UnitDefinition } from "@metra/engineering-core/converters";
import { Check, Copy, Pin } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CONVERTER_COPY, copyTextToClipboard } from "./copy";
import { makePinnedUnitKey } from "./storage";

export interface MatrixDisplayRow {
  readonly id: string;
  readonly unit: UnitDefinition;
  readonly formatted: string;
  readonly numericSortValue: string;
  readonly isSource: boolean;
  readonly isTarget: boolean;
  readonly isPinned: boolean;
  readonly pinnedAt: number;
}

export interface MultiUnitMatrixProps {
  readonly quantity: QuantityDefinition;
  readonly rows: readonly MatrixDisplayRow[];
  readonly pinnedUnitKeys: ReadonlyMap<string, number>;
  readonly onTogglePin: (quantityId: string, unitId: string) => void;
  readonly onSelectTargetUnit: (unitId: string) => void;
}

export function MultiUnitMatrix({
  quantity,
  rows,
  pinnedUnitKeys,
  onTogglePin,
  onSelectTargetUnit,
}: MultiUnitMatrixProps) {
  const { t, isRtl } = useI18n();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async (unitId: string, value: string, symbol: string) => {
    if (value === "—") return;
    const ok = await copyTextToClipboard(`${value} ${symbol}`);
    if (!ok) return;
    setCopiedId(unitId);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedId(null);
      timerRef.current = null;
    }, 1500);
  }, []);

  const uniqueStandardRefs = useMemo<readonly AnyStandardReference[]>(() => {
    const map = new Map<string, AnyStandardReference>();
    const addRef = (ref: AnyStandardReference) => {
      const key = `${ref.standard}-${ref.edition}`;
      if (!map.has(key)) {
        map.set(key, ref);
      }
    };
    addRef(quantity.standardRef);
    for (const unit of quantity.units) {
      if (unit.standardRef) {
        addRef(unit.standardRef);
      }
    }
    return [...map.values()];
  }, [quantity]);

  const orderedRows = useMemo(() => {
    const pinned: MatrixDisplayRow[] = [];
    const regular: MatrixDisplayRow[] = [];
    for (const row of rows) {
      const key = makePinnedUnitKey(quantity.id, row.unit.id);
      const pinnedAt = pinnedUnitKeys.get(key);
      if (pinnedAt !== undefined) {
        pinned.push({ ...row, isPinned: true, pinnedAt });
      } else {
        regular.push({ ...row, isPinned: false, pinnedAt: 0 });
      }
    }
    pinned.sort((a, b) => a.pinnedAt - b.pinnedAt);
    return [...pinned, ...regular];
  }, [rows, pinnedUnitKeys, quantity.id]);

  const columns: readonly EngineeringTableColumn<MatrixDisplayRow>[] = useMemo(
    () => [
      {
        id: "pin",
        header: t(CONVERTER_COPY.matrixColumns.pin),
        align: "center",
        nowrap: true,
        widthClass: "w-10 shrink-0",
        render: (row) => (
          <button
            type="button"
            data-testid={`pin-unit-${row.unit.id}`}
            aria-pressed={row.isPinned}
            aria-label={row.isPinned ? t(CONVERTER_COPY.unpinUnit) : t(CONVERTER_COPY.pinUnit)}
            onClick={() => onTogglePin(quantity.id, row.unit.id)}
            className={`metra-transition metra-control-border inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] cursor-pointer ${
              row.isPinned
                ? "border-accent bg-accent text-accent-fg"
                : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong hover:text-ink"
            }`.trim()}
          >
            <Pin className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ),
      },
      {
        id: "unit",
        header: t(CONVERTER_COPY.matrixColumns.unit),
        widthClass: "w-[10rem] sm:w-[11.5rem] lg:w-[9.5rem] xl:w-[11rem] 2xl:w-[13rem]",
        sortValue: (row) => t(row.unit.name),
        render: (row) => (
          <button
            type="button"
            onClick={() => onSelectTargetUnit(row.unit.id)}
            aria-label={`${t(row.unit.name)} — ${t(CONVERTER_COPY.setTargetUnit)}`}
            className="metra-transition group flex min-w-0 flex-col items-start text-start cursor-pointer"
          >
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium text-ink group-hover:text-accent">
                {renderBidiProse(t(row.unit.name), isRtl)}
              </span>
              {row.isSource ? (
                <span className="rounded-[var(--radius-control)] metra-border border-border-strong bg-surface-recessed px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                  {t(CONVERTER_COPY.sourceTag)}
                </span>
              ) : null}
              {row.isTarget ? (
                <span className="rounded-[var(--radius-control)] metra-border border-accent bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent">
                  {t(CONVERTER_COPY.targetTag)}
                </span>
              ) : null}
            </span>
            {row.unit.referenceCondition ? (
              <span className="mt-0.5 text-[11px] leading-snug text-ink-subtle">
                {renderBidiProse(t(row.unit.referenceCondition), isRtl)}
              </span>
            ) : null}
          </button>
        ),
      },
      {
        id: "symbol",
        header: t(CONVERTER_COPY.matrixColumns.symbol),
        nowrap: true,
        widthClass: "w-[5rem] shrink-0",
        sortValue: (row) => row.unit.symbol,
        render: (row) => (
          <TechValue className="whitespace-nowrap font-semibold text-accent">
            {renderScientificSymbol(row.unit.symbol)}
          </TechValue>
        ),
      },
      {
        id: "value",
        header: t(CONVERTER_COPY.matrixColumns.value),
        align: isRtl ? "end" : "start",
        nowrap: true,
        sortValue: (row) => row.numericSortValue,
        render: (row) => (
          <div
            dir="ltr"
            data-testid={`matrix-value-${row.unit.id}`}
            title={row.formatted}
            className={`max-w-[12.5rem] sm:max-w-[16rem] lg:max-w-[13.5rem] xl:max-w-[15rem] 2xl:max-w-[24rem] overflow-hidden text-ellipsis whitespace-nowrap py-0.5 ${
              isRtl ? "ms-auto text-right" : "text-left"
            }`.trim()}
          >
            <TechValue
              className={`whitespace-nowrap font-semibold text-ink ${row.formatted.length > 18 ? "text-xs" : ""}`.trim()}
            >
              {row.formatted}
            </TechValue>
          </div>
        ),
      },
      {
        id: "copy",
        header: t(CONVERTER_COPY.matrixColumns.copy),
        align: "center",
        nowrap: true,
        widthClass: "w-11 shrink-0",
        render: (row) => {
          const isCopied = copiedId === row.unit.id;
          return (
            <button
              type="button"
              data-testid={`copy-unit-${row.unit.id}`}
              disabled={row.formatted === "—"}
              aria-label={isCopied ? t(CONVERTER_COPY.copied) : t(CONVERTER_COPY.copyResult)}
              onClick={() => {
                void handleCopy(row.unit.id, row.formatted, row.unit.symbol);
              }}
              className={`metra-transition metra-control-border inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isCopied
                  ? "border-status-ok bg-accent-soft text-status-ok"
                  : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong hover:text-ink"
              }`.trim()}
            >
              {isCopied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          );
        },
      },
    ],
    [copiedId, handleCopy, isRtl, onSelectTargetUnit, onTogglePin, quantity.id, t],
  );

  return (
    <SurfaceCard
      title={t(CONVERTER_COPY.matrixTitle)}
      subtitle={t(CONVERTER_COPY.matrixSubtitle)}
      code="MATRIX"
    >
      <EngineeringTable
        key={quantity.id}
        rows={orderedRows}
        columns={columns}
        standardRefs={uniqueStandardRefs}
        searchTextForRow={(row) =>
          `${row.unit.symbol} ${row.unit.id} ${row.unit.name.fa} ${row.unit.name.en} ${row.unit.aliases.join(" ")}`
        }
      />
    </SurfaceCard>
  );
}
