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
import type { NdtMethodEntry } from "@metra/engineering-core/reference-wiki";
import {
  ASME_SEC_V_REF,
  ISO_9712_REF,
  NDT_REF,
  VALIDATED_ISO9712_LEVELS,
  VALIDATED_NDT_METHODS,
} from "@metra/standards-data/reference-wiki";
import { useMemo } from "react";

function buildNdtCompareItem(row: NdtMethodEntry): ComparisonCandidate {
  return {
    id: row.id,
    moduleId: "reference-wiki",
    code: row.code,
    title: row.name,
    standardRef: NDT_REF,
    properties: [
      {
        key: "scope",
        label: { fa: "دامنه تشخیص", en: "Detection Scope" },
        value: row.detectionScope,
      },
      {
        key: "materials",
        label: { fa: "مواد سازگار", en: "Compatible Materials" },
        value: row.materialCompatibility,
      },
      { key: "adv", label: { fa: "مزایا", en: "Advantages" }, value: row.advantages },
      { key: "lim", label: { fa: "محدودیت‌ها", en: "Limitations" }, value: row.limitations },
      { key: "safety", label: { fa: "نکته ایمنی", en: "Safety Note" }, value: row.safetyNote },
      {
        key: "std",
        label: { fa: "استانداردها", en: "Standards" },
        value: row.standards,
        isCode: true,
      },
    ],
  };
}

export interface NdtTabProps {
  readonly initialQuery?: string;
}

export function NdtTab({ initialQuery }: NdtTabProps) {
  const { t, isRtl } = useI18n();

  const columns: readonly EngineeringTableColumn<NdtMethodEntry>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "روش" : "Method",
        nowrap: true,
        render: (r) => <TechValue className="text-sm font-bold text-accent">{r.code}</TechValue>,
      },
      {
        id: "name",
        header: isRtl ? "نام آزمون" : "Test Name",
        widthClass: "min-w-[11rem]",
        render: (r) => (
          <div className="text-start text-xs font-semibold leading-relaxed text-ink">
            {renderBidiProse(t(r.name), isRtl)}
          </div>
        ),
      },
      {
        id: "scope",
        header: isRtl ? "دامنه تشخیص" : "Detection Scope",
        widthClass: "min-w-[13rem]",
        render: (r) => (
          <div className="text-start text-[11px] leading-relaxed text-ink-muted">
            {renderBidiProse(t(r.detectionScope), isRtl)}
          </div>
        ),
      },
      {
        id: "materials",
        header: isRtl ? "مواد سازگار" : "Material Compatibility",
        widthClass: "min-w-[13rem]",
        render: (r) => (
          <div className="text-start text-[11px] leading-relaxed text-ink-muted">
            {renderBidiProse(t(r.materialCompatibility), isRtl)}
          </div>
        ),
      },
      {
        id: "safety",
        header: isRtl ? "ایمنی و استاندارد" : "Safety & Standard",
        widthClass: "min-w-[13.5rem]",
        render: (r) => (
          <div className="text-start text-[11px] leading-relaxed">
            <div className="text-ink-muted">{renderBidiProse(t(r.safetyNote), isRtl)}</div>
            <div className="mt-0.5">
              <TechValue className="text-[10px] text-ink-subtle">{r.standards}</TechValue>
            </div>
          </div>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="ISO 9712"
        title={
          isRtl
            ? "ماتریس مقایسه ۶ روش آزمون غیرمخرب (NDT)"
            : "6-Method NDT Comparison Matrix (ISO 9712 / ASME Sec. V)"
        }
        subtitle={
          isRtl
            ? "شامل VT، PT، MT، UT (به همراه PAUT/TOFD)، RT و ET — امکان مقایسه جانبی تا ۳ روش"
            : "Covers VT, PT, MT, UT (incl. PAUT/TOFD), RT & ET — side-by-side compare up to 3 methods"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={ISO_9712_REF} />
            <StandardBadge refData={ASME_SEC_V_REF} />
          </div>
        }
      >
        <EngineeringTable
          rows={VALIDATED_NDT_METHODS}
          columns={columns}
          enableCompare
          initialQuery={initialQuery}
          getCompareItem={buildNdtCompareItem}
          searchTextForRow={(r) =>
            `${r.code} ${r.name.en} ${r.name.fa} ${r.detectionScope.en} ${r.materialCompatibility.en} ${r.standards}`
          }
        />
      </SurfaceCard>

      <SurfaceCard
        code="LEVELS"
        title={
          isRtl
            ? "مسئولیت‌های گواهینامه ISO 9712:2022 (سطوح ۱ تا ۳)"
            : "ISO 9712:2022 Certification Levels (1–3)"
        }
        headerAction={<StandardBadge refData={ISO_9712_REF} />}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {VALIDATED_ISO9712_LEVELS.map((lvl) => (
            <div
              key={lvl.id}
              className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3.5 text-xs"
            >
              <TechValue className="text-sm font-bold text-accent">{lvl.level}</TechValue>
              <h3 className="mt-1 font-semibold text-ink">{t(lvl.title)}</h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted">
                {renderBidiProse(t(lvl.responsibilities), isRtl)}
              </p>
              <p className="mt-1.5 text-[10px] text-ink-subtle">
                {renderBidiProse(t(lvl.limitations), isRtl)}
              </p>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </div>
  );
}
