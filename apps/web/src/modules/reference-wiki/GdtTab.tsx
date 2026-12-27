import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, StandardBadge, SurfaceCard, TechValue } from "@core/ui";
import type { GdtCategory } from "@metra/engineering-core/reference-wiki";
import {
  GDT_ASME_REF,
  GDT_ISO_REF,
  VALIDATED_GDT_CHARACTERISTICS,
  VALIDATED_GDT_MODIFIERS,
} from "@metra/standards-data/reference-wiki";
import { useMemo, useState } from "react";
import { FeatureControlFrameSvg } from "./FeatureControlFrameSvg";
import { GdtSymbolSvg } from "./GdtSymbolSvg";

export interface GdtTabProps {
  readonly initialCategory?: "all" | GdtCategory;
}

const CAT_LABELS: Readonly<Record<"all" | GdtCategory, { fa: string; en: string }>> = {
  all: { fa: "همه (۱۴)", en: "All (14)" },
  form: { fa: "فرم (۴)", en: "Form (4)" },
  profile: { fa: "پروفیل (۲)", en: "Profile (2)" },
  orientation: { fa: "جهت‌گیری (۳)", en: "Orientation (3)" },
  location: { fa: "موقعیت (۳)", en: "Location (3)" },
  runout: { fa: "لنگی (۲)", en: "Runout (2)" },
};

export function GdtTab({ initialCategory = "all" }: GdtTabProps) {
  const { t, isRtl } = useI18n();
  const [category, setCategory] = useState<"all" | GdtCategory>(initialCategory);

  const filtered = useMemo(
    () =>
      category === "all"
        ? VALIDATED_GDT_CHARACTERISTICS
        : VALIDATED_GDT_CHARACTERISTICS.filter((c) => c.category === category),
    [category],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="FCF"
        title={
          isRtl
            ? "آناتومی کادر کنترل مشخصه (Feature Control Frame)"
            : "Feature Control Frame (FCF) Anatomy"
        }
        subtitle={
          isRtl
            ? "ساختار خواندن تلرانس‌های هندسی در نقشه‌های ASME Y14.5-2018 و ISO 1101:2017"
            : "How to read geometric tolerances in ASME Y14.5-2018 & ISO 1101:2017 drawings"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={GDT_ASME_REF} compact />
            <StandardBadge refData={GDT_ISO_REF} compact />
          </div>
        }
      >
        <FeatureControlFrameSvg />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {VALIDATED_GDT_MODIFIERS.map((m) => (
            <div
              key={m.id}
              className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
            >
              <div className="flex items-center gap-2">
                <TechValue className="text-base font-bold text-accent">{m.symbol}</TechValue>
                <span className="font-semibold text-ink">{`${m.code} — ${t(m.name)}`}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                {renderBidiProse(t(m.description), isRtl)}
              </p>
            </div>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="Y14.5"
        title={
          isRtl
            ? "۱۴ مشخصه تلرانس هندسی (ASME Y14.5 / ISO 1101)"
            : "14 Geometric Characteristics (ASME Y14.5 / ISO 1101)"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={GDT_ASME_REF} compact />
            <StandardBadge refData={GDT_ISO_REF} compact />
          </div>
        }
      >
        <fieldset className="mb-4 flex flex-wrap gap-1.5 border-0 p-0">
          <legend className="sr-only">{isRtl ? "دسته‌بندی GD&T" : "Filter GD&T category"}</legend>
          {(["all", "form", "profile", "orientation", "location", "runout"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                category === cat
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong"
              }`.trim()}
            >
              {t(CAT_LABELS[cat])}
            </button>
          ))}
        </fieldset>

        <div
          className={
            filtered.length === 3
              ? "grid grid-cols-1 gap-3 md:grid-cols-3"
              : "grid grid-cols-1 gap-3 md:grid-cols-2"
          }
        >
          {filtered.map((item) => {
            const datumLabel =
              item.datumRequirement === "never"
                ? isRtl
                  ? "دیتام: ممنوع"
                  : "Datum: Never"
                : item.datumRequirement === "optional"
                  ? isRtl
                    ? "دیتام: اختیاری"
                    : "Datum: Optional"
                  : isRtl
                    ? "دیتام: الزامی"
                    : "Datum: Required";
            const datumColor =
              item.datumRequirement === "never"
                ? "text-status-ok"
                : item.datumRequirement === "optional"
                  ? "text-status-warn"
                  : "text-accent";
            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3"
              >
                <GdtSymbolSvg symbolKey={item.symbolKey} label={item.name.en} />
                <div className="min-w-0 text-xs">
                  <div className="font-semibold text-ink">
                    {renderBidiProse(t(item.name), isRtl)}
                  </div>
                  <div className={`mt-0.5 text-[10px] font-semibold ${datumColor}`}>
                    {datumLabel}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-muted">
                    {renderBidiProse(t(item.toleranceZone), isRtl)}
                  </div>
                  <div className="mt-1 text-[10px] leading-snug text-ink-subtle">
                    {renderBidiProse(t(item.standardNote), isRtl)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SurfaceCard>
    </div>
  );
}
