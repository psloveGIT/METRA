import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse, StandardBadge, SurfaceCard, TechValue } from "@core/ui";
import {
  ASTM_D3951_REF,
  PRESERVATION_REF,
  VALIDATED_PRESERVATION_CLASSES,
} from "@metra/standards-data/coatings";
import { useState } from "react";

export function PreservationTab() {
  const { t, isRtl } = useI18n();
  const [selectedClass, setSelectedClass] = useState<"A" | "B" | "C" | "D">("A");

  const active =
    VALIDATED_PRESERVATION_CLASSES.find((c) => c.classCode === selectedClass) ??
    VALIDATED_PRESERVATION_CLASSES[0];

  return (
    <SurfaceCard
      code="IPS-G-GN-200"
      title={
        isRtl
          ? "کلاس‌های انبارداری و نگهداری تجهیزات صنعتی (IPS-G-GN-200 / ASTM D3951)"
          : "Equipment Storage & Preservation Classes (IPS-G-GN-200 / ASTM D3951)"
      }
      subtitle={
        isRtl
          ? "دستورالعمل‌های کلاس A تا D برای حفاظت از الکتروموتورها، شیرآلات، ابزار دقیق و مبدل‌های حرارتی"
          : "Classes A–D preservation guidelines for motors, valves, instruments, and heat exchangers"
      }
      headerAction={
        <div className="flex flex-wrap items-center gap-1.5">
          <StandardBadge refData={PRESERVATION_REF} />
          <StandardBadge refData={ASTM_D3951_REF} />
        </div>
      }
    >
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {VALIDATED_PRESERVATION_CLASSES.map((cls) => {
          const isSelected = cls.classCode === selectedClass;
          return (
            <button
              key={cls.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedClass(cls.classCode)}
              className={`metra-transition metra-control-border rounded-[var(--radius-control)] p-3 text-start cursor-pointer ${
                isSelected
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-surface-recessed hover:border-border-strong"
              }`.trim()}
            >
              <TechValue className="text-sm font-bold text-accent">{`Class ${cls.classCode}`}</TechValue>
              <div className="mt-1 text-[11px] font-medium text-ink">
                {renderBidiProse(t(cls.title), isRtl)}
              </div>
            </button>
          );
        })}
      </div>

      {active ? (
        <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 metra-border-b border-border">
            <h3 className="text-sm font-semibold text-ink">
              {renderBidiProse(t(active.title), isRtl)}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <TechValue className="rounded metra-border border-border bg-surface px-2 py-0.5 text-[11px] text-accent">
                {active.rhLimit}
              </TechValue>
              <TechValue className="rounded metra-border border-border bg-surface px-2 py-0.5 text-[11px] text-ink-muted">
                {active.tempRange}
              </TechValue>
              <span
                data-testid="pres-inspection-chip"
                className="rounded metra-border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-ink"
              >
                {renderBidiProse(
                  isRtl
                    ? `دوره بازرسی: ${t(active.inspectionInterval)}`
                    : `Inspection: ${t(active.inspectionInterval)}`,
                  isRtl,
                )}
              </span>
            </div>
          </div>

          <dl data-testid="pres-detail-list" className="mt-3 flex flex-col gap-3">
            <div>
              <dt className="text-[11px] font-semibold text-ink-subtle">
                {isRtl ? "شرایط محیط انبار" : "Storage Environment"}
              </dt>
              <dd className="mt-1 leading-relaxed text-ink">
                {renderBidiProse(t(active.storageConditions), isRtl)}
              </dd>
            </div>
            <div className="pt-2.5 metra-border-t border-border">
              <dt className="text-[11px] font-semibold text-ink-subtle">
                {isRtl ? "روش‌های حفاظت و نگهداری" : "Preservation Methods"}
              </dt>
              <dd className="mt-1 leading-relaxed text-ink">
                {renderBidiProse(t(active.methods), isRtl)}
              </dd>
            </div>
            <div className="pt-2.5 metra-border-t border-border">
              <dt className="text-[11px] font-semibold text-ink-subtle">
                {isRtl ? "تجهیزات نمونه" : "Typical Equipment"}
              </dt>
              <dd className="mt-1 leading-relaxed text-ink-muted">
                {renderBidiProse(t(active.equipmentExamples), isRtl)}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </SurfaceCard>
  );
}
