import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { toPersianDigits } from "@metra/engineering-core";
import type { RalColorEntry, RalSeries } from "@metra/engineering-core/coatings";
import { RAL_REF, VALIDATED_RAL_COLORS } from "@metra/standards-data/coatings";
import { Check, Copy } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { COATINGS_COPY } from "./copy";

const SERIES_OPTIONS: readonly ("all" | RalSeries)[] = [
  "all",
  "1xxx",
  "2xxx",
  "3xxx",
  "4xxx",
  "5xxx",
  "6xxx",
  "7xxx",
  "8xxx",
  "9xxx",
];

const RAL_COUNT = VALIDATED_RAL_COLORS.length;

const SERIES_COUNTS: Readonly<Record<RalSeries, number>> = VALIDATED_RAL_COLORS.reduce(
  (acc, item) => {
    acc[item.series] = (acc[item.series] ?? 0) + 1;
    return acc;
  },
  {
    "1xxx": 0,
    "2xxx": 0,
    "3xxx": 0,
    "4xxx": 0,
    "5xxx": 0,
    "6xxx": 0,
    "7xxx": 0,
    "8xxx": 0,
    "9xxx": 0,
  } as Record<RalSeries, number>,
);

const SERIES_NAMES: Readonly<Record<RalSeries, { fa: string; en: string }>> = {
  "1xxx": { fa: "زرد", en: "Yellow" },
  "2xxx": { fa: "نارنجی", en: "Orange" },
  "3xxx": { fa: "قرمز", en: "Red" },
  "4xxx": { fa: "بنفش", en: "Violet" },
  "5xxx": { fa: "آبی", en: "Blue" },
  "6xxx": { fa: "سبز", en: "Green" },
  "7xxx": { fa: "طوسی", en: "Grey" },
  "8xxx": { fa: "قهوه‌ای", en: "Brown" },
  "9xxx": { fa: "سفید/مشکی", en: "White/Black" },
};

function buildRalCompareItem(row: RalColorEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "coatings",
    code: row.code,
    title: {
      fa: `${row.name.fa} (${row.name.en})`,
      en: row.name.en,
    },
    standardRef: RAL_REF,
    properties: [
      {
        key: "series",
        label: { fa: "سری رنگ", en: "RAL Series" },
        value: row.series,
        isCode: true,
      },
      { key: "hex", label: { fa: "کد sRGB Hex", en: "sRGB Hex" }, value: row.hex, isCode: true },
      { key: "rgb", label: { fa: "مقدار RGB", en: "sRGB RGB" }, value: row.rgb, isCode: true },
      {
        key: "lrv",
        label: { fa: "بازتاب نور (LRV)", en: "Approx. LRV (%)" },
        value: `${row.lrvPct}%`,
        isCode: true,
      },
      {
        key: "usage",
        label: { fa: "کاربرد صنعتی", en: "Industrial Use" },
        value: row.usage,
      },
    ],
  };
}

export interface RalPaletteTabProps {
  readonly initialQuery?: string;
}

