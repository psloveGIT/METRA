import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { useUnitProfile } from "@core/units/UnitProfileProvider";
import { SaveToProjectButton } from "@core/workbench";
import { formatEngineering, normalizeNumericInput, tryDec } from "@metra/engineering-core";
import {
  calculateSaturatedSteam,
  STEAM_STANDARD_REF,
  type SteamLookupMode,
} from "@metra/engineering-core/mechanical";
import {
  API_598_CHECK_VALVE_NOTE,
  API_598_REF,
  API_598_TEST_PRESSURES,
  API_VALVE_DESIGN_REF,
  STEAM_REF,
  VALIDATED_API598_DURATIONS,
  VALIDATED_API598_LEAKAGE,
  VALIDATED_STEAM_ROWS,
  VALIDATED_VALVE_STANDARDS,
} from "@metra/standards-data/mechanical";
import { useMemo } from "react";
import { ValveCutawaySvg } from "./components/ValveCutawaySvg";
import { MECHANICAL_COPY } from "./copy";

export type SteamSubTab = "steam" | "valves";

export interface SteamValvesTabProps {
  readonly subTab: SteamSubTab;
  readonly onSubTabChange: (sub: SteamSubTab) => void;
  readonly steamMode: SteamLookupMode;
  readonly onSteamModeChange: (mode: SteamLookupMode) => void;
  readonly steamValue: string;
  readonly onSteamValueChange: (val: string) => void;
  readonly steamQuality: string;
  readonly onSteamQualityChange: (q: string) => void;
}

