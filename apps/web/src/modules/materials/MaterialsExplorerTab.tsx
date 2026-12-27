import { useI18n } from "@core/i18n/useI18n";
import { type ComparisonCandidate, useComparison } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  renderBidiProse,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import { toPersianDigits } from "@metra/engineering-core";
import type { MaterialGrade } from "@metra/engineering-core/materials";
import {
  getMaterialSearchText,
  MATERIAL_FAMILY_ORDER,
  MATERIALS_CATALOG,
  materialsDataset,
} from "@metra/standards-data/materials";
import { Eye, GitCompareArrows } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MATERIALS_COPY, type MaterialFamilyFilter } from "./copy";

export interface MaterialsExplorerTabProps {
  readonly onInspectGrade: (grade: MaterialGrade) => void;
  readonly initialQuery?: string;
}

export function buildMaterialCompareItem(grade: MaterialGrade): ComparisonCandidate {
  return {
    id: `mat-${grade.id}`,
    moduleId: "materials",
    code: grade.code,
    title: grade.name,
    standardRef: grade.standardRef,
    properties: [
      {
        key: "spec",
        label: { fa: "مشخصه استاندارد", en: "Specification" },
        value: grade.specification,
        isCode: true,
      },
      {
        key: "uns",
        label: { fa: "کد UNS", en: "UNS" },
        value: grade.equivalents.uns ?? "—",
        isCode: true,
      },
      {
        key: "enNumber",
        label: { fa: "شماره EN", en: "EN No." },
        value: grade.equivalents.enNumber ?? "—",
        isCode: true,
      },
      {
        key: "din",
        label: { fa: "معادل DIN", en: "DIN" },
        value: grade.equivalents.din ?? "—",
        isCode: true,
      },
      {
        key: "yield",
        label: { fa: "حداقل تسلیم (MPa)", en: "Min Yield (MPa)" },
        value: grade.mechanical.minYieldMpa ?? "—",
        isCode: true,
      },
      {
        key: "uts",
        label: { fa: "کشش (MPa)", en: "Tensile UTS (MPa)" },
        value:
          grade.mechanical.tensileRangeMpa ??
          (grade.mechanical.minTensileMpa ? `≥ ${grade.mechanical.minTensileMpa}` : "—"),
        isCode: true,
      },
      {
        key: "proofLoad",
        label: { fa: "بار آزمون مهره (MPa)", en: "Proof Load (MPa)" },
        value: grade.mechanical.proofLoadMpa ? `≥ ${grade.mechanical.proofLoadMpa}` : "—",
        isCode: true,
      },
      {
        key: "elong",
        label: { fa: "ازدیاد طول (%)", en: "Elongation (%)" },
        value: grade.mechanical.elongationPct ? `${grade.mechanical.elongationPct}%` : "—",
        isCode: true,
      },
      {
        key: "hardness",
        label: { fa: "سختی", en: "Hardness" },
        value: grade.mechanical.hardnessDisplay,
        isCode: true,
      },
      {
        key: "density",
        label: { fa: "چگالی (g/cm³)", en: "Density (g/cm³)" },
        value: grade.thermal.densityGcm3,
        isCode: true,
      },
      {
        key: "tempRange",
        label: { fa: "بازه دما (°C)", en: "Service Temp (°C)" },
        value: `${grade.thermal.minServiceTempC} to ${grade.thermal.maxServiceTempC}`,
        isCode: true,
      },
    ],
  };
}

