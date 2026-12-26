import { useI18n } from "@core/i18n/useI18n";
import {
  ReadoutDisplay,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import { toLatinDigits } from "@metra/engineering-core";
import {
  calculateIso286Fit,
  HOLE_ZONES,
  type HoleZone,
  ISO286_FIT_PRESETS,
  ISO286_STANDARD_REF,
  SHAFT_ZONES,
  type ShaftZone,
} from "@metra/engineering-core/mechanical";
import { useMemo } from "react";
import { MECHANICAL_COPY } from "./copy";
import { Iso286DiagramSvg } from "./Iso286DiagramSvg";

export interface Iso286FitsTabProps {
  readonly diameterInput: string;
  readonly onDiameterChange: (raw: string) => void;
  readonly holeZone: HoleZone;
  readonly onHoleZoneChange: (zone: HoleZone) => void;
  readonly shaftZone: ShaftZone;
  readonly onShaftZoneChange: (zone: ShaftZone) => void;
}

export function Iso286FitsTab({
  diameterInput,
  onDiameterChange,
  holeZone,
  onHoleZoneChange,
  shaftZone,
  onShaftZoneChange,
}: Iso286FitsTabProps) {
  const { t, isRtl } = useI18n();
  const isEmpty = diameterInput.trim() === "";

  const result = useMemo(() => {
    if (isEmpty) return null;
    return calculateIso286Fit(diameterInput, holeZone, shaftZone);
  }, [isEmpty, diameterInput, holeZone, shaftZone]);

  const errorMessage =
    result && !result.ok
      ? result.error === "out-of-range"
        ? isRtl
          ? `قطر اسمی خارج از بازه مجاز ISO 286 است (${result.validRangeLabel}).`
          : `Nominal diameter is outside ISO 286 valid range (${result.validRangeLabel}).`
        : t(MECHANICAL_COPY.invalidNumber)
      : undefined;

  const statusTone = result?.ok
    ? result.classification === "clearance"
      ? "nominal"
      : result.classification === "interference"
        ? "limit"
        : "warning"
    : "idle";

  return (
    <div className="flex flex-col gap-4">
      <SurfaceCard
        code="ISO 286"
        title={
          isRtl
            ? "محاسبه‌گر انطباقات و تلرانس‌های سوراخ و شفت (ISO 286-1/2)"
            : "Shaft & Hole Limits and Fits Calculator (ISO 286-1/2)"
        }
        subtitle={
          isRtl
            ? "بازه معتبر استاندارد: قطر اسمی بزرگ‌تر از 1 تا 500 mm بدون برون‌یابی"
            : "Valid published range: nominal diameter > 1 to 500 mm (zero extrapolation)"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={ISO286_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-iso286"
              disabled={!result?.ok}
              buildPayload={() => {
                if (!result?.ok) return null;
                const cleanDia = toLatinDigits(diameterInput.trim());
                return {
                  moduleId: "mechanical",
                  toolTitle: {
                    fa: `انطباق ISO 286 — Ø${cleanDia} ${holeZone}/${shaftZone}`,
                    en: `ISO 286 Fit — Ø${cleanDia} ${holeZone}/${shaftZone}`,
                  },
                  route: `/mechanical?tab=iso286&d=${encodeURIComponent(cleanDia)}&hole=${holeZone}&shaft=${shaftZone}`,
                  standardRefs: [ISO286_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "قطر اسمی", en: "Nominal Diameter" },
                      value: diameterInput,
                      unit: "mm",
                      isCode: true,
                    },
                    {
                      label: { fa: "سوراخ / شفت", en: "Hole / Shaft" },
                      value: `${result.hole.zone}/${result.shaft.zone}`,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "سوراخ (ES / EI)", en: "Hole (ES / EI)" },
                      value: `${result.hole.upperUmFormatted} / ${result.hole.lowerUmFormatted}`,
                      unit: "µm",
                      isCode: true,
                    },
                    {
                      label: { fa: "شفت (es / ei)", en: "Shaft (es / ei)" },
                      value: `${result.shaft.upperUmFormatted} / ${result.shaft.lowerUmFormatted}`,
                      unit: "µm",
                      isCode: true,
                    },
                    {
                      label: { fa: "حداقل / حداکثر لقی", en: "Min / Max Clearance" },
                      value: `${result.minClearanceFormatted} / ${result.maxClearanceFormatted}`,
                      unit: "µm",
                      highlight: true,
                      isCode: true,
                    },
                  ],
                  verdict: {
                    status: statusTone,
                    label: MECHANICAL_COPY.classification[result.classification],
                  },
                };
              }}
            />
          </div>
        }
      >
        {/* Quick Fit Presets */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          {ISO286_FIT_PRESETS.map((preset) => {
            const active = preset.hole === holeZone && preset.shaft === shaftZone;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`iso286-preset-${preset.id}`}
                onClick={() => {
                  onHoleZoneChange(preset.hole);
                  onShaftZoneChange(preset.shaft);
                }}
                className={`metra-control-border rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-medium metra-transition ${
                  active
                    ? "bg-accent text-accent-fg border-accent"
                    : "bg-surface-recessed text-ink border-border hover:border-border-strong"
                }`}
              >
                <TechValue>{preset.label}</TechValue>
              </button>
            );
          })}
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:items-start">
          <UnitInput
            label={isRtl ? "قطر اسمی (Nominal Ø)" : "Nominal Diameter (Ø)"}
            value={diameterInput}
            onChange={(raw) => onDiameterChange(raw)}
            unit="mm"
            placeholder="50"
            inputTestId="iso286-diameter-input"
            error={errorMessage}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="iso286-hole-select" className="text-xs font-medium text-ink-muted">
              {isRtl ? "ناحیه تلرانس سوراخ (Hole Zone)" : "Hole Tolerance Zone"}
            </label>
            <select
              id="iso286-hole-select"
              data-testid="iso286-hole-select"
              value={holeZone}
              onChange={(e) => onHoleZoneChange(e.target.value as HoleZone)}
              className="metra-control-border border-border bg-surface text-ink h-10 rounded-[var(--radius-control)] px-3 text-sm font-mono focus:border-accent focus:outline-none"
            >
              {HOLE_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="iso286-shaft-select" className="text-xs font-medium text-ink-muted">
              {isRtl ? "ناحیه تلرانس شفت (Shaft Zone)" : "Shaft Tolerance Zone"}
            </label>
            <select
              id="iso286-shaft-select"
              data-testid="iso286-shaft-select"
              value={shaftZone}
              onChange={(e) => onShaftZoneChange(e.target.value as ShaftZone)}
              className="metra-control-border border-border bg-surface text-ink h-10 rounded-[var(--radius-control)] px-3 text-sm font-mono focus:border-accent focus:outline-none"
            >
              {SHAFT_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Readout Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ReadoutDisplay
            label={isRtl ? "نوع انطباق (Fit Type)" : "Fit Classification"}
            value={result?.ok ? `${result.hole.zone}/${result.shaft.zone}` : "—"}
            caption={
              result?.ok
                ? `${t(MECHANICAL_COPY.classification[result.classification])} • ${result.stepLabel}`
                : t(MECHANICAL_COPY.emptyHint)
            }
            status={statusTone}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "حداقل / حداکثر لقی (یا تداخل)" : "Min / Max Clearance"}
            value={
              result?.ok ? `${result.minClearanceFormatted} / ${result.maxClearanceFormatted}` : "—"
            }
            unit="µm"
            caption={
              result?.ok
                ? isRtl
                  ? "مقدار منفی به معنی تداخل (Interference) است"
                  : "Negative value indicates interference"
                : undefined
            }
            status={statusTone}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? `سوراخ ${holeZone} (ES / EI)` : `Hole ${holeZone} (ES / EI)`}
            value={
              result?.ok ? `${result.hole.upperUmFormatted} / ${result.hole.lowerUmFormatted}` : "—"
            }
            unit="µm"
            caption={
              result?.ok
                ? `${result.hole.minMmFormatted} – ${result.hole.maxMmFormatted} mm (IT=${result.hole.toleranceUmFormatted} µm)`
                : undefined
            }
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? `شفت ${shaftZone} (es / ei)` : `Shaft ${shaftZone} (es / ei)`}
            value={
              result?.ok
                ? `${result.shaft.upperUmFormatted} / ${result.shaft.lowerUmFormatted}`
                : "—"
            }
            unit="µm"
            caption={
              result?.ok
                ? `${result.shaft.minMmFormatted} – ${result.shaft.maxMmFormatted} mm (IT=${result.shaft.toleranceUmFormatted} µm)`
                : undefined
            }
            size="sm"
          />
        </div>

        {/* Live SVG Tolerance Zone Diagram */}
        {result?.ok ? (
          <div className="mt-4 flex flex-col gap-2">
            <p className="text-xs font-medium text-ink-muted">
              {renderBidiProse(
                isRtl
                  ? "دیاگرام مقیاس‌شده ناحیه تلرانس نسبت به خط صفر (Zero Line)"
                  : "Scaled tolerance zone diagram relative to the Zero Line",
                isRtl,
              )}
            </p>
            <Iso286DiagramSvg fit={result} />
          </div>
        ) : null}
      </SurfaceCard>
    </div>
  );
}
