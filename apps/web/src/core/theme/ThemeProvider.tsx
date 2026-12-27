import { loadPreference, savePreference } from "@core/db/metraDb";
import type { Locale } from "@metra/engineering-core";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { parseStoredPreferences, resolveEffectiveEyeCare } from "./preferences";
import {
  type ColorMode,
  type ContrastMode,
  DEFAULT_PREFERENCES,
  STORAGE_KEY,
  STYLE_META,
  type ThemePreferences,
  type UnitProfile,
  type VisualStyle,
} from "./types";

export interface ThemeContextValue {
  readonly prefs: ThemePreferences;
  readonly effectiveEyeCare: number;
  readonly displayControlsOpen: boolean;
  setDisplayControlsOpen: (open: boolean) => void;
  setStyle: (style: VisualStyle) => void;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  setContrast: (contrast: ContrastMode) => void;
  toggleContrast: () => void;
  setGlassEnabled: (enabled: boolean) => void;
  setGlassIntensity: (intensity: number) => void;
  setEyeCareIntensity: (intensity: number) => void;
  setEyeCareAutoSchedule: (enabled: boolean) => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  setUnitProfile: (profile: UnitProfile) => void;
  resetPreferences: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialPreferences(): { prefs: ThemePreferences; fromLocalStorage: boolean } {
  if (typeof window === "undefined") {
    return { prefs: DEFAULT_PREFERENCES, fromLocalStorage: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return {
      prefs: parseStoredPreferences(raw),
      fromLocalStorage: raw !== null,
    };
  } catch {
    return { prefs: DEFAULT_PREFERENCES, fromLocalStorage: false };
  }
}

export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [initial] = useState(readInitialPreferences);
  const [prefs, setPrefs] = useState<ThemePreferences>(initial.prefs);
  const [displayControlsOpen, setDisplayControlsOpen] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const hydratedRef = useRef(initial.fromLocalStorage);
  const dirtyRef = useRef(false);

  useEffect(() => {
    if (initial.fromLocalStorage) {
      return;
    }
    let active = true;
    void loadPreference(STORAGE_KEY)
      .then((stored) => {
        if (active && stored && !dirtyRef.current) {
          setPrefs(parseStoredPreferences(JSON.stringify(stored)));
        }
      })
      .finally(() => {
        if (active) {
          hydratedRef.current = true;
        }
      });
    return () => {
      active = false;
    };
  }, [initial.fromLocalStorage]);

  useEffect(() => {
    if (!prefs.eyeCareAutoSchedule) {
      return;
    }
    const timer = window.setInterval(() => {
      setNowTick(Date.now());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [prefs.eyeCareAutoSchedule]);

  const effectiveEyeCare = useMemo(
    () => resolveEffectiveEyeCare(prefs, new Date(nowTick)),
    [prefs, nowTick],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-style", prefs.style);
    root.setAttribute("data-mode", prefs.mode);
    root.setAttribute("data-contrast", prefs.contrast);
    root.setAttribute("data-glass", prefs.glassEnabled ? "on" : "off");
    root.setAttribute("data-unit-profile", prefs.unitProfile);
    root.setAttribute("lang", prefs.locale);
    root.setAttribute("dir", prefs.locale === "fa" ? "rtl" : "ltr");

    const clampedGlass = Math.max(0, Math.min(100, prefs.glassIntensity));
    root.style.setProperty("--glass-intensity", (clampedGlass / 100).toFixed(2));
    root.style.setProperty("--eyecare-alpha", (effectiveEyeCare / 100).toFixed(2));

    const meta = STYLE_META[prefs.style];
    const themeColor =
      prefs.contrast === "outdoor"
        ? prefs.mode === "dark"
          ? "#000000"
          : "#FFFFFF"
        : prefs.mode === "dark"
          ? meta.dark.bg
          : meta.light.bg;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", themeColor);
    }

    document.title =
      prefs.locale === "fa"
        ? "METRA — مرجع و میزکار مهندسی آفلاین"
        : "METRA — Offline Engineering Reference & Workbench";

    if (!hydratedRef.current && !dirtyRef.current) {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
    void savePreference(STORAGE_KEY, prefs);
  }, [prefs, effectiveEyeCare]);

  const updatePrefs = useCallback((updater: (prev: ThemePreferences) => ThemePreferences) => {
    dirtyRef.current = true;
    setPrefs(updater);
  }, []);

  const setStyle = useCallback(
    (style: VisualStyle) => {
      updatePrefs((prev) => ({ ...prev, style }));
    },
    [updatePrefs],
  );

  const setMode = useCallback(
    (mode: ColorMode) => {
      updatePrefs((prev) => ({ ...prev, mode }));
    },
    [updatePrefs],
  );

  const toggleMode = useCallback(() => {
    updatePrefs((prev) => ({ ...prev, mode: prev.mode === "dark" ? "light" : "dark" }));
  }, [updatePrefs]);

  const setContrast = useCallback(
    (contrast: ContrastMode) => {
      updatePrefs((prev) => ({ ...prev, contrast }));
    },
    [updatePrefs],
  );

  const toggleContrast = useCallback(() => {
    updatePrefs((prev) => ({
      ...prev,
      contrast: prev.contrast === "standard" ? "outdoor" : "standard",
    }));
  }, [updatePrefs]);

  const setGlassEnabled = useCallback(
    (glassEnabled: boolean) => {
      updatePrefs((prev) => ({ ...prev, glassEnabled }));
    },
    [updatePrefs],
  );

  const setGlassIntensity = useCallback(
    (glassIntensity: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(glassIntensity)));
      updatePrefs((prev) => ({ ...prev, glassIntensity: clamped }));
    },
    [updatePrefs],
  );

  const setEyeCareIntensity = useCallback(
    (eyeCareIntensity: number) => {
      const clamped = Math.max(0, Math.min(70, Math.round(eyeCareIntensity)));
      updatePrefs((prev) => ({ ...prev, eyeCareIntensity: clamped }));
    },
    [updatePrefs],
  );

  const setEyeCareAutoSchedule = useCallback(
    (eyeCareAutoSchedule: boolean) => {
      updatePrefs((prev) => ({ ...prev, eyeCareAutoSchedule }));
    },
    [updatePrefs],
  );

  const setLocale = useCallback(
    (locale: Locale) => {
      updatePrefs((prev) => ({ ...prev, locale }));
    },
    [updatePrefs],
  );

  const toggleLocale = useCallback(() => {
    updatePrefs((prev) => ({ ...prev, locale: prev.locale === "fa" ? "en" : "fa" }));
  }, [updatePrefs]);

  const setUnitProfile = useCallback(
    (unitProfile: UnitProfile) => {
      updatePrefs((prev) => ({ ...prev, unitProfile }));
    },
    [updatePrefs],
  );

  const resetPreferences = useCallback(() => {
    updatePrefs(() => DEFAULT_PREFERENCES);
  }, [updatePrefs]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      prefs,
      effectiveEyeCare,
      displayControlsOpen,
      setDisplayControlsOpen,
      setStyle,
      setMode,
      toggleMode,
      setContrast,
      toggleContrast,
      setGlassEnabled,
      setGlassIntensity,
      setEyeCareIntensity,
      setEyeCareAutoSchedule,
      setLocale,
      toggleLocale,
      setUnitProfile,
      resetPreferences,
    }),
    [
      prefs,
      effectiveEyeCare,
      displayControlsOpen,
      setStyle,
      setMode,
      toggleMode,
      setContrast,
      toggleContrast,
      setGlassEnabled,
      setGlassIntensity,
      setEyeCareIntensity,
      setEyeCareAutoSchedule,
      setLocale,
      toggleLocale,
      setUnitProfile,
      resetPreferences,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