export function SteamValvesTab({
  subTab,
  onSubTabChange,
  steamMode,
  onSteamModeChange,
  steamValue,
  onSteamValueChange,
  steamQuality,
  onSteamQualityChange,
}: SteamValvesTabProps) {
  const { t, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();
  const isEmpty = steamValue.trim() === "";

  const steamResult = useMemo(() => {
    if (isEmpty) return null;
    return calculateSaturatedSteam(steamMode, steamValue, VALIDATED_STEAM_ROWS, steamQuality);
  }, [isEmpty, steamMode, steamValue, steamQuality]);

  const valueError =
    steamResult && !steamResult.ok && steamResult.valueError
      ? steamResult.valueError === "out-of-range"
        ? isRtl
          ? `مقدار خارج از بازه جدول بخار اشباع است (${steamResult.valueRangeLabel ?? steamResult.validRangeLabel}).`
          : `Value outside published saturated steam range (${steamResult.valueRangeLabel ?? steamResult.validRangeLabel}).`
        : t(MECHANICAL_COPY.invalidNumber)
      : undefined;

  const emptyModeQualityInvalid =
    isEmpty &&
    steamQuality.trim() !== "" &&
    (() => {
      const q = tryDec(normalizeNumericInput(steamQuality));
      return !q || q.lt(0) || q.gt(1);
    })();

  const qualityError =
    (steamResult && !steamResult.ok && steamResult.qualityError) || emptyModeQualityInvalid
      ? isRtl
        ? "خشکی بخار (x) باید بین 0 تا 1 باشد."
        : "Steam dryness fraction (x) must be between 0 and 1."
      : undefined;

  const handleSteamModeSwitch = (nextMode: SteamLookupMode) => {
    if (nextMode === steamMode) return;
    if (steamResult?.ok) {
      onSteamValueChange(
        nextMode === "temperature" ? steamResult.tempCFormatted : steamResult.pressureBarFormatted,
      );
    } else if (steamValue.trim() !== "") {
      onSteamValueChange(nextMode === "temperature" ? "179.89" : "10");
    }
    onSteamModeChange(nextMode);
  };

  const steamRows = useMemo(
    () => VALIDATED_STEAM_ROWS.map((r, i) => ({ id: `st-${i}`, ...r })),
    [],
  );

  const steamColumns = useMemo<readonly EngineeringTableColumn<(typeof steamRows)[number]>[]>(
    () => [
      {
        id: "p",
        header: "P (bar abs)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.pressureBar,
        render: (r) => <TechValue className="font-semibold text-accent">{r.pressureBar}</TechValue>,
      },
      {
        id: "t",
        header: "T (°C)",
        nowrap: true,
        align: "end",
        sortValue: (r) => r.tempC,
        render: (r) => <TechValue>{r.tempC}</TechValue>,
      },
      {
        id: "vg",
        header: "v_g (m³/kg)",
        nowrap: true,
        align: "end",
        render: (r) => <TechValue>{r.vgM3Kg}</TechValue>,
      },
      {
        id: "hf",
        header: "h_f (kJ/kg)",
        nowrap: true,
        align: "end",
        render: (r) => <TechValue>{r.hfKjKg}</TechValue>,
      },
      {
        id: "hg",
        header: "h_g (kJ/kg)",
        nowrap: true,
        align: "end",
        render: (r) => <TechValue>{r.hgKjKg}</TechValue>,
      },
      {
        id: "hfg",
        header: "h_fg (kJ/kg)",
        nowrap: true,
        align: "end",
        render: (r) => <TechValue>{r.hfgKjKg}</TechValue>,
      },
      {
        id: "sg",
        header: "s_g (kJ/(kg·K))",
        nowrap: true,
        align: "end",
        render: (r) => <TechValue>{r.sgKjKgK}</TechValue>,
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl<SteamSubTab>
        ariaLabel={isRtl ? "بخار اشباع و شیرآلات API" : "Steam and API Valves"}
        value={subTab}
        onChange={onSubTabChange}
        size="sm"
        fullWidth
        options={[
          { value: "steam", label: t(MECHANICAL_COPY.steamSubTabs.steam) },
          { value: "valves", label: t(MECHANICAL_COPY.steamSubTabs.valves) },
        ]}
      />

      {subTab === "steam" ? (
        <div className="flex flex-col gap-4">
          <SurfaceCard
            code="IAPWS-IF97"
            title={
              isRtl
                ? "محاسبه‌گر بخار اشباع (IAPWS-IF97 Region 4)"
                : "Saturated Steam Calculator (IAPWS-IF97 Region 4)"
            }
            subtitle={
              isRtl
                ? "معادلات دقیق P_sat / T_sat به همراه درون‌یابی محدود آنتالپی، آنتروپی و حجم ویژه"
                : "Exact P_sat / T_sat equations with strictly bounded property interpolation"
            }
            headerAction={
              <div className="flex flex-wrap items-center gap-2">
                <StandardBadge refData={STEAM_STANDARD_REF} />
                <SaveToProjectButton
                  dataTestId="save-calc-steam"
                  disabled={!steamResult?.ok}
                  buildPayload={() => {
                    if (!steamResult?.ok) return null;
                    return {
                      moduleId: "mechanical",
                      toolTitle: {
                        fa: "بخار اشباع IAPWS-IF97",
                        en: "Saturated Steam (IAPWS-IF97)",
                      },
                      route: `/mechanical?tab=steam&mode=${steamMode}&v=${encodeURIComponent(steamValue)}`,
                      standardRefs: [STEAM_STANDARD_REF],
                      inputs: [
                        {
                          label: { fa: "حالت ورودی", en: "Lookup Mode" },
                          value: steamMode,
                          isCode: true,
                        },
                        {
                          label: { fa: "مقدار ورودی", en: "Input" },
                          value: steamValue,
                          unit: steamMode === "pressure" ? "bar abs" : "°C",
                          isCode: true,
                        },
                        {
                          label: { fa: "خشکی (x)", en: "Dryness (x)" },
                          value: steamQuality || "1",
                          isCode: true,
                        },
                      ],
                      outputs: [
                        {
                          label: { fa: "T_sat", en: "T_sat" },
                          value: steamResult.tempCFormatted,
                          unit: "°C",
                          highlight: true,
                          isCode: true,
                        },
                        {
                          label: { fa: "P_sat", en: "P_sat" },
                          value: steamResult.pressureBarFormatted,
                          unit: "bar",
                          highlight: true,
                          isCode: true,
                        },
                        {
                          label: { fa: "h_mix", en: "Enthalpy h" },
                          value: steamResult.hMixFormatted,
                          unit: "kJ/kg",
                          isCode: true,
                        },
                        {
                          label: { fa: "h_fg", en: "Latent Heat h_fg" },
                          value: steamResult.hfgFormatted,
                          unit: "kJ/kg",
                          isCode: true,
                        },
                      ],
                    };
                  }}
                />
              </div>
            }
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <SegmentedControl<SteamLookupMode>
                dataTestId="steam-mode-toggle"
                ariaLabel={isRtl ? "حالت جستجو" : "Lookup mode"}
                value={steamMode}
                onChange={handleSteamModeSwitch}
                size="sm"
                options={[
                  {
                    value: "pressure",
                    label: isRtl ? "ورودی فشار (bar abs)" : "By Pressure (bar abs)",
                  },
                  { value: "temperature", label: isRtl ? "ورودی دما (°C)" : "By Temperature (°C)" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:items-start">
              <UnitInput
                label={
                  steamMode === "pressure"
                    ? isRtl
                      ? "فشار مطلق اشباع"
                      : "Saturation Pressure (abs)"
                    : isRtl
                      ? "دمای اشباع"
                      : "Saturation Temperature"
                }
                value={steamValue}
                onChange={(raw) => onSteamValueChange(raw)}
                unit={steamMode === "pressure" ? "bar" : "°C"}
                placeholder={steamMode === "pressure" ? "10" : "180"}
                inputTestId="steam-value-input"
                error={valueError}
              />
              <UnitInput
                label={isRtl ? "کسر خشکی بخار (x = 0 تا 1)" : "Dryness Fraction (x = 0 to 1)"}
                value={steamQuality}
                onChange={(raw) => onSteamQualityChange(raw)}
                placeholder="1"
                inputTestId="steam-quality-input"
                error={qualityError}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <ReadoutDisplay
                label={isRtl ? "دمای اشباع (T_sat)" : "Saturation Temperature (T_sat)"}
                value={steamResult?.ok ? steamResult.tempCFormatted : "—"}
                unit="°C"
                status={steamResult?.ok ? "nominal" : "idle"}
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "فشار اشباع (P_sat)" : "Saturation Pressure (P_sat)"}
                value={steamResult?.ok ? steamResult.pressureBarFormatted : "—"}
                unit="bar"
                status={steamResult?.ok ? "nominal" : "idle"}
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "آنتالپی مخلوط (h)" : "Enthalpy (h)"}
                value={steamResult?.ok ? steamResult.hMixFormatted : "—"}
                unit="kJ/kg"
                caption={
                  steamResult?.ok
                    ? `h_f=${steamResult.hfFormatted} • h_g=${steamResult.hgFormatted}`
                    : undefined
                }
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "گرمای نهان (h_fg)" : "Latent Heat (h_fg)"}
                value={steamResult?.ok ? steamResult.hfgFormatted : "—"}
                unit="kJ/kg"
                caption={
                  steamResult?.ok
                    ? `v_g=${steamResult.vgFormatted} m³/kg • s_g=${steamResult.sgFormatted} kJ/(kg·K)`
                    : undefined
                }
                size="sm"
              />
            </div>

            {steamResult?.ok && unitProfile !== "metric-bar" ? (
              <div
                data-testid="mech-unit-profile-cue"
                className="mt-3 rounded-[var(--radius-control)] metra-border border-accent/40 bg-accent-soft px-3 py-1.5 text-[11px] text-ink"
              >
                {renderBidiProse(
                  unitProfile === "si"
                    ? `SI: T_sat = ${formatEngineering(steamResult.tempC.plus("273.15"), { decimalPlaces: 2, trimTrailingZeros: true })} K · P_sat = ${formatEngineering(steamResult.pressureBar.times("100000"), { decimalPlaces: 0, trimTrailingZeros: true })} Pa`
                    : `US Imperial: T_sat = ${formatEngineering(steamResult.tempC.times("9").div("5").plus("32"), { decimalPlaces: 2, trimTrailingZeros: true })} °F · P_sat = ${formatEngineering(steamResult.pressureBar.times("14.503773773"), { decimalPlaces: 2, trimTrailingZeros: true })} psia`,
                  isRtl,
                )}
              </div>
            ) : null}
          </SurfaceCard>

          <SurfaceCard
            code="IF97 TBL"
            title={
              isRtl
                ? "جدول مرجع آب و بخار اشباع (0.01–370 °C)"
                : "Saturated Water & Steam Reference Table (0.01–370 °C)"
            }
          >
            <EngineeringTable
              rows={steamRows}
              columns={steamColumns}
              standardRef={STEAM_REF}
              searchPlaceholder={
                isRtl ? "فیلتر فشار یا دما..." : "Filter pressure or temperature..."
              }
              searchTextForRow={(r) => `${r.pressureBar} ${r.tempC}`}
            />
          </SurfaceCard>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <SurfaceCard
            code="API 598"
            title={
              isRtl
                ? "فشارهای تست و بازرسی شیرآلات (API 598)"
                : "Valve Inspection & Pressure Tests (API 598)"
            }
            headerAction={<StandardBadge refData={API_598_REF} />}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {API_598_TEST_PRESSURES.map((tp) => (
                <div key={tp.id} className="metra-readout flex flex-col gap-1 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-readout-ink">
                      {renderBidiProse(isRtl ? tp.testFa : tp.testEn, isRtl)}
                    </span>
                    <TechValue className="text-xs font-bold text-accent">{tp.formula}</TechValue>
                  </div>
                  <p className="text-[11px] text-readout-muted">
                    {renderBidiProse(isRtl ? tp.mediumFa : tp.mediumEn, isRtl)}
                  </p>
                  <p className="text-[11px] text-readout-subtle border-t border-border pt-1">
                    {renderBidiProse(isRtl ? tp.limitFa : tp.limitEn, isRtl)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div
                data-testid="api598-table4-card"
                className="overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3.5"
              >
                <p className="mb-2 text-xs font-semibold text-ink">
                  {renderBidiProse(
                    isRtl
                      ? "حداقل مدت زمان تست (API 598 جدول ۴)"
                      : "Minimum Test Durations (API 598 Table 4)",
                    isRtl,
                  )}
                </p>
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-ink-muted">
                      <th className="py-1.5 text-start">{isRtl ? "سایز شیر" : "Valve Size"}</th>
                      <th className="py-1.5 text-end">{isRtl ? "بدنه (s)" : "Shell (s)"}</th>
                      <th className="py-1.5 text-end">{isRtl ? "بستن (s)" : "Closure (s)"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {VALIDATED_API598_DURATIONS.map((row) => (
                      <tr key={row.dnMin} className="border-b border-border/60 last:border-b-0">
                        <td className="py-1.5">
                          <TechValue>{t(row.sizeRange)}</TechValue>
                        </td>
                        <td className="py-1.5 text-end">
                          <TechValue>{row.shellSeconds}</TechValue>
                        </td>
                        <td className="py-1.5 text-end">
                          <TechValue>{row.closureSeconds}</TechValue>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                data-testid="api598-table5-card"
                className="overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3.5"
              >
                <p className="mb-2 text-xs font-semibold text-ink">
                  {renderBidiProse(
                    isRtl
                      ? "حد مجاز نشتی سیت (API 598 جدول ۵)"
                      : "Allowable Seat Leakage (API 598 Table 5)",
                    isRtl,
                  )}
                </p>
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-ink-muted">
                      <th className="py-1.5 text-start">{isRtl ? "سایز شیر" : "Valve Size"}</th>
                      <th className="py-1.5 text-end">{isRtl ? "نرم" : "Resilient"}</th>
                      <th className="py-1.5 text-end">
                        {isRtl ? "فلزی (قطره/دقیقه)" : "Metal (drops/min)"}
                      </th>
                      <th className="py-1.5 text-end">
                        {isRtl ? "فلزی (حباب/دقیقه)" : "Metal (bubbles/min)"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {VALIDATED_API598_LEAKAGE.map((row) => {
                      const renderMetalCell = (raw: string) => {
                        if (raw === "0 (non-check)") {
                          return isRtl ? (
                            <span className="text-ink">
                              {renderBidiProse("۰ (بدون نشت؛ غیر یک‌طرفه)", isRtl)}
                            </span>
                          ) : (
                            <TechValue>0 (no-leak, non-check)</TechValue>
                          );
                        }
                        return <TechValue>{raw}</TechValue>;
                      };
                      return (
                        <tr
                          key={row.sizeRange.en}
                          className="border-b border-border/60 last:border-b-0"
                        >
                          <td className="py-1.5">
                            <TechValue>{t(row.sizeRange)}</TechValue>
                          </td>
                          <td className="py-1.5 text-end">
                            {row.resilientLiquidDrops === 0 ? (
                              isRtl ? (
                                <span className="text-ink">
                                  {renderBidiProse("۰ (بدون نشت)", isRtl)}
                                </span>
                              ) : (
                                <TechValue>0 (no-leak)</TechValue>
                              )
                            ) : (
                              <TechValue>{row.resilientLiquidDrops}</TechValue>
                            )}
                          </td>
                          <td className="py-1.5 text-end">
                            {renderMetalCell(row.metalLiquidDropsPerMin)}
                          </td>
                          <td className="py-1.5 text-end">
                            {renderMetalCell(row.metalGasBubblesPerMin)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-subtle">
                  {renderBidiProse(t(API_598_CHECK_VALVE_NOTE), isRtl)}
                </p>
              </div>
            </div>
          </SurfaceCard>

          <ValveCutawaySvg />

          <SurfaceCard
            code="API 600–609"
            title={
              isRtl
                ? "ماتریس استانداردهای ساخت شیرآلات صنعتی"
                : "Industrial Steel Valve Standards Matrix"
            }
            headerAction={<StandardBadge refData={API_VALVE_DESIGN_REF} />}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
              {VALIDATED_VALVE_STANDARDS.map((v, idx) => (
                <div
                  key={v.id}
                  className={`metra-readout flex flex-col gap-1 p-3 ${
                    idx < 3 ? "lg:col-span-2" : "lg:col-span-3"
                  }`.trim()}
                >
                  <div className="text-start">
                    <TechValue className="text-sm font-bold text-accent">{v.standard}</TechValue>
                  </div>
                  <p className="text-xs font-medium text-readout-ink">
                    {renderBidiProse(t(v.valveType), isRtl)}
                  </p>
                  <p className="text-[11px] text-readout-muted">
                    <TechValue>{v.sizeRange}</TechValue> •{" "}
                    <TechValue>{v.pressureClasses}</TechValue>
                  </p>
                  <p className="text-[11px] text-readout-subtle border-t border-border pt-1">
                    {renderBidiProse(t(v.application), isRtl)}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
