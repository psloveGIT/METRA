import { useI18n } from "@core/i18n/useI18n";
import { MODULE_REGISTRY } from "@core/registry/moduleRegistry";
import type { MetraModuleCategory } from "@core/registry/types";
import { navigateToRoute } from "@core/router/useHashRoute";
import { useTheme } from "@core/theme/ThemeProvider";
import { STYLE_META, VALID_STYLES, type VisualStyle } from "@core/theme/types";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  renderScientificSymbol,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import {
  add,
  div,
  formatEngineering,
  mul,
  pickText,
  sub,
  toPersianDigits,
  tryDec,
} from "@metra/engineering-core";
import {
  CODATA_2022,
  LAZY_DATASET_IDS,
  NIST_SP_811,
  type ReferenceUnitFactorItem,
  referenceUnitFactorsDataset,
  type SiBaseUnitItem,
  type SiConstantItem,
  STANDARD_DATASETS,
  siBaseUnitsDataset,
  siDefiningConstantsDataset,
} from "@metra/standards-data";
import { ArrowLeft, ArrowRight, Calculator } from "lucide-react";
import { useMemo, useState } from "react";

type DatasetTab = "constants" | "baseUnits" | "factors";
type CategoryFilter = "all" | MetraModuleCategory;
type ArithmeticOp = "add" | "sub" | "mul" | "div";