export function MaterialsExplorerTab({ onInspectGrade, initialQuery }: MaterialsExplorerTabProps) {
  const { t, isRtl, locale } = useI18n();
  const { items: comparisonItems, setOpen: setComparisonOpen } = useComparison();
  const [familyFilter, setFamilyFilter] = useState<MaterialFamilyFilter>("all");

  useEffect(() => {
    if (initialQuery && initialQuery.trim() !== "") {
      setFamilyFilter("all");
    }
  }, [initialQuery]);

  const filteredRows = useMemo(() => {
    if (familyFilter === "all") return MATERIALS_CATALOG;
    return MATERIALS_CATALOG.filter((g) => g.family === familyFilter);
  }, [familyFilter]);

  const familyOptions: readonly { readonly value: MaterialFamilyFilter; readonly label: string }[] =
    useMemo(
      () => [
        { value: "all", label: t(MATERIALS_COPY.families.all) },
        ...MATERIAL_FAMILY_ORDER.map((fam) => ({
          value: fam,
          label: t(MATERIALS_COPY.families[fam]),
        })),
      ],
      [t],
    );

  const getCompareItem = useCallback((row: MaterialGrade) => buildMaterialCompareItem(row), []);

  const columns: readonly EngineeringTableColumn<MaterialGrade>[] = useMemo(
    () => [
      {
        id: "grade",
        header: t(MATERIALS_COPY.explorer.columns.grade),
        widthClass: "min-w-[13rem]",
        sortValue: (r) => r.code,
        render: (r) => (
          <button
            type="button"
            data-testid={`inspect-grade-${r.id}`}
            onClick={() => onInspectGrade(r)}
            className="metra-transition group flex min-w-0 flex-col items-start text-start cursor-pointer"
          >
            <TechValue className="text-xs font-semibold text-accent group-hover:underline">
              {r.code}
            </TechValue>
            <span className="mt-0.5 text-xs font-medium text-ink">
              {renderBidiProse(t(r.name), isRtl)}
            </span>
            <TechValue className="mt-0.5 text-[10px] text-ink-subtle">{r.specification}</TechValue>
            {r.mechanical.proofLoadMpa ? (
              <TechValue className="mt-0.5 text-[10px] font-medium text-accent">
                {`Proof Load ≥ ${r.mechanical.proofLoadMpa} MPa`}
              </TechValue>
            ) : null}
          </button>
        ),
      },
      {
        id: "equivalents",
        header: t(MATERIALS_COPY.explorer.columns.equivalents),
        widthClass: "min-w-[13.5rem]",
        render: (r) => {
          const chips: string[] = [];
          if (r.equivalents.uns) chips.push(r.equivalents.uns);
          if (r.equivalents.enNumber) chips.push(r.equivalents.enNumber);
          if (r.equivalents.din) chips.push(r.equivalents.din);
          if (r.equivalents.isiri) chips.push(r.equivalents.isiri);
          if (chips.length === 0 && r.equivalents.iso) chips.push(r.equivalents.iso);
          return (
            <div className="flex flex-wrap gap-1">
              {chips.slice(0, 3).map((chip) => (
                <TechValue
                  key={chip}
                  className="shrink-0 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-1.5 py-0.5 text-[10px] text-ink-muted whitespace-nowrap"
                >
                  {chip}
                </TechValue>
              ))}
            </div>
          );
        },
      },
      {
        id: "yield",
        header: t(MATERIALS_COPY.explorer.columns.yield),
        align: "end",
        nowrap: true,
        sortValue: (r) => r.mechanical.minYieldMpa ?? "-1",
        render: (r) =>
          r.mechanical.minYieldMpa ? (
            <TechValue className="text-xs font-semibold text-ink">
              {r.mechanical.minYieldMpa}
            </TechValue>
          ) : (
            <span className="text-ink-subtle">—</span>
          ),
      },
      {
        id: "uts",
        header: t(MATERIALS_COPY.explorer.columns.uts),
        align: "end",
        nowrap: true,
        sortValue: (r) => r.mechanical.minTensileMpa ?? "-1",
        render: (r) =>
          r.mechanical.minTensileMpa ? (
            <TechValue className="text-xs font-semibold text-ink">
              {r.mechanical.minTensileMpa}
            </TechValue>
          ) : (
            <span className="text-ink-subtle">—</span>
          ),
      },
      {
        id: "density",
        header: t(MATERIALS_COPY.explorer.columns.density),
        align: "end",
        nowrap: true,
        sortValue: (r) => r.thermal.densityGcm3,
        render: (r) => (
          <TechValue className="text-xs text-ink-muted">{r.thermal.densityGcm3}</TechValue>
        ),
      },
      {
        id: "maxTemp",
        header: t(MATERIALS_COPY.explorer.columns.maxTemp),
        align: "end",
        nowrap: true,
        sortValue: (r) => r.thermal.maxServiceTempC,
        render: (r) => (
          <TechValue className="text-xs text-ink-muted">{r.thermal.maxServiceTempC}</TechValue>
        ),
      },
      {
        id: "details",
        header: t(MATERIALS_COPY.explorer.columns.details),
        align: "center",
        nowrap: true,
        widthClass: "w-14 shrink-0",
        render: (r) => (
          <button
            type="button"
            aria-label={`${t(MATERIALS_COPY.explorer.inspect)}: ${r.code}`}
            onClick={() => onInspectGrade(r)}
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent hover:text-accent text-ink-muted inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ),
      },
    ],
    [isRtl, onInspectGrade, t],
  );

  return (
    <SurfaceCard
      code="MAT-43"
      title={t(MATERIALS_COPY.explorer.cardTitle)}
      subtitle={t(MATERIALS_COPY.explorer.cardSubtitle)}
    >
      <div className="flex flex-col gap-3">
        <fieldset
          aria-label={t(MATERIALS_COPY.explorer.cardTitle)}
          className="flex flex-wrap gap-1.5 border-0 p-0 m-0"
        >
          {familyOptions.map((opt) => {
            const active = familyFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                data-testid={`material-family-${opt.value}`}
                aria-pressed={active}
                onClick={() => setFamilyFilter(opt.value)}
                className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  active
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface-recessed text-ink-muted hover:border-border-strong hover:text-ink"
                }`.trim()}
              >
                {renderBidiProse(opt.label, isRtl)}
              </button>
            );
          })}
        </fieldset>

        <EngineeringTable
          rows={filteredRows}
          columns={columns}
          standardRef={materialsDataset.standardRef}
          searchTextForRow={getMaterialSearchText}
          initialQuery={initialQuery}
          searchPlaceholder={t(MATERIALS_COPY.explorer.searchPlaceholder)}
          enableCompare
          getCompareItem={getCompareItem}
          toolbarExtra={
            comparisonItems.length > 0 ? (
              <button
                type="button"
                data-testid="open-compare-from-materials"
                onClick={() => setComparisonOpen(true)}
                className="metra-transition metra-control-border border-accent bg-accent-soft text-accent inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-semibold cursor-pointer"
              >
                <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t(MATERIALS_COPY.explorer.openCompare)} (
                  {locale === "fa"
                    ? toPersianDigits(String(comparisonItems.length))
                    : comparisonItems.length}
                  /{locale === "fa" ? toPersianDigits("3") : "3"})
                </span>
              </button>
            ) : undefined
          }
        />
      </div>
    </SurfaceCard>
  );
}