export function RalPaletteTab({ initialQuery }: RalPaletteTabProps) {
  const { t, isRtl } = useI18n();
  const [series, setSeries] = useState<"all" | RalSeries>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialQuery && initialQuery.trim() !== "") {
      setSeries("all");
    }
  }, [initialQuery]);

  const filtered = useMemo(
    () =>
      series === "all"
        ? VALIDATED_RAL_COLORS
        : VALIDATED_RAL_COLORS.filter((c) => c.series === series),
    [series],
  );

  const handleCopy = useCallback(async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  }, []);

  const columns: readonly EngineeringTableColumn<RalColorEntry>[] = useMemo(
    () => [
      {
        id: "swatch",
        header: isRtl ? "نمونه" : "Swatch",
        nowrap: true,
        render: (r) => (
          <span
            role="img"
            aria-label={`${r.code} color swatch`}
            className="inline-block h-7 w-12 rounded-[var(--radius-control)]"
            style={{
              backgroundColor: r.hex,
              border: "var(--metra-border-width, 1px) solid var(--color-border-strong)",
            }}
          />
        ),
      },
      {
        id: "code",
        header: isRtl ? "کد RAL" : "RAL Code",
        nowrap: true,
        sortValue: (r) => r.code,
        render: (r) => <TechValue className="font-semibold text-accent">{r.code}</TechValue>,
      },
      {
        id: "name",
        header: isRtl ? "نام رنگ" : "Color Name",
        sortValue: (r) => t(r.name),
        render: (r) => (
          <div className="min-w-[110px]">
            <div className="text-xs font-semibold text-ink">{t(r.name)}</div>
            {isRtl ? <div className="text-[11px] text-ink-subtle">{r.name.en}</div> : null}
          </div>
        ),
      },
      {
        id: "hex",
        header: "Hex / RGB",
        nowrap: true,
        widthClass: "min-w-[11.5rem]",
        sortValue: (r) => r.hex,
        render: (r) => (
          <div className="flex w-[11rem] items-center justify-between gap-2">
            <div>
              <TechValue className="block text-xs font-medium text-ink">{r.hex}</TechValue>
              <TechValue className="block text-[10px] text-ink-subtle">{r.rgb}</TechValue>
            </div>
            <button
              type="button"
              data-testid={`copy-${r.id}`}
              aria-label={isRtl ? `کپی ${r.code} ${r.hex}` : `Copy ${r.code} ${r.hex}`}
              onClick={() => void handleCopy(r.id, `${r.code} (${r.hex})`)}
              className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink-muted hover:text-accent inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
            >
              {copiedId === r.id ? (
                <Check className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        ),
      },
      {
        id: "lrv",
        header: "LRV (%)",
        align: "center",
        nowrap: true,
        widthClass: "min-w-[5.5rem]",
        sortValue: (r) => r.lrvPct,
        render: (r) => <TechValue>{`${r.lrvPct}%`}</TechValue>,
      },
      {
        id: "usage",
        header: isRtl ? "کاربرد صنعتی" : "Industrial Usage",
        render: (r) => (
          <span className="text-xs text-ink-muted">{renderBidiProse(t(r.usage), isRtl)}</span>
        ),
      },
    ],
    [copiedId, handleCopy, isRtl, t],
  );

  return (
    <SurfaceCard
      code={`RAL-${RAL_COUNT}`}
      title={
        isRtl
          ? `پالت کامل ${toPersianDigits(String(RAL_COUNT))} رنگ رسمی RAL Classic`
          : `Complete ${RAL_COUNT}-Color RAL Classic Palette`
      }
      subtitle={t(COATINGS_COPY.ralDisclaimer)}
      headerAction={<StandardBadge refData={RAL_REF} />}
    >
      <fieldset className="mb-4 flex flex-wrap gap-1.5 border-0 p-0">
        <legend className="sr-only">{isRtl ? "فیلتر سری رنگ RAL" : "Filter RAL series"}</legend>
        {SERIES_OPTIONS.map((opt) => {
          const active = series === opt;
          return (
            <button
              key={opt}
              type="button"
              data-testid={`ral-series-${opt}`}
              aria-pressed={active}
              onClick={() => setSeries(opt)}
              className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                active
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong hover:text-ink"
              }`.trim()}
            >
              {opt === "all" ? (
                isRtl ? (
                  `همه (${toPersianDigits(String(RAL_COUNT))})`
                ) : (
                  `All (${RAL_COUNT})`
                )
              ) : (
                <span className="inline-flex items-center gap-1">
                  <bdi dir="ltr" className="font-mono font-semibold">
                    {opt}
                  </bdi>
                  <span>
                    {isRtl
                      ? `${SERIES_NAMES[opt].fa} (${toPersianDigits(String(SERIES_COUNTS[opt]))})`
                      : `${SERIES_NAMES[opt].en} (${SERIES_COUNTS[opt]})`}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </fieldset>

      <EngineeringTable
        rows={filtered}
        columns={columns}
        enableCompare
        initialQuery={initialQuery}
        getCompareItem={buildRalCompareItem}
        searchTextForRow={(r) =>
          `${r.code} ${r.name.en} ${r.name.fa} ${r.hex} ${r.usage.en} ${r.usage.fa}`
        }
      />
    </SurfaceCard>
  );
}
