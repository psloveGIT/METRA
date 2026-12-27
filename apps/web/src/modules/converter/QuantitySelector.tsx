import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, renderScientificSymbol, SurfaceCard, TechValue } from "@core/ui";
import { normalizeForSearch, toPersianDigits } from "@metra/engineering-core";
import type { QuantityDefinition } from "@metra/engineering-core/converters";
import { QUANTITY_GROUP_ORDER } from "@metra/standards-data/unit-converter";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CONVERTER_COPY, type QuantityGroupFilter } from "./copy";

export interface QuantitySelectorProps {
  readonly quantities: readonly QuantityDefinition[];
  readonly selectedQuantityId: string;
  readonly onSelectQuantity: (quantityId: string) => void;
}

export function QuantitySelector({
  quantities,
  selectedQuantityId,
  onSelectQuantity,
}: QuantitySelectorProps) {
  const { t, isRtl, locale } = useI18n();
  const [groupFilter, setGroupFilter] = useState<QuantityGroupFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const groupOptions = useMemo(
    () => [
      { value: "all" as const, label: t(CONVERTER_COPY.groups.all) },
      ...QUANTITY_GROUP_ORDER.map((group) => ({
        value: group,
        label: t(CONVERTER_COPY.groups[group]),
      })),
    ],
    [t],
  );

  const filteredQuantities = useMemo(() => {
    const norm = normalizeForSearch(searchQuery);
    return quantities.filter((qty) => {
      if (groupFilter !== "all" && qty.group !== groupFilter) {
        return false;
      }
      if (!norm) {
        return true;
      }
      const haystack = [
        qty.id,
        qty.name.fa,
        qty.name.en,
        ...qty.units.flatMap((u) => [u.id, u.symbol, u.name.fa, u.name.en, ...u.aliases]),
      ].join(" ");
      return normalizeForSearch(haystack).includes(norm);
    });
  }, [quantities, groupFilter, searchQuery]);

  return (
    <SurfaceCard
      title={t(CONVERTER_COPY.quantitySelectorTitle)}
      subtitle={t(CONVERTER_COPY.quantitySelectorSubtitle)}
      code={locale === "fa" ? `${toPersianDigits("21")}×` : "21×"}
    >
      <div className="flex flex-col gap-2.5">
        <fieldset
          aria-label={t(CONVERTER_COPY.quantitySelectorTitle)}
          className="flex flex-wrap gap-1.5 border-0 p-0 m-0"
        >
          {groupOptions.map((opt) => {
            const selected = opt.value === groupFilter;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setGroupFilter(opt.value)}
                className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  selected
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong hover:text-ink"
                }`.trim()}
              >
                {renderBidiProse(opt.label, isRtl)}
              </button>
            );
          })}
        </fieldset>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(CONVERTER_COPY.quantityFilterPlaceholder)}
            aria-label={t(CONVERTER_COPY.quantityFilterPlaceholder)}
            className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed w-full rounded-[var(--radius-control)] py-1.5 ps-8 pe-3 text-xs text-ink outline-none placeholder:text-ink-subtle"
          />
        </div>

        <div className="flex max-h-[380px] flex-col gap-1 overflow-y-auto metra-scrollbar pe-0.5 lg:max-h-[520px]">
          {filteredQuantities.length === 0 ? (
            <p className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-6 text-center text-xs text-ink-muted">
              {t(CONVERTER_COPY.noQuantitiesFound)}
            </p>
          ) : (
            filteredQuantities.map((qty) => {
              const selected = qty.id === selectedQuantityId;
              const baseUnit = qty.units.find((u) => u.id === qty.baseUnitId);
              const unitCountText =
                locale === "fa"
                  ? `${toPersianDigits(String(qty.units.length))} ${t(CONVERTER_COPY.unitsCountSuffix)}`
                  : `${qty.units.length} ${t(CONVERTER_COPY.unitsCountSuffix)}`;

              return (
                <button
                  key={qty.id}
                  type="button"
                  data-testid={`quantity-option-${qty.id}`}
                  aria-pressed={selected}
                  onClick={() => onSelectQuantity(qty.id)}
                  className={`metra-transition flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] metra-control-border px-2.5 py-1.5 text-start cursor-pointer ${
                    selected
                      ? "border-accent bg-accent-soft text-ink"
                      : "border-transparent hover:border-border hover:bg-surface-recessed text-ink-muted hover:text-ink"
                  }`.trim()}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium text-ink">
                      {renderBidiProse(t(qty.name), isRtl)}
                    </div>
                    <div className="mt-0.5 text-[11px] tabular-nums text-ink-subtle">
                      {unitCountText}
                    </div>
                  </div>
                  {baseUnit ? (
                    <TechValue className="shrink-0 whitespace-nowrap rounded-[var(--radius-control)] metra-border border-border bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-accent">
                      {renderScientificSymbol(baseUnit.symbol)}
                    </TechValue>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>
    </SurfaceCard>
  );
}
