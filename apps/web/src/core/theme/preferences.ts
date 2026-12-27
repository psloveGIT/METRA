import {
  DEFAULT_PREFERENCES,
  type ThemePreferences,
  type UnitProfile,
  VALID_STYLES,
  VALID_UNIT_PROFILES,
  type VisualStyle,
} from "./types";

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

function isValidStyle(value: unknown): value is VisualStyle {
  return typeof value === "string" && (VALID_STYLES as readonly string[]).includes(value);
}

function isValidUnitProfile(value: unknown): value is UnitProfile {
  return typeof value === "string" && (VALID_UNIT_PROFILES as readonly string[]).includes(value);
}

export function parseStoredPreferences(raw: string | null): ThemePreferences {
  if (!raw) {
    return DEFAULT_PREFERENCES;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return DEFAULT_PREFERENCES;
    }
    const obj = parsed as Record<string, unknown>;

    return {
      style: isValidStyle(obj.style) ? obj.style : DEFAULT_PREFERENCES.style,
      mode: obj.mode === "light" || obj.mode === "dark" ? obj.mode : DEFAULT_PREFERENCES.mode,
      contrast:
        obj.contrast === "standard" || obj.contrast === "outdoor"
          ? obj.contrast
          : DEFAULT_PREFERENCES.contrast,
      glassEnabled:
        typeof obj.glassEnabled === "boolean" ? obj.glassEnabled : DEFAULT_PREFERENCES.glassEnabled,
      glassIntensity: clampNumber(obj.glassIntensity, 0, 100, DEFAULT_PREFERENCES.glassIntensity),
      eyeCareIntensity: clampNumber(
        obj.eyeCareIntensity,
        0,
        70,
        DEFAULT_PREFERENCES.eyeCareIntensity,
      ),
      eyeCareAutoSchedule:
        typeof obj.eyeCareAutoSchedule === "boolean"
          ? obj.eyeCareAutoSchedule
          : DEFAULT_PREFERENCES.eyeCareAutoSchedule,
      locale: obj.locale === "fa" || obj.locale === "en" ? obj.locale : DEFAULT_PREFERENCES.locale,
      unitProfile: isValidUnitProfile(obj.unitProfile)
        ? obj.unitProfile
        : DEFAULT_PREFERENCES.unitProfile,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function isNightScheduleActive(date: Date): boolean {
  const hour = date.getHours();
  return hour >= 19 || hour < 6;
}

export function resolveEffectiveEyeCare(prefs: ThemePreferences, now: Date = new Date()): number {
  const base = clampNumber(prefs.eyeCareIntensity, 0, 70, 0);
  if (prefs.eyeCareAutoSchedule && isNightScheduleActive(now)) {
    return Math.min(70, Math.max(base, 30));
  }
  return base;
}
