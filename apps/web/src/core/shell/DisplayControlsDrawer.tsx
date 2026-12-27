import { useI18n } from "@core/i18n/useI18n";
import { useTheme } from "@core/theme/ThemeProvider";
import { type ColorMode, STYLE_META, VALID_STYLES, type VisualStyle } from "@core/theme/types";
import { renderBidiProse, SegmentedControl, SlideDrawer, TechValue } from "@core/ui";
import { UNIT_PROFILE_META, type UnitProfile } from "@core/units/UnitProfileProvider";
import { type Locale, toPersianDigits } from "@metra/engineering-core";
import { Check, Eye, Moon, RotateCcw, Sparkles, Sun, SunMedium } from "lucide-react";

export function DisplayControlsDrawer() {
  const {
    prefs,
    effectiveEyeCare,
    displayControlsOpen,
    setDisplayControlsOpen,
    setStyle,
    setMode,
    toggleContrast,
    setGlassEnabled,
    setGlassIntensity,
    setEyeCareIntensity,
    setEyeCareAutoSchedule,
    setLocale,
    setUnitProfile,
    resetPreferences,
  } = useTheme();
  const { t, dict, isRtl } = useI18n();
  const isOutdoor = prefs.contrast === "outdoor";

  const modeOptions: readonly { value: ColorMode; label: string; icon: React.ReactNode }[] = [
    { value: "dark", label: t(dict.display.dark), icon: <Moon className="h-3.5 w-3.5" /> },
    { value: "light", label: t(dict.display.light), icon: <Sun className="h-3.5 w-3.5" /> },
  ];

  const langOptions: readonly {
    value: Locale;
    label: string;
    allowNativeScript?: boolean;
  }[] = [
    { value: "fa", label: t(dict.display.langFaLabel), allowNativeScript: true },
    { value: "en", label: t(dict.display.langEnLabel) },
  ];

  const formatPct = (val: number): string =>
    isRtl ? `${toPersianDigits(String(val))}٪` : `${val}%`;

  return (
    <SlideDrawer
      open={displayControlsOpen}
      onClose={() => setDisplayControlsOpen(false)}
      title={t(dict.display.title)}
      subtitle={t(dict.display.subtitle)}
      side="end"
      widthClass="w-full max-w-md"
      footer={
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={resetPreferences}
            className="metra-transition metra-control-border border-border bg-surface hover:border-border-strong text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(dict.display.resetDefaults)}</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* 4 Signature Visual Styles */}
        <section aria-label={t(dict.display.signatureStyle)}>
          <h3 className="mb-2 text-xs font-semibold text-ink-muted">
            {t(dict.display.signatureStyle)}
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {VALID_STYLES.map((styleId: VisualStyle) => {
              const descriptor = STYLE_META[styleId];
              const swatch = prefs.mode === "dark" ? descriptor.dark : descriptor.light;
              const selected = prefs.style === styleId;

              return (
                <button
                  key={styleId}
                  type="button"
                  data-testid={`style-option-${styleId}`}
                  aria-pressed={selected}
                  onClick={() => setStyle(styleId)}
                  className={`metra-transition metra-control-border flex flex-col justify-between rounded-[var(--radius-card)] p-2.5 text-start cursor-pointer ${
                    selected
                      ? "border-accent bg-accent-soft"
                      : "border-border bg-surface hover:border-border-strong"
                  }`.trim()}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span
                        className="h-3 w-3 rounded-full metra-border border-border-strong"
                        style={{ backgroundColor: swatch.bg }}
                      />
                      <span
                        className="h-3 w-3 rounded-full metra-border border-border-strong"
                        style={{ backgroundColor: swatch.accent }}
                      />
                      <span
                        className="h-3 w-3 rounded-full metra-border border-border-strong"
                        style={{ backgroundColor: swatch.accentSecondary }}
                      />
                    </div>
                    <span className="inline-flex items-center gap-1">
                      {selected ? (
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      ) : null}
                      <TechValue
                        className={`text-[10px] ${selected ? "font-semibold text-accent" : "text-ink-subtle"}`}
                      >
                        {descriptor.code}
                      </TechValue>
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <div className="text-xs font-semibold text-ink">{t(descriptor.name)}</div>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                      {t(descriptor.description)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Color Mode */}
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-ink-muted">{t(dict.display.colorMode)}</h3>
          <SegmentedControl
            options={modeOptions}
            value={prefs.mode}
            onChange={setMode}
            ariaLabel={t(dict.display.colorMode)}
            fullWidth
          />
        </section>

        {/* Prism Glass Controls (active for prism-glass) */}
        {prefs.style === "prism-glass" ? (
          <section className="rounded-[var(--radius-card)] metra-border border-border bg-surface p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <h3 className="text-xs font-semibold text-ink truncate">
                  {t(dict.display.glassControls)}
                </h3>
              </div>
              <button
                type="button"
                role="switch"
                data-testid="glass-off-toggle"
                aria-checked={prefs.glassEnabled}
                aria-label={t(dict.display.glassEnabled)}
                disabled={isOutdoor}
                onClick={() => setGlassEnabled(!prefs.glassEnabled)}
                className={`metra-transition inline-flex h-5 w-9 shrink-0 items-center rounded-full metra-border border-border-strong p-0.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  prefs.glassEnabled && !isOutdoor
                    ? "bg-accent justify-end"
                    : "bg-surface-recessed justify-start"
                }`.trim()}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full ${
                    prefs.glassEnabled && !isOutdoor ? "bg-accent-fg" : "bg-ink-muted"
                  }`}
                />
              </button>
            </div>
            {isOutdoor ? (
              <p className="text-[11px] text-status-warn">{t(dict.display.disabledByOutdoor)}</p>
            ) : null}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-ink-muted">{t(dict.display.glassIntensity)}</span>
                {isRtl ? (
                  <bdi dir="ltr" className="tabular-nums text-xs font-semibold text-ink">
                    {formatPct(prefs.glassIntensity)}
                  </bdi>
                ) : (
                  <TechValue className="text-xs font-semibold text-ink">
                    {formatPct(prefs.glassIntensity)}
                  </TechValue>
                )}
              </div>
              <input
                type="range"
                data-testid="glass-intensity-slider"
                min={0}
                max={100}
                step={1}
                disabled={isOutdoor || !prefs.glassEnabled}
                value={prefs.glassIntensity}
                aria-label={t(dict.display.glassIntensity)}
                onChange={(e) => setGlassIntensity(Number(e.target.value))}
                className="metra-slider disabled:opacity-40"
              />
            </div>
          </section>
        ) : null}

        {/* Universal Field & Accessibility Overrides */}
        <section className="rounded-[var(--radius-card)] metra-border border-border bg-surface p-3 flex flex-col gap-3">
          <h3 className="text-xs font-semibold text-ink-muted">{t(dict.display.accessibility)}</h3>

          {/* Outdoor Sunlight High-Contrast */}
          <button
            type="button"
            role="switch"
            data-testid="outdoor-contrast-toggle"
            aria-checked={isOutdoor}
            onClick={toggleContrast}
            className={`metra-transition metra-control-border flex items-start justify-between gap-3 rounded-[var(--radius-control)] p-2.5 text-start cursor-pointer ${
              isOutdoor
                ? "border-accent bg-accent-soft"
                : "border-border bg-surface-recessed hover:border-border-strong"
            }`.trim()}
          >
            <div className="flex items-start gap-2.5">
              <SunMedium className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold text-ink">
                  {t(dict.display.outdoorContrast)}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                  {t(dict.display.outdoorHint)}
                </p>
              </div>
            </div>
            <span
              className={`mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full metra-border border-border-strong p-0.5 metra-transition ${
                isOutdoor ? "bg-accent justify-end" : "bg-surface justify-start"
              }`.trim()}
            >
              <span
                className={`h-3.5 w-3.5 rounded-full ${isOutdoor ? "bg-accent-fg" : "bg-ink-muted"}`}
              />
            </span>
          </button>

          {/* Eye-Care Blue-Light Warm Filter */}
          <div className="flex flex-col gap-2 metra-border-t border-border pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
                <Eye className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>{t(dict.display.eyeCareFilter)}</span>
              </span>
              {isRtl ? (
                <bdi dir="ltr" className="tabular-nums text-xs font-semibold text-ink">
                  {formatPct(effectiveEyeCare)}
                </bdi>
              ) : (
                <TechValue className="text-xs font-semibold text-ink">
                  {formatPct(effectiveEyeCare)}
                </TechValue>
              )}
            </div>
            {isOutdoor ? (
              <p className="text-[11px] text-status-warn">{t(dict.display.disabledByOutdoor)}</p>
            ) : null}
            <input
              type="range"
              data-testid="eyecare-slider"
              min={0}
              max={70}
              step={1}
              disabled={isOutdoor}
              value={prefs.eyeCareIntensity}
              aria-label={t(dict.display.eyeCareFilter)}
              onChange={(e) => setEyeCareIntensity(Number(e.target.value))}
              className="metra-slider disabled:opacity-40"
            />
            <label
              className={`mt-1 flex items-start gap-2.5 text-xs ${
                isOutdoor ? "opacity-45 cursor-not-allowed" : "cursor-pointer"
              }`.trim()}
            >
              <input
                type="checkbox"
                disabled={isOutdoor}
                checked={prefs.eyeCareAutoSchedule}
                onChange={(e) => setEyeCareAutoSchedule(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--metra-accent)] cursor-pointer disabled:cursor-not-allowed"
              />
              <div>
                <div className="font-medium text-ink">{t(dict.display.eyeCareAuto)}</div>
                <p className="text-[11px] text-ink-muted">{t(dict.display.eyeCareAutoHint)}</p>
              </div>
            </label>
          </div>
        </section>

        {/* Global Unit System Profile */}
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-ink-muted">{t(dict.display.unitProfile)}</h3>
          <SegmentedControl<UnitProfile>
            dataTestId="unit-profile-control"
            options={(["metric-bar", "si", "us-imperial"] as const).map((id) => ({
              value: id,
              label: t(UNIT_PROFILE_META[id].shortLabel),
            }))}
            value={prefs.unitProfile}
            onChange={setUnitProfile}
            ariaLabel={t(dict.display.unitProfile)}
            size="sm"
            fullWidth
          />
          <p className="text-[11px] text-ink-subtle">
            {renderBidiProse(t(UNIT_PROFILE_META[prefs.unitProfile].hint), isRtl)}
          </p>
        </section>

        {/* Language & Direction */}
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-semibold text-ink-muted">{t(dict.display.language)}</h3>
          <SegmentedControl
            options={langOptions}
            value={prefs.locale}
            onChange={setLocale}
            ariaLabel={t(dict.display.language)}
            fullWidth
          />
        </section>
      </div>
    </SlideDrawer>
  );
}

export default DisplayControlsDrawer;
