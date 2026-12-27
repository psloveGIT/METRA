import { useI18n } from "@core/i18n/useI18n";
import {
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  ASTM_E140_STANDARD_REF,
  convertHardness,
  getHardnessScaleDomain,
  getHardnessTableRows,
  getHardnessTableScales,
  type HardnessScale,
  type HardnessTableId,
} from "@metra/engineering-core/materials";
import { AlertTriangle, Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MATERIALS_COPY } from "./copy";

const PRESETS_BY_TABLE: Record<
  HardnessTableId,
  readonly {
    readonly scale: HardnessScale;
    readonly value: string;
  }[]
> = {
  "non-austenitic-hrc": [
    { scale: "HRC", value: "22" },
    { scale: "HRC", value: "30" },
    { scale: "HRC", value: "50" },
    { scale: "HBW", value: "286" },
  ],
  "non-austenitic-hrb": [
    { scale: "HRB", value: "70" },
    { scale: "HRB", value: "85" },
    { scale: "HBW", value: "200" },
  ],
  "austenitic-stainless": [
    { scale: "HRB", value: "80" },
    { scale: "HRB", value: "95" },
    { scale: "HV", value: "240" },
    { scale: "HRC", value: "30" },
  ],
};

export interface HardnessConverterTabProps {
  readonly initialTable?: HardnessTableId;
  readonly initialScale?: HardnessScale;
  readonly initialValue?: string;
}

