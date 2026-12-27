import type { ComparisonProperty } from "@core/db/metraDb";
import { useI18n } from "@core/i18n/useI18n";
import { useComparison } from "@core/state/ComparisonProvider";
import { buildComparisonSnapshotDraft, SaveToProjectButton } from "@core/workbench";
import { type BilingualText, toPersianDigits } from "@metra/engineering-core";
import { GitCompareArrows, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { renderBidiProse } from "./BidiText";
import { SlideDrawer } from "./SlideDrawer";
import { StandardBadge } from "./StandardBadge";
import { renderScientificSymbol } from "./symbolFormat";
import { TechValue } from "./TechValue";

function PropertyCell({
  prop,
  text,
  className,
  isRtl,
}: {
  readonly prop: ComparisonProperty;
  readonly text: string;
  readonly className: string;
  readonly isRtl: boolean;
}) {
  if (!text) {
    return <span className="text-ink-subtle">—</span>;
  }
  const formatted =
    prop.key === "symbol" || prop.key === "definingConstant" ? renderScientificSymbol(text) : text;

  if (prop.isCode) {
    return (
      <TechValue
        className={`text-xs ${text.length <= 24 ? "whitespace-nowrap" : ""} ${className}`.trim()}
      >
        {formatted}
      </TechValue>
    );
  }
  return (
    <span className={`tabular-nums text-xs ${className}`}>
      {typeof formatted === "string" ? renderBidiProse(formatted, isRtl) : formatted}
    </span>
  );
}

export function ComparisonDrawer() {
  const { items, isOpen, setOpen, removeItem, clearAll } = useComparison();
  const { t, dict, isRtl } = useI18n();
  const [diffOnly, setDiffOnly] = useState(false);

  const propertyDefs = useMemo(() => {
    const ordered: { readonly key: string; readonly label: BilingualText }[] = [];
    const seen = new Set<string>();
    for (const item of items) {
      for (const prop of item.properties) {
        if (!seen.has(prop.key)) {
          seen.add(prop.key);
          ordered.push({ key: prop.key, label: prop.label });
        }
      }
    }
    return ordered;
  }, [items]);

  const rows = useMemo(() => {
    return propertyDefs
      .map((def) => {
        const entries = items.map((item) => {
          const prop = item.properties.find((p) => p.key === def.key);
          if (!prop) return { prop: null, text: "" };
          const text = typeof prop.value === "string" ? prop.value : t(prop.value);
          return { prop, text };
        });
        const unique = new Set(entries.map((e) => e.text));
        const differs = items.length > 1 && unique.size > 1;
        return { key: def.key, label: def.label, entries, differs };
      })
      .filter((row) => (!diffOnly ? true : row.differs));
  }, [propertyDefs, items, diffOnly, t]);

  return (
    <SlideDrawer
      open={isOpen}
      onClose={() => setOpen(false)}
      title={t(dict.comparison.title)}
      subtitle={t(dict.comparison.subtitle)}
      side="end"
      widthClass="w-full md:max-w-2xl lg:max-w-3xl"
      footer={
        items.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-ink-muted">
              {isRtl ? (
                <bdi dir="ltr" className="tabular-nums">
                  {`${toPersianDigits(String(items.length))} / ${toPersianDigits("3")}`}
                </bdi>
              ) : (
                <TechValue>{`${items.length} / 3`}</TechValue>
              )}{" "}
              {t(dict.comparison.itemsSelected)}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <SaveToProjectButton
                dataTestId="compare-save-to-project"
                compact={false}
                buildPayload={() => buildComparisonSnapshotDraft(items)}
              />
              <button
                type="button"
                onClick={clearAll}
                className="metra-transition metra-control-border border-border bg-surface hover:border-status-danger text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5 text-status-danger" aria-hidden="true" />
                <span>{t(dict.comparison.clearAll)}</span>
              </button>
            </div>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[var(--radius-card)] metra-border border-dashed border-border bg-surface-recessed px-4 py-12 text-center">
          <GitCompareArrows className="h-8 w-8 text-ink-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-ink">{t(dict.comparison.emptyTitle)}</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
            {t(dict.comparison.emptyHint)}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={diffOnly}
                onChange={(e) => setDiffOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--metra-accent)] cursor-pointer"
              />
              <span>{t(dict.comparison.diffOnly)}</span>
            </label>
          </div>

          <div className="metra-control-border border-border bg-surface overflow-x-auto metra-scrollbar rounded-[var(--radius-control)]">
            <table className="w-full border-collapse text-start text-xs">
              <thead>
                <tr className="metra-border-b border-border bg-surface-recessed">
                  <th scope="col" className="px-3 py-2.5 text-start font-medium text-ink-muted">
                    {t(dict.comparison.propertyColumn)}
                  </th>
                  {items.map((item) => (
                    <th
                      key={item.id}
                      scope="col"
                      className="min-w-[165px] px-3.5 py-2.5 text-start align-top"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {item.code ? (
                            <TechValue className="whitespace-nowrap text-xs font-semibold text-accent">
                              {renderScientificSymbol(item.code)}
                            </TechValue>
                          ) : null}
                          <div className="mt-0.5 text-xs font-semibold text-ink">
                            {renderBidiProse(t(item.title), isRtl)}
                          </div>
                          {item.standardRef ? (
                            <div className="mt-1.5">
                              <StandardBadge refData={item.standardRef} compact />
                            </div>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={t(dict.comparison.removeItem)}
                          className="metra-transition text-ink-subtle hover:text-status-danger p-0.5 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.key} className={row.differs ? "bg-accent-soft" : ""}>
                    <th
                      scope="row"
                      className={`px-3 py-2 text-start font-medium whitespace-nowrap ${
                        row.differs ? "text-accent" : "text-ink-muted"
                      }`.trim()}
                    >
                      {renderBidiProse(t(row.label), isRtl)}
                    </th>
                    {items.map((item, idx) => {
                      const cell = row.entries[idx];
                      if (!cell?.prop) {
                        return (
                          <td key={`${row.key}-${item.id}`} className="px-3.5 py-2 align-middle">
                            <span className="text-ink-subtle">—</span>
                          </td>
                        );
                      }
                      return (
                        <td key={`${row.key}-${item.id}`} className="px-3.5 py-2 align-middle">
                          <PropertyCell
                            prop={cell.prop}
                            text={cell.text}
                            className={row.differs ? "font-medium text-accent" : "text-ink"}
                            isRtl={isRtl}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </SlideDrawer>
  );
}

export default ComparisonDrawer;