export function DashboardView() {
  const { prefs, setStyle } = useTheme();
  const { t, dict, locale, isRtl } = useI18n();
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [datasetTab, setDatasetTab] = useState<DatasetTab>("constants");

  const [operandA, setOperandA] = useState("0.1");
  const [operandB, setOperandB] = useState("0.2");
  const [op, setOp] = useState<ArithmeticOp>("add");

  const filteredModules = useMemo(() => {
    if (categoryFilter === "all") return MODULE_REGISTRY;
    return MODULE_REGISTRY.filter((mod) => mod.category === categoryFilter);
  }, [categoryFilter]);

  const activeModulesCount = useMemo(
    () => MODULE_REGISTRY.filter((mod) => mod.status === "active").length,
    [],
  );

  const styleOptions = useMemo(
    () =>
      VALID_STYLES.map((styleId: VisualStyle) => ({
        value: styleId,
        label: pickText(STYLE_META[styleId].name, locale),
      })),
    [locale],
  );

  const categoryOptions = useMemo(
    () => [
      { value: "all" as const, label: t(dict.nav.categories.all) },
      { value: "core" as const, label: t(dict.nav.categories.core) },
      { value: "discipline" as const, label: t(dict.nav.categories.discipline) },
      { value: "reference" as const, label: t(dict.nav.categories.reference) },
    ],
    [t, dict],
  );

  const datasetOptions = useMemo(
    () => [
      { value: "constants" as const, label: t(dict.dashboard.datasetTabs.constants) },
      { value: "baseUnits" as const, label: t(dict.dashboard.datasetTabs.baseUnits) },
      { value: "factors" as const, label: t(dict.dashboard.datasetTabs.factors) },
    ],
    [t, dict],
  );

  const constantColumns: readonly EngineeringTableColumn<SiConstantItem>[] = useMemo(
    () => [
      {
        id: "symbol",
        header: locale === "fa" ? "نماد" : "Symbol",
        nowrap: true,
        sortValue: (r) => r.symbol,
        render: (r) => (
          <TechValue className="font-semibold text-accent">
            {renderScientificSymbol(r.symbol)}
          </TechValue>
        ),
      },
      {
        id: "name",
        header: locale === "fa" ? "نام کمیت" : "Quantity",
        sortValue: (r) => t(r.name),
        render: (r) => <span className="font-medium text-ink">{t(r.name)}</span>,
      },
      {
        id: "value",
        header: locale === "fa" ? "مقدار دقیق" : "Exact Value",
        nowrap: true,
        sortValue: (r) => r.value,
        render: (r) => <TechValue className="whitespace-nowrap text-ink">{r.value}</TechValue>,
      },
      {
        id: "unit",
        header: locale === "fa" ? "یکا" : "Unit",
        nowrap: true,
        sortValue: (r) => r.unit,
        render: (r) => <TechValue className="whitespace-nowrap text-ink-muted">{r.unit}</TechValue>,
      },
      {
        id: "standard",
        header: locale === "fa" ? "مرجع" : "Standard",
        nowrap: true,
        sortValue: (r) => r.standardRef.standard,
        render: (r) => (
          <StandardBadge refData={r.standardRef} compact className="whitespace-nowrap" />
        ),
      },
    ],
    [locale, t],
  );

  const baseUnitColumns: readonly EngineeringTableColumn<SiBaseUnitItem>[] = useMemo(
    () => [
      {
        id: "symbol",
        header: locale === "fa" ? "نماد" : "Symbol",
        nowrap: true,
        sortValue: (r) => r.symbol,
        render: (r) => <TechValue className="font-semibold text-accent">{r.symbol}</TechValue>,
      },
      {
        id: "quantity",
        header: locale === "fa" ? "کمیت پایه" : "Base Quantity",
        sortValue: (r) => t(r.quantity),
        render: (r) => <span className="font-medium text-ink">{t(r.quantity)}</span>,
      },
      {
        id: "name",
        header: locale === "fa" ? "نام یکا" : "Unit Name",
        sortValue: (r) => t(r.name),
        render: (r) => <span className="text-ink">{t(r.name)}</span>,
      },
      {
        id: "dimension",
        header: locale === "fa" ? "بعد" : "Dimension",
        nowrap: true,
        sortValue: (r) => r.dimension,
        render: (r) => <TechValue className="text-ink-muted">{r.dimension}</TechValue>,
      },
      {
        id: "definingConstant",
        header: locale === "fa" ? "ثابت تعریف‌کننده" : "Defining Constant",
        nowrap: true,
        sortValue: (r) => r.definingConstant,
        render: (r) => (
          <TechValue className="whitespace-nowrap text-ink-muted">
            {renderScientificSymbol(r.definingConstant)}
          </TechValue>
        ),
      },
    ],
    [locale, t],
  );

  const factorColumns: readonly EngineeringTableColumn<ReferenceUnitFactorItem>[] = useMemo(
    () => [
      {
        id: "quantity",
        header: locale === "fa" ? "کمیت" : "Quantity",
        sortValue: (r) => t(r.quantity),
        render: (r) => <span className="font-medium text-ink">{t(r.quantity)}</span>,
      },
      {
        id: "from",
        header: locale === "fa" ? "از یکا" : "From",
        nowrap: true,
        sortValue: (r) => r.fromSymbol,
        render: (r) => (
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span>{t(r.fromName)}</span>
            <TechValue className="text-ink-muted">{`(${r.fromSymbol})`}</TechValue>
          </span>
        ),
      },
      {
        id: "to",
        header: locale === "fa" ? "به یکا (SI)" : "To (SI)",
        nowrap: true,
        sortValue: (r) => r.toSymbol,
        render: (r) => (
          <TechValue className="whitespace-nowrap text-ink-muted">{r.toSymbol}</TechValue>
        ),
      },
      {
        id: "factor",
        header: locale === "fa" ? "ضریب دقیق" : "Exact Factor",
        nowrap: true,
        sortValue: (r) => r.factor,
        render: (r) => (
          <TechValue className="whitespace-nowrap font-semibold text-accent">{r.factor}</TechValue>
        ),
      },
    ],
    [locale, t],
  );

  const arithmeticEval = useMemo(() => {
    const a = tryDec(operandA);
    const b = tryDec(operandB);
    if (!a || !b) {
      return {
        valid: false,
        output: "ERR",
        status: "limit" as const,
        caption: locale === "fa" ? "ورودی عددی نامعتبر است" : "Invalid numeric input",
      };
    }
    if (op === "div" && b.isZero()) {
      return {
        valid: false,
        output: "DIV/0",
        status: "limit" as const,
        caption: locale === "fa" ? "تقسیم بر صفر مجاز نیست" : "Division by zero guarded",
      };
    }

    const res =
      op === "add" ? add(a, b) : op === "sub" ? sub(a, b) : op === "mul" ? mul(a, b) : div(a, b);

    return {
      valid: true,
      output: formatEngineering(res, { notation: "auto", trimTrailingZeros: true }),
      status: "nominal" as const,
      caption: t(dict.dashboard.arithmeticNote),
    };
  }, [operandA, operandB, op, locale, t, dict]);

  const verifiedStandardsCount = useMemo(() => {
    const unique = new Set<string>();
    for (const mod of MODULE_REGISTRY) {
      for (const ref of mod.standards) {
        unique.add(`${ref.standard}|${ref.edition}`);
      }
    }
    for (const ds of STANDARD_DATASETS) {
      unique.add(`${ds.standardRef.standard}|${ds.standardRef.edition}`);
    }
    return unique.size;
  }, []);
  const totalDatasetsCount = STANDARD_DATASETS.length + LAZY_DATASET_IDS.length;

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Instrument Card */}
      <SurfaceCard
        code="METRA-v1.0"
        title={t(dict.dashboard.heroTitle)}
        subtitle={t(dict.dashboard.heroDescription)}
        calibrationTicks
        headerAction={
          <MicroLedStatus status="nominal" pulse label={t(dict.dashboard.heroEyebrow)} />
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ReadoutDisplay
            label={t(dict.dashboard.kpiModules)}
            value={
              isRtl
                ? `${toPersianDigits(String(activeModulesCount))}/${toPersianDigits(String(MODULE_REGISTRY.length))}`
                : `${activeModulesCount}/${MODULE_REGISTRY.length}`
            }
            caption={
              isRtl
                ? `${toPersianDigits(String(activeModulesCount))} ${t(dict.dashboard.phaseBadgeActive)}`
                : `${activeModulesCount} active`
            }
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={t(dict.dashboard.kpiDatasets)}
            value={
              isRtl
                ? toPersianDigits(String(verifiedStandardsCount))
                : String(verifiedStandardsCount)
            }
            caption={
              isRtl
                ? `${toPersianDigits(String(totalDatasetsCount))} دیتاست آفلاین`
                : `${totalDatasetsCount} offline datasets`
            }
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={t(dict.dashboard.kpiStyles)}
            value={
              isRtl ? toPersianDigits(String(VALID_STYLES.length)) : String(VALID_STYLES.length)
            }
            status="nominal"
            size="sm"
          />
          <ReadoutDisplay
            label={t(dict.dashboard.kpiExternal)}
            value={isRtl ? toPersianDigits("0") : "0"}
            status="nominal"
            size="sm"
          />
        </div>

        <div className="mt-4 flex flex-col gap-2 metra-border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-muted">
              {t(dict.dashboard.quickStyleSwitch)}
            </span>
            <TechValue className="text-[11px] text-accent">
              {`${STYLE_META[prefs.style].code} · ${prefs.mode.toUpperCase()} · ${prefs.contrast.toUpperCase()}`}
            </TechValue>
          </div>
          <SegmentedControl
            options={styleOptions}
            value={prefs.style}
            onChange={setStyle}
            ariaLabel={t(dict.dashboard.quickStyleSwitch)}
            size="sm"
            gridClassName="grid-cols-2 sm:grid-cols-4"
            dataTestId="live-style-switcher"
          />
        </div>
      </SurfaceCard>

      {/* Zero-Coupling Module Registry Grid */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink sm:text-lg">
              {renderBidiProse(t(dict.dashboard.moduleGridTitle), isRtl)}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {renderBidiProse(t(dict.dashboard.moduleGridSubtitle), isRtl)}
            </p>
          </div>
          <SegmentedControl
            options={categoryOptions}
            value={categoryFilter}
            onChange={setCategoryFilter}
            ariaLabel={t(dict.nav.modules)}
            size="sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredModules.map((mod) => {
            const Icon = mod.icon;
            const primaryStandard = mod.standards[0];
            const isActive = mod.status === "active";
            const phaseStatusLabel = isActive
              ? t(dict.dashboard.phaseBadgeActive)
              : mod.status === "ready"
                ? t(dict.dashboard.phaseBadgeReady)
                : isRtl
                  ? `${t(dict.dashboard.phaseBadgeScheduled)} · فاز ${toPersianDigits(String(mod.phase))}`
                  : `${t(dict.dashboard.phaseBadgeScheduled)} · P${mod.phase}`;

            return (
              <SurfaceCard key={mod.id} className="h-full">
                {/* Row 1: Locked code badge + icon */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-1.5 py-0.5 text-[11px] font-medium text-accent">
                    <TechValue>{mod.code}</TechValue>
                  </span>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                {/* Row 2 & 3: Title & Subtitle */}
                <h3 className="mt-2.5 text-sm font-semibold text-ink sm:text-base">
                  {renderBidiProse(t(mod.title), isRtl)}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-ink-muted">
                  {renderBidiProse(t(mod.subtitle), isRtl)}
                </p>

                {/* Bottom pinned metadata & CTA */}
                <div className="mt-auto flex flex-col gap-2.5 pt-3.5">
                  <div className="flex items-center">
                    <MicroLedStatus
                      status={isActive || mod.status === "ready" ? "nominal" : "idle"}
                      pulse={isActive}
                      label={phaseStatusLabel}
                    />
                  </div>
                  <div className="flex min-h-[28px] items-center">
                    {primaryStandard ? <StandardBadge refData={primaryStandard} compact /> : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToRoute(mod.route)}
                    className={`metra-transition metra-control-border inline-flex w-full items-center justify-between rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      isActive
                        ? "border-accent bg-accent-soft text-ink hover:bg-accent hover:text-accent-fg"
                        : "border-border bg-surface-recessed hover:border-accent text-ink"
                    }`.trim()}
                  >
                    <span>
                      {isActive ? t(dict.dashboard.openActiveModule) : t(dict.dashboard.openModule)}
                    </span>
                    <ForwardArrow
                      className={`h-3.5 w-3.5 ${isActive ? "" : "text-accent"}`.trim()}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      </section>

      {/* Verified Standards Showcase */}
      <SurfaceCard
        code="STD-REF"
        title={t(dict.dashboard.standardsShowcaseTitle)}
        subtitle={t(dict.dashboard.standardsShowcaseSubtitle)}
        headerAction={
          <SegmentedControl
            options={datasetOptions}
            value={datasetTab}
            onChange={setDatasetTab}
            ariaLabel={t(dict.dashboard.standardsShowcaseTitle)}
            size="sm"
            className="w-full md:w-auto"
            dataTestId="dataset-tab-switcher"
          />
        }
      >
        {datasetTab === "constants" ? (
          <EngineeringTable
            key={datasetTab}
            rows={siDefiningConstantsDataset.records}
            columns={constantColumns}
            standardRefs={[CODATA_2022, NIST_SP_811]}
            searchTextForRow={(r) => `${r.symbol} ${r.name.fa} ${r.name.en} ${r.unit} ${r.value}`}
            enableCompare
            getCompareItem={(r) => ({
              id: `const-${r.id}`,
              moduleId: siDefiningConstantsDataset.moduleId,
              code: r.symbol,
              title: r.name,
              standardRef: r.standardRef,
              properties: [
                {
                  key: "symbol",
                  label: { fa: "نماد", en: "Symbol" },
                  value: r.symbol,
                  isCode: true,
                },
                {
                  key: "value",
                  label: { fa: "مقدار دقیق", en: "Exact Value" },
                  value: r.value,
                  isCode: true,
                },
                {
                  key: "unit",
                  label: { fa: "یکا", en: "Unit" },
                  value: r.unit,
                  isCode: true,
                },
                {
                  key: "standard",
                  label: { fa: "استاندارد", en: "Standard" },
                  value: r.standardRef.standard,
                  isCode: true,
                },
              ],
            })}
          />
        ) : datasetTab === "baseUnits" ? (
          <EngineeringTable
            key={datasetTab}
            rows={siBaseUnitsDataset.records}
            columns={baseUnitColumns}
            standardRef={siBaseUnitsDataset.standardRef}
            searchTextForRow={(r) =>
              `${r.symbol} ${r.dimension} ${r.quantity.fa} ${r.quantity.en} ${r.name.fa} ${r.name.en}`
            }
            enableCompare
            getCompareItem={(r) => ({
              id: `base-${r.id}`,
              moduleId: siBaseUnitsDataset.moduleId,
              code: r.symbol,
              title: r.quantity,
              standardRef: r.standardRef,
              properties: [
                {
                  key: "symbol",
                  label: { fa: "نماد", en: "Symbol" },
                  value: r.symbol,
                  isCode: true,
                },
                {
                  key: "dimension",
                  label: { fa: "بعد", en: "Dimension" },
                  value: r.dimension,
                  isCode: true,
                },
                {
                  key: "unitName",
                  label: { fa: "نام یکا", en: "Unit Name" },
                  value: r.name,
                },
                {
                  key: "definingConstant",
                  label: { fa: "ثابت تعریف‌کننده", en: "Defining Constant" },
                  value: r.definingConstant,
                  isCode: true,
                },
              ],
            })}
          />
        ) : (
          <EngineeringTable
            key={datasetTab}
            rows={referenceUnitFactorsDataset.records}
            columns={factorColumns}
            standardRef={referenceUnitFactorsDataset.standardRef}
            searchTextForRow={(r) =>
              `${r.fromSymbol} ${r.toSymbol} ${r.fromName.fa} ${r.fromName.en} ${r.quantity.fa} ${r.quantity.en}`
            }
            enableCompare
            getCompareItem={(r) => ({
              id: `factor-${r.id}`,
              moduleId: referenceUnitFactorsDataset.moduleId,
              code: `${r.fromSymbol}→${r.toSymbol}`,
              title: r.fromName,
              standardRef: r.standardRef,
              properties: [
                {
                  key: "quantity",
                  label: { fa: "کمیت", en: "Quantity" },
                  value: r.quantity,
                },
                {
                  key: "from",
                  label: { fa: "از یکا", en: "From" },
                  value: r.fromSymbol,
                  isCode: true,
                },
                {
                  key: "to",
                  label: { fa: "به یکا (SI)", en: "To (SI)" },
                  value: r.toSymbol,
                  isCode: true,
                },
                {
                  key: "factor",
                  label: { fa: "ضریب دقیق", en: "Exact Factor" },
                  value: r.factor,
                  isCode: true,
                },
              ],
            })}
          />
        )}
      </SurfaceCard>

      {/* Decimal.js Exact Arithmetic Probe */}
      <SurfaceCard
        code="DEC-40"
        title={t(dict.dashboard.arithmeticTitle)}
        subtitle={t(dict.dashboard.arithmeticSubtitle)}
        headerAction={
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Calculator className="h-4 w-4 text-accent" aria-hidden="true" />
            <TechValue>Decimal.js</TechValue>
          </span>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-start">
          <div className="md:col-span-3">
            <UnitInput
              label={t(dict.dashboard.operandA)}
              value={operandA}
              onChange={(raw) => setOperandA(raw)}
            />
          </div>
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <span className="text-xs leading-4 font-medium text-ink-muted">
              {t(dict.dashboard.operatorLabel)}
            </span>
            <SegmentedControl
              ariaLabel={t(dict.dashboard.operatorLabel)}
              value={op}
              onChange={setOp}
              fullWidth
              className="h-[38px]"
              options={[
                { value: "add", label: "+" },
                { value: "sub", label: "−" },
                { value: "mul", label: "×" },
                { value: "div", label: "÷" },
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <UnitInput
              label={t(dict.dashboard.operandB)}
              value={operandB}
              onChange={(raw) => setOperandB(raw)}
            />
          </div>
          <div className="md:col-span-3">
            <ReadoutDisplay
              label={t(dict.dashboard.exactResult)}
              value={arithmeticEval.output}
              status={arithmeticEval.status}
              caption={arithmeticEval.caption}
              size="md"
            />
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