export function HardnessConverterTab({
  initialTable,
  initialScale,
  initialValue,
}: HardnessConverterTabProps) {
  const { t, isRtl } = useI18n();
  const [tableId, setTableId] = useState<HardnessTableId>(initialTable ?? "non-austenitic-hrc");
  const [fromScale, setFromScale] = useState<HardnessScale>(initialScale ?? "HRC");
  const [inputValue, setInputValue] = useState<string>(initialValue ?? "30");

  useEffect(() => {
    if (initialTable) {
      setTableId(initialTable);
    }
    if (initialScale) {
      setFromScale(initialScale);
    }
    if (initialValue !== undefined) {
      setInputValue(initialValue);
    }
  }, [initialTable, initialScale, initialValue]);

  const availableScales = useMemo(() => getHardnessTableScales(tableId), [tableId]);
  const scaleOptions = useMemo(
    () => availableScales.map((s) => ({ id: s, symbol: s })),
    [availableScales],
  );

  const handleTableChange = (nextTable: HardnessTableId) => {
    setTableId(nextTable);
    const nextScales = getHardnessTableScales(nextTable);
    if (!nextScales.includes(fromScale)) {
      const nextScale: HardnessScale = nextTable === "non-austenitic-hrb" ? "HRB" : "HRC";
      setFromScale(nextScale);
      setInputValue(nextScale === "HRB" ? "85" : "30");
    }
  };

  const domain = useMemo(() => getHardnessScaleDomain(tableId, fromScale), [tableId, fromScale]);
  const isEmpty = inputValue.trim().length === 0;
  const result = useMemo(
    () => (isEmpty ? null : convertHardness(inputValue, fromScale, tableId)),
    [isEmpty, inputValue, fromScale, tableId],
  );
  const errorMessage = useMemo(() => {
    if (!result || result.ok) return undefined;
    if (result.error === "invalid-number") return t(MATERIALS_COPY.hardness.invalidNumber);
    if (result.error === "unsupported-scale") return t(MATERIALS_COPY.hardness.notDefinedAtLevel);
    const rangeSuffix = domain ? ` (${domain.min}–${domain.max} ${fromScale})` : "";
    if (result.error === "below-min") {
      return `${t(MATERIALS_COPY.hardness.outOfDomainBelow)}${rangeSuffix}`;
    }
    return `${t(MATERIALS_COPY.hardness.outOfDomainAbove)}${rangeSuffix}`;
  }, [result, domain, fromScale, t]);

  const tableOptions = useMemo(
    () => [
      {
        value: "non-austenitic-hrc" as const,
        label: t(MATERIALS_COPY.hardness.table1Hrc),
      },
      {
        value: "non-austenitic-hrb" as const,
        label: t(MATERIALS_COPY.hardness.table1bHrb),
      },
      {
        value: "austenitic-stainless" as const,
        label: t(MATERIALS_COPY.hardness.table23Austenitic),
      },
    ],
    [t],
  );

  const anchorRows = useMemo(() => getHardnessTableRows(tableId), [tableId]);
  const showUtsColumns = tableId !== "austenitic-stainless";
  const readoutStatus = errorMessage ? "limit" : isEmpty ? "idle" : "nominal";
  const tableCode =
    tableId === "austenitic-stainless"
      ? "TBL-2/3"
      : tableId === "non-austenitic-hrb"
        ? "TBL-1B"
        : "TBL-1";

  return (
    <div className="flex flex-col gap-4">
      <SurfaceCard
        code="E140"
        title={t(MATERIALS_COPY.hardness.cardTitle)}
        subtitle={t(MATERIALS_COPY.hardness.cardSubtitle)}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ASTM_E140_STANDARD_REF} compact />
            <SaveToProjectButton
              dataTestId="save-calc-hardness"
              disabled={!result?.ok}
              buildPayload={() => {
                if (!result?.ok) return null;
                return {
                  moduleId: "materials",
                  toolTitle: {
                    fa: "تبدیل سختی ASTM E140",
                    en: "ASTM E140 Hardness Conversion",
                  },
                  route: `/materials?tab=hardness&table=${tableId}&scale=${fromScale}&v=${encodeURIComponent(inputValue)}`,
                  standardRefs: [ASTM_E140_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "جدول", en: "Table" },
                      value: tableId,
                      isCode: true,
                    },
                    {
                      label: { fa: "سختی ورودی", en: "Input Hardness" },
                      value: inputValue,
                      unit: fromScale,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    ...(result.hrc
                      ? [
                          {
                            label: { fa: "HRC", en: "HRC" },
                            value: result.hrc.formatted,
                            unit: "HRC",
                            highlight: fromScale === "HRC",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(result.hrb
                      ? [
                          {
                            label: { fa: "HRB", en: "HRB" },
                            value: result.hrb.formatted,
                            unit: "HRB",
                            highlight: fromScale === "HRB",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(result.hbw
                      ? [
                          {
                            label: { fa: "HBW", en: "HBW" },
                            value: result.hbw.formatted,
                            unit: "HBW",
                            highlight: fromScale === "HBW",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(result.hv
                      ? [
                          {
                            label: { fa: "HV", en: "HV" },
                            value: result.hv.formatted,
                            unit: "HV",
                            highlight: fromScale === "HV",
                            isCode: true,
                          },
                        ]
                      : []),
                    ...(result.utsMpa
                      ? [
                          {
                            label: { fa: "استحکام کششی تقریبی (MPa)", en: "Approx. UTS (MPa)" },
                            value: result.utsMpa.formatted,
                            unit: "MPa",
                            isCode: true,
                          },
                        ]
                      : []),
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-ink-muted">
              {t(MATERIALS_COPY.hardness.tableLabel)}
            </span>
            <SegmentedControl
              dataTestId="hardness-table-toggle"
              options={tableOptions}
              value={tableId}
              onChange={handleTableChange}
              ariaLabel={t(MATERIALS_COPY.hardness.tableLabel)}
              size="sm"
              gridClassName="grid-cols-1 sm:grid-cols-3"
              className="w-full"
            />
          </div>

          {tableId === "austenitic-stainless" ? (
            <div className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span>{renderBidiProse(t(MATERIALS_COPY.hardness.austeniticHbwNote), isRtl)}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-start">
            <div className="md:col-span-6">
              <UnitInput
                label={t(MATERIALS_COPY.hardness.inputLabel)}
                value={inputValue}
                onChange={(raw) => setInputValue(raw)}
                units={scaleOptions}
                selectedUnitId={fromScale}
                onUnitChange={(id) => setFromScale(id as HardnessScale)}
                inputTestId="hardness-input"
                selectTestId="hardness-scale-select"
                selectAriaLabel={t(MATERIALS_COPY.hardness.scaleLabel)}
                hasError={Boolean(errorMessage)}
              />
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-6">
              <span className="text-xs leading-4 font-medium text-ink-muted">
                {t(MATERIALS_COPY.hardness.validRange)}
              </span>
              <div className="flex h-[38px] items-center justify-between rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 text-xs">
                <span className="text-ink-subtle">ASTM E140</span>
                <TechValue className="font-semibold text-accent">
                  {domain ? `${domain.min} – ${domain.max} ${fromScale}` : "—"}
                </TechValue>
              </div>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="me-1 text-[11px] font-medium text-ink-muted">
              {t(MATERIALS_COPY.hardness.presetsLabel)}:
            </span>
            {PRESETS_BY_TABLE[tableId].map((preset) => {
              const isActive = fromScale === preset.scale && inputValue.trim() === preset.value;
              return (
                <button
                  key={`${tableId}-${preset.scale}-${preset.value}`}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setFromScale(preset.scale);
                    setInputValue(preset.value);
                  }}
                  className={`metra-transition metra-control-border rounded-[var(--radius-control)] px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                    isActive
                      ? "border-accent bg-accent text-accent-fg"
                      : "border-border bg-surface-recessed hover:border-accent hover:text-accent text-ink-muted"
                  }`.trim()}
                >
                  <TechValue>{`${preset.value} ${preset.scale}`}</TechValue>
                </button>
              );
            })}
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-danger bg-surface-recessed px-3 py-2 text-xs text-status-danger"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{renderBidiProse(errorMessage, isRtl)}</span>
            </div>
          ) : null}

          {/* Simultaneous Output Readouts */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <div data-testid="hardness-readout-HRC">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.hardness.readoutLabels.HRC)}
                value={result?.ok && result.hrc ? result.hrc.formatted : "—"}
                unit="HRC"
                status={result?.ok && !result.hrc ? "idle" : readoutStatus}
                caption={
                  result?.ok && !result.hrc
                    ? t(MATERIALS_COPY.hardness.notDefinedAtLevel)
                    : undefined
                }
                size="sm"
              />
            </div>
            <div data-testid="hardness-readout-HRB">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.hardness.readoutLabels.HRB)}
                value={result?.ok && result.hrb ? result.hrb.formatted : "—"}
                unit="HRB"
                status={result?.ok && !result.hrb ? "idle" : readoutStatus}
                caption={
                  result?.ok && !result.hrb
                    ? t(MATERIALS_COPY.hardness.notDefinedAtLevel)
                    : undefined
                }
                size="sm"
              />
            </div>
            <div data-testid="hardness-readout-HBW">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.hardness.readoutLabels.HBW)}
                value={result?.ok && result.hbw ? result.hbw.formatted : "—"}
                unit="HBW"
                status={result?.ok && !result.hbw ? "idle" : readoutStatus}
                caption={
                  result?.ok && !result.hbw
                    ? t(MATERIALS_COPY.hardness.notDefinedAtLevel)
                    : undefined
                }
                size="sm"
              />
            </div>
            <div data-testid="hardness-readout-HV">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.hardness.readoutLabels.HV)}
                value={result?.ok ? result.hv.formatted : "—"}
                unit="HV"
                status={readoutStatus}
                size="sm"
              />
            </div>
            <div data-testid="hardness-readout-utsMpa">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.hardness.readoutLabels.utsMpa)}
                value={result?.ok && result.utsMpa ? result.utsMpa.formatted : "—"}
                unit="MPa"
                status={result?.ok && !result.utsMpa ? "idle" : readoutStatus}
                caption={
                  result?.ok && !result.utsMpa
                    ? tableId === "austenitic-stainless"
                      ? t(MATERIALS_COPY.hardness.utsNotPublishedAustenitic)
                      : t(MATERIALS_COPY.hardness.notDefinedAtLevel)
                    : undefined
                }
                size="sm"
              />
            </div>
            <div data-testid="hardness-readout-utsKsi">
              <ReadoutDisplay
                label={t(MATERIALS_COPY.hardness.readoutLabels.utsKsi)}
                value={result?.ok && result.utsKsi ? result.utsKsi.formatted : "—"}
                unit="ksi"
                status={result?.ok && !result.utsKsi ? "idle" : readoutStatus}
                caption={
                  result?.ok && !result.utsKsi
                    ? tableId === "austenitic-stainless"
                      ? t(MATERIALS_COPY.hardness.utsNotPublishedAustenitic)
                      : t(MATERIALS_COPY.hardness.notDefinedAtLevel)
                    : undefined
                }
                size="sm"
              />
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Compact Reference Anchor Table */}
      <SurfaceCard code={tableCode} title={t(MATERIALS_COPY.hardness.tableTitle)}>
        <div className="max-h-[300px] overflow-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border bg-surface">
          <table className="w-full table-fixed border-collapse text-xs">
            <thead className="sticky top-0 z-10 bg-[var(--metra-table-head-bg)] shadow-[0_1px_0_var(--metra-border)] text-ink-muted">
              <tr>
                <th scope="col" className="px-3 py-2 text-center font-medium whitespace-nowrap">
                  <TechValue>HV</TechValue>
                </th>
                <th scope="col" className="px-3 py-2 text-center font-medium whitespace-nowrap">
                  <TechValue>HRC</TechValue>
                </th>
                <th scope="col" className="px-3 py-2 text-center font-medium whitespace-nowrap">
                  <TechValue>HRB</TechValue>
                </th>
                <th scope="col" className="px-3 py-2 text-center font-medium whitespace-nowrap">
                  <TechValue>HBW</TechValue>
                </th>
                {showUtsColumns ? (
                  <>
                    <th scope="col" className="px-3 py-2 text-center font-medium whitespace-nowrap">
                      <TechValue>UTS (MPa)</TechValue>
                    </th>
                    <th scope="col" className="px-3 py-2 text-center font-medium whitespace-nowrap">
                      <TechValue>UTS (ksi)</TechValue>
                    </th>
                  </>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {anchorRows.map((row) => (
                <tr key={row.hv} className="hover:bg-surface-elevated">
                  <td className="px-3 py-1.5 text-center whitespace-nowrap">
                    <TechValue className="font-semibold text-accent">{row.hv}</TechValue>
                  </td>
                  <td className="px-3 py-1.5 text-center whitespace-nowrap">
                    <TechValue>{row.hrc ?? "—"}</TechValue>
                  </td>
                  <td className="px-3 py-1.5 text-center whitespace-nowrap">
                    <TechValue>{row.hrb ?? "—"}</TechValue>
                  </td>
                  <td className="px-3 py-1.5 text-center whitespace-nowrap">
                    <TechValue>{row.hbw ?? "—"}</TechValue>
                  </td>
                  {showUtsColumns ? (
                    <>
                      <td className="px-3 py-1.5 text-center whitespace-nowrap">
                        <TechValue>{row.utsMpa ?? "—"}</TechValue>
                      </td>
                      <td className="px-3 py-1.5 text-center whitespace-nowrap">
                        <TechValue>{row.utsKsi ?? "—"}</TechValue>
                      </td>
                    </>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    </div>
  );
}
