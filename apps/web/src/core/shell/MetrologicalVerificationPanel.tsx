import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  ReadoutDisplay,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { renderScientificSymbol } from "@core/ui/symbolFormat";
import { add, div, formatEngineering, mul, sub, tryDec } from "@metra/engineering-core";
import {
  CODATA_2022,
  NIST_SP_811,
  type ReferenceUnitFactorItem,
  referenceUnitFactorsDataset,
  type SiBaseUnitItem,
  type SiConstantItem,
  siBaseUnitsDataset,
  siDefiningConstantsDataset,
} from "@metra/standards-data";
import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";

type DatasetTab = "constants" | "baseUnits" | "factors";
type ArithmeticOp = "add" | "sub" | "mul" | "div";

export default function MetrologicalVerificationPanel() {
  const { t, dict, locale } = useI18n();
  const [datasetTab, setDatasetTab] = useState<DatasetTab>("constants");
  const [operandA, setOperandA] = useState("0.1");
  const [operandB, setOperandB] = useState("0.2");
  const [op, setOp] = useState<ArithmeticOp>("add");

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

  return (
    <div className="flex flex-col gap-5">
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
