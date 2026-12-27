import { useI18n } from "@core/i18n/useI18n";
import {
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  ASTM_D4414_REF,
  COATINGS_CALC_REF,
  calculateDewPoint,
  calculateFilmThickness,
  DEW_POINT_STANDARD_REF,
  type FilmThicknessMode,
} from "@metra/engineering-core/coatings";
import { useMemo } from "react";
import { DewPointEnvelopeSvg } from "./components/DewPointEnvelopeSvg";
import { COATINGS_COPY } from "./copy";

export interface DftFormState {
  readonly mode: FilmThicknessMode;
  readonly thicknessUm: string;
  readonly volumeSolidsPct: string;
  readonly thinnerPct: string;
  readonly areaM2: string;
  readonly lossPct: string;
  readonly airTempC: string;
  readonly rhPct: string;
  readonly steelTempC: string;
}

export interface DftDewPointTabProps {
  readonly form: DftFormState;
  readonly onChange: (patch: Partial<DftFormState>) => void;
}

export function DftDewPointTab({ form, onChange }: DftDewPointTabProps) {
  const { t, isRtl } = useI18n();
  const errs = COATINGS_COPY.errors;

  const filmCalc = useMemo(() => {
    if (form.thicknessUm.trim() === "" || form.volumeSolidsPct.trim() === "") {
      return { idle: true as const };
    }
    const res = calculateFilmThickness({
      mode: form.mode,
      thicknessUm: form.thicknessUm,
      volumeSolidsPct: form.volumeSolidsPct,
      thinnerPct: form.thinnerPct,
      areaM2: form.areaM2,
      lossPct: form.lossPct,
    });
    return { idle: false as const, res };
  }, [
    form.mode,
    form.thicknessUm,
    form.volumeSolidsPct,
    form.thinnerPct,
    form.areaM2,
    form.lossPct,
  ]);

  const dewCalc = useMemo(() => {
    if (form.airTempC.trim() === "" || form.rhPct.trim() === "" || form.steelTempC.trim() === "") {
      return { idle: true as const };
    }
    const res = calculateDewPoint({
      airTempC: form.airTempC,
      relativeHumidityPct: form.rhPct,
      steelTempC: form.steelTempC,
    });
    return { idle: false as const, res };
  }, [form.airTempC, form.rhPct, form.steelTempC]);

  const filmErrField = !filmCalc.idle && !filmCalc.res.ok ? filmCalc.res.field : undefined;
  const filmErrMsg =
    !filmCalc.idle && !filmCalc.res.ok
      ? filmCalc.res.error === "out-of-range"
        ? `${t(errs.outOfRange)} ${filmCalc.res.validRangeLabel ?? ""}`
        : filmCalc.res.error === "must-be-positive"
          ? t(errs.mustBePositive)
          : t(errs.invalidNumber)
      : undefined;

  const dewErrField = !dewCalc.idle && !dewCalc.res.ok ? dewCalc.res.field : undefined;
  const dewErrMsg =
    !dewCalc.idle && !dewCalc.res.ok
      ? dewCalc.res.error === "out-of-range"
        ? `${t(errs.outOfRange)} ${dewCalc.res.validRangeLabel ?? ""}`
        : t(errs.invalidNumber)
      : undefined;

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="ISO 2808"
        title={
          isRtl
            ? "محاسبه‌گر ضخامت فیلم (DFT ↔ WFT) و برآورد مصرف رنگ"
            : "DFT ↔ WFT Thickness & Paint Consumption"
        }
        subtitle={
          isRtl
            ? "فرمول دقیق: WFT = DFT × (100 + T) / VS و PSR = ((VS × 10) / DFT) × (1 − Loss/100)"
            : "Exact formulas: WFT = DFT × (100 + T) / VS & PSR = ((VS × 10) / DFT) × (1 − Loss/100)"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={COATINGS_CALC_REF} />
            <StandardBadge refData={ASTM_D4414_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-dft"
              disabled={filmCalc.idle || !filmCalc.res.ok}
              buildPayload={() => {
                if (filmCalc.idle || !filmCalc.res.ok) return null;
                return {
                  moduleId: "coatings",
                  toolTitle: {
                    fa: "محاسبه DFT/WFT و مصرف رنگ (ISO 2808)",
                    en: "DFT/WFT & Paint Consumption (ISO 2808)",
                  },
                  route: "/coatings?tab=dft",
                  standardRefs: [COATINGS_CALC_REF, ASTM_D4414_REF],
                  inputs: [
                    {
                      label: { fa: "ورودی", en: "Thickness" },
                      value: form.thicknessUm,
                      unit: "µm",
                      isCode: true,
                    },
                    {
                      label: { fa: "جامدات حجمی (VS)", en: "Volume Solids" },
                      value: form.volumeSolidsPct,
                      unit: "%",
                      isCode: true,
                    },
                    ...(form.areaM2.trim()
                      ? [
                          {
                            label: { fa: "مساحت", en: "Area" },
                            value: form.areaM2,
                            unit: "m²",
                            isCode: true,
                          },
                        ]
                      : []),
                  ],
                  outputs: [
                    {
                      label: { fa: "DFT", en: "DFT" },
                      value: filmCalc.res.dftFormatted,
                      unit: "µm",
                      highlight: form.mode === "wft-to-dft",
                      isCode: true,
                    },
                    {
                      label: { fa: "WFT", en: "WFT" },
                      value: filmCalc.res.wftFormatted,
                      unit: "µm",
                      highlight: form.mode === "dft-to-wft",
                      isCode: true,
                    },
                    {
                      label: { fa: "حجم رنگ خالص (V_paint)", en: "Base Paint (V_paint)" },
                      value: filmCalc.res.paintVolumeFormatted ?? "—",
                      unit: filmCalc.res.paintVolumeFormatted ? "L" : undefined,
                      highlight: true,
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="mb-4 max-w-sm">
          <SegmentedControl
            ariaLabel={isRtl ? "جهت تبدیل" : "Conversion Direction"}
            size="sm"
            fullWidth
            value={form.mode}
            onChange={(v) => onChange({ mode: v })}
            options={[
              { value: "dft-to-wft", label: "DFT → WFT" },
              { value: "wft-to-dft", label: "WFT → DFT" },
            ]}
            dataTestId="dft-mode-toggle"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <UnitInput
            inputTestId="dft-thickness-input"
            label={
              form.mode === "dft-to-wft"
                ? isRtl
                  ? "ضخامت خشک (DFT)"
                  : "Dry Film Thickness (DFT)"
                : isRtl
                  ? "ضخامت تر (WFT)"
                  : "Wet Film Thickness (WFT)"
            }
            unit="µm"
            value={form.thicknessUm}
            onChange={(v) => onChange({ thicknessUm: v })}
            error={filmErrField === "thickness" ? filmErrMsg : undefined}
            placeholder="100"
          />
          <UnitInput
            inputTestId="dft-vs-input"
            label={isRtl ? "جامدات حجمی (VS)" : "Volume Solids (VS)"}
            unit="%"
            value={form.volumeSolidsPct}
            onChange={(v) => onChange({ volumeSolidsPct: v })}
            error={filmErrField === "volumeSolids" ? filmErrMsg : undefined}
            placeholder="60"
          />
          <UnitInput
            inputTestId="dft-thinner-input"
            label={isRtl ? "تینر افزودنی (T)" : "Thinner Addition (T)"}
            unit="%"
            value={form.thinnerPct}
            onChange={(v) => onChange({ thinnerPct: v })}
            error={filmErrField === "thinner" ? filmErrMsg : undefined}
            placeholder="0"
          />
          <UnitInput
            inputTestId="dft-loss-input"
            label={isRtl ? "ضریب اتلاف (%)" : "Loss Factor (%)"}
            unit="%"
            value={form.lossPct}
            onChange={(v) => onChange({ lossPct: v })}
            error={filmErrField === "loss" ? filmErrMsg : undefined}
            placeholder="30"
          />
          <UnitInput
            inputTestId="dft-area-input"
            label={isRtl ? "مساحت سطح (A)" : "Surface Area (A)"}
            unit="m²"
            value={form.areaM2}
            onChange={(v) => onChange({ areaM2: v })}
            error={filmErrField === "area" ? filmErrMsg : undefined}
            placeholder="420"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 items-stretch">
          <ReadoutDisplay
            className="h-full"
            label={
              form.mode === "dft-to-wft"
                ? isRtl
                  ? "ضخامت تر (WFT)"
                  : "Wet Film Thickness (WFT)"
                : isRtl
                  ? "ضخامت خشک (DFT)"
                  : "Dry Film Thickness (DFT)"
            }
            value={
              !filmCalc.idle && filmCalc.res.ok
                ? form.mode === "dft-to-wft"
                  ? filmCalc.res.wftFormatted
                  : filmCalc.res.dftFormatted
                : "—"
            }
            unit="µm"
            status={!filmCalc.idle && filmCalc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="dft-readout-wft"
          />
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "پوشش‌دهی تئوری (TSR)" : "Theoretical (TSR)"}
            value={!filmCalc.idle && filmCalc.res.ok ? filmCalc.res.tsrFormatted : "—"}
            unit="m²/L"
            status={!filmCalc.idle && filmCalc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="dft-readout-tsr"
          />
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "پوشش‌دهی عملی (PSR)" : "Practical (PSR)"}
            value={!filmCalc.idle && filmCalc.res.ok ? filmCalc.res.psrFormatted : "—"}
            unit="m²/L"
            status={!filmCalc.idle && filmCalc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="dft-readout-psr"
          />
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "حجم رنگ خالص (V_paint)" : "Base Paint (V_paint)"}
            value={
              !filmCalc.idle && filmCalc.res.ok && filmCalc.res.paintVolumeFormatted
                ? filmCalc.res.paintVolumeFormatted
                : "—"
            }
            unit="L"
            status={
              !filmCalc.idle && filmCalc.res.ok && filmCalc.res.paintVolumeFormatted
                ? "nominal"
                : "idle"
            }
            size="sm"
            dataTestId="dft-readout-paint"
          />
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "حجم تینر (V_thinner)" : "Thinner (V_thinner)"}
            value={
              !filmCalc.idle && filmCalc.res.ok && filmCalc.res.thinnerVolumeFormatted
                ? filmCalc.res.thinnerVolumeFormatted
                : "—"
            }
            unit="L"
            status={
              !filmCalc.idle && filmCalc.res.ok && filmCalc.res.thinnerVolumeFormatted
                ? "nominal"
                : "idle"
            }
            size="sm"
          />
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "حجم کل مخلوط (V_mixed)" : "Mixed Total (V_mixed)"}
            value={
              !filmCalc.idle && filmCalc.res.ok && filmCalc.res.mixedVolumeFormatted
                ? filmCalc.res.mixedVolumeFormatted
                : "—"
            }
            unit="L"
            status={
              !filmCalc.idle && filmCalc.res.ok && filmCalc.res.mixedVolumeFormatted
                ? "nominal"
                : "idle"
            }
            size="sm"
            dataTestId="dft-readout-mixed"
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="ISO 8502-4"
        title={
          isRtl
            ? "محاسبه‌گر نقطه شبنم و حاشیه دمای فولاد (ISO 8502-4)"
            : "Dew Point & Steel Margin Check (ISO 8502-4)"
        }
        subtitle={
          isRtl
            ? "شرط مجاز رنگ‌آمیزی: ΔT = T_steel − T_dew ≥ 3.0 °C و RH ≤ 85% (معادله مگنوس)"
            : "Coating criterion: ΔT = T_steel − T_dew ≥ 3.0 °C and RH ≤ 85% (Magnus-Tetens)"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={DEW_POINT_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-dew"
              disabled={dewCalc.idle || !dewCalc.res.ok}
              buildPayload={() => {
                if (dewCalc.idle || !dewCalc.res.ok) return null;
                return {
                  moduleId: "coatings",
                  toolTitle: {
                    fa: "کنترل نقطه شبنم (ISO 8502-4)",
                    en: "Dew Point Check (ISO 8502-4)",
                  },
                  route: "/coatings?tab=dft",
                  standardRefs: [DEW_POINT_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "دمای هوا (T_air)", en: "Air Temp (T_air)" },
                      value: form.airTempC,
                      unit: "°C",
                      isCode: true,
                    },
                    {
                      label: { fa: "رطوبت نسبی (RH)", en: "RH" },
                      value: form.rhPct,
                      unit: "%",
                      isCode: true,
                    },
                    {
                      label: { fa: "دمای فولاد (T_steel)", en: "Steel Temp (T_steel)" },
                      value: form.steelTempC,
                      unit: "°C",
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "نقطه شبنم (T_dew)", en: "Dew Point (T_dew)" },
                      value: dewCalc.res.dewPointFormatted,
                      unit: "°C",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "حاشیه ایمنی (ΔT)", en: "Safety Margin (ΔT)" },
                      value: dewCalc.res.marginFormatted,
                      unit: "°C",
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict: {
                    status: dewCalc.res.tone,
                    label: COATINGS_COPY.dewVerdicts[dewCalc.res.reason],
                  },
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UnitInput
            inputTestId="dew-air-input"
            label={isRtl ? "دمای هوا (T_air)" : "Air Temp (T_air)"}
            unit="°C"
            value={form.airTempC}
            onChange={(v) => onChange({ airTempC: v })}
            error={dewErrField === "airTemp" ? dewErrMsg : undefined}
            placeholder="25"
          />
          <UnitInput
            inputTestId="dew-rh-input"
            label={isRtl ? "رطوبت نسبی (RH)" : "Relative Humidity (RH)"}
            unit="%"
            value={form.rhPct}
            onChange={(v) => onChange({ rhPct: v })}
            error={dewErrField === "rh" ? dewErrMsg : undefined}
            placeholder="60"
          />
          <UnitInput
            inputTestId="dew-steel-input"
            label={isRtl ? "دمای سطح فولاد (T_steel)" : "Steel Temp (T_steel)"}
            unit="°C"
            value={form.steelTempC}
            onChange={(v) => onChange({ steelTempC: v })}
            error={dewErrField === "steelTemp" ? dewErrMsg : undefined}
            placeholder="22"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 items-stretch">
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "نقطه شبنم (T_dew)" : "Dew Point (T_dew)"}
            value={!dewCalc.idle && dewCalc.res.ok ? dewCalc.res.dewPointFormatted : "—"}
            unit="°C"
            status={!dewCalc.idle && dewCalc.res.ok ? dewCalc.res.tone : "idle"}
            size="sm"
            dataTestId="dew-readout-dp"
          />
          <ReadoutDisplay
            className="h-full"
            label={isRtl ? "حاشیه ایمنی (ΔT)" : "Margin (ΔT)"}
            value={!dewCalc.idle && dewCalc.res.ok ? dewCalc.res.marginFormatted : "—"}
            unit="°C"
            status={!dewCalc.idle && dewCalc.res.ok ? dewCalc.res.tone : "idle"}
            size="sm"
            dataTestId="dew-readout-margin"
          />
          <div
            className="h-full flex flex-col justify-between gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3.5 py-2.5"
            data-testid="dew-verdict-badge"
          >
            <span className="text-[11px] font-medium text-ink-muted">
              {isRtl ? "وضعیت رنگ‌آمیزی" : "Coating Verdict"}
            </span>
            {!dewCalc.idle && dewCalc.res.ok ? (
              <MicroLedStatus
                status={dewCalc.res.tone}
                textClassName="text-xs font-semibold text-ink"
                label={t(COATINGS_COPY.dewVerdicts[dewCalc.res.reason])}
              />
            ) : (
              <MicroLedStatus
                status="idle"
                textClassName="text-xs font-medium text-ink-muted"
                label={isRtl ? "ورودی‌ها را وارد کنید" : "Enter T_air, RH, and T_steel"}
              />
            )}
            <span className="text-[10px] text-ink-subtle">
              {renderBidiProse(
                isRtl ? "معیار: ΔT ≥ 3.0 °C و RH ≤ 85%" : "Criterion: ΔT ≥ 3.0 °C & RH ≤ 85%",
                isRtl,
              )}
            </span>
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-subtle">
          {renderBidiProse(
            isRtl
              ? "ضرایب مگنوس استفاده‌شده: a = 17.625 و b = 243.04 °C. قبل از شروع سندبلاست یا اعمال هر لایه رنگ، دما را دوباره در نقاط سایه سازه اندازه بگیرید."
              : "Magnus constants: a = 17.625, b = 243.04 °C. Re-verify steel temperature in shaded zones before blasting or applying each coat.",
            isRtl,
          )}
        </p>

        {!dewCalc.idle && dewCalc.res.ok ? (
          <DewPointEnvelopeSvg
            airTempC={form.airTempC}
            rhPct={form.rhPct}
            steelTempC={form.steelTempC}
          />
        ) : null}
      </SurfaceCard>
    </div>
  );
}
