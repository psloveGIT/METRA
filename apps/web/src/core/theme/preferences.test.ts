import { describe, expect, it } from "vitest";
import {
  isNightScheduleActive,
  parseStoredPreferences,
  resolveEffectiveEyeCare,
} from "./preferences";
import { DEFAULT_PREFERENCES } from "./types";

describe("Theme preferences & eye-care schedule", () => {
  it("falls back to defaults on empty or malformed JSON", () => {
    expect(parseStoredPreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(parseStoredPreferences("{invalid-json")).toEqual(DEFAULT_PREFERENCES);
  });

  it("clamps glassIntensity and eyeCareIntensity bounds", () => {
    const parsed = parseStoredPreferences(
      JSON.stringify({
        style: "prism-glass",
        mode: "light",
        contrast: "outdoor",
        glassEnabled: false,
        glassIntensity: 250,
        eyeCareIntensity: 99,
        eyeCareAutoSchedule: true,
        locale: "en",
      }),
    );

    expect(parsed).toEqual({
      style: "prism-glass",
      mode: "light",
      contrast: "outdoor",
      glassEnabled: false,
      glassIntensity: 100,
      eyeCareIntensity: 70,
      eyeCareAutoSchedule: true,
      locale: "en",
      unitProfile: "metric-bar",
    });
  });

  it("parses valid unitProfile values and falls back to metric-bar for unknown values", () => {
    expect(parseStoredPreferences(JSON.stringify({ unitProfile: "si" })).unitProfile).toBe("si");
    expect(parseStoredPreferences(JSON.stringify({ unitProfile: "us-imperial" })).unitProfile).toBe(
      "us-imperial",
    );
    expect(parseStoredPreferences(JSON.stringify({ unitProfile: "cgs" })).unitProfile).toBe(
      "metric-bar",
    );
  });

  it("activates night eye-care schedule between 19:00 and 05:59", () => {
    expect(isNightScheduleActive(new Date(2026, 0, 1, 18, 59))).toBe(false);
    expect(isNightScheduleActive(new Date(2026, 0, 1, 19, 0))).toBe(true);
    expect(isNightScheduleActive(new Date(2026, 0, 1, 2, 30))).toBe(true);
    expect(isNightScheduleActive(new Date(2026, 0, 1, 5, 59))).toBe(true);
    expect(isNightScheduleActive(new Date(2026, 0, 1, 6, 0))).toBe(false);

    const nightPrefs = { ...DEFAULT_PREFERENCES, eyeCareAutoSchedule: true, eyeCareIntensity: 10 };
    expect(resolveEffectiveEyeCare(nightPrefs, new Date(2026, 0, 1, 22, 0))).toBe(30);
    expect(resolveEffectiveEyeCare(nightPrefs, new Date(2026, 0, 1, 12, 0))).toBe(10);
  });
});
