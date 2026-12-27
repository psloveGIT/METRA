import type { BilingualText, Locale } from "@metra/engineering-core";

export type VisualStyle = "swiss-precision" | "blueprint-cad" | "anodized-panel" | "prism-glass";

export type ColorMode = "light" | "dark";
export type ContrastMode = "standard" | "outdoor";
export type UnitProfile = "metric-bar" | "si" | "us-imperial";

export const VALID_UNIT_PROFILES: readonly UnitProfile[] = [
  "metric-bar",
  "si",
  "us-imperial",
] as const;

export interface ThemePreferences {
  readonly style: VisualStyle;
  readonly mode: ColorMode;
  readonly contrast: ContrastMode;
  readonly glassEnabled: boolean;
  readonly glassIntensity: number; // 0..100
  readonly eyeCareIntensity: number; // 0..70
  readonly eyeCareAutoSchedule: boolean;
  readonly locale: Locale;
  readonly unitProfile: UnitProfile;
}

export const STORAGE_KEY = "metra.preferences.v1";

export const VALID_STYLES: readonly VisualStyle[] = [
  "swiss-precision",
  "blueprint-cad",
  "anodized-panel",
  "prism-glass",
] as const;

export const DEFAULT_PREFERENCES: ThemePreferences = {
  style: "swiss-precision",
  mode: "dark",
  contrast: "standard",
  glassEnabled: true,
  glassIntensity: 68,
  eyeCareIntensity: 0,
  eyeCareAutoSchedule: false,
  locale: "fa",
  unitProfile: "metric-bar",
};

export interface StylePaletteMeta {
  readonly bg: string;
  readonly surface: string;
  readonly accent: string;
  readonly accentSecondary: string;
  readonly ink: string;
}

export interface StyleDescriptor {
  readonly id: VisualStyle;
  readonly code: string;
  readonly name: BilingualText;
  readonly description: BilingualText;
  readonly dark: StylePaletteMeta;
  readonly light: StylePaletteMeta;
}

export const STYLE_META: Record<VisualStyle, StyleDescriptor> = {
  "swiss-precision": {
    id: "swiss-precision",
    code: "SWISS-01",
    name: {
      fa: "ابزار دقیق سوئیسی",
      en: "Swiss Precision",
    },
    description: {
      fa: "سطوح مات مهندسی، خطوط ۱ پیکسلی و نشانگرهای کالیبراسیون",
      en: "Matte precision surfaces, 1px hairline grids, and calibration ticks",
    },
    dark: {
      bg: "#111214",
      surface: "#181A1D",
      accent: "#FF5A1F",
      accentSecondary: "#00C896",
      ink: "#F5F4EF",
    },
    light: {
      bg: "#F5F4EF",
      surface: "#FFFFFF",
      accent: "#0052CC",
      accentSecondary: "#0F766E",
      ink: "#161615",
    },
  },
  "blueprint-cad": {
    id: "blueprint-cad",
    code: "CAD-02",
    name: {
      fa: "نقشه و CAD مدرن",
      en: "Modern Blueprint CAD",
    },
    description: {
      fa: "بوم نقطه‌چین مهندسی، بلوک عنوان فنی و خطوط اندازه‌گذاری",
      en: "Engineering dot-grid canvas, title-block headers, and CAD accents",
    },
    dark: {
      bg: "#0A101D",
      surface: "#11192C",
      accent: "#22D3EE",
      accentSecondary: "#EAB308",
      ink: "#E2E8F0",
    },
    light: {
      bg: "#F8FAFC",
      surface: "#FFFFFF",
      accent: "#1E3A8A",
      accentSecondary: "#0284C7",
      ink: "#0F172A",
    },
  },
  "anodized-panel": {
    id: "anodized-panel",
    code: "PANEL-03",
    name: {
      fa: "پنل سخت‌افزار آنادایز",
      en: "Anodized Instrument Panel",
    },
    description: {
      fa: "بدنه تیتانیوم برس‌خورده، نمایشگرهای فرورفته LCD و نشانگر میکرو-LED",
      en: "Brushed titanium hardware depth, recessed digital wells, and micro-LEDs",
    },
    dark: {
      bg: "#141619",
      surface: "#1C1F24",
      accent: "#10B981",
      accentSecondary: "#F59E0B",
      ink: "#ECEDEF",
    },
    light: {
      bg: "#E9ECEF",
      surface: "#F8F9FA",
      accent: "#0F766E",
      accentSecondary: "#D97706",
      ink: "#14181F",
    },
  },
  "prism-glass": {
    id: "prism-glass",
    code: "PRISM-04",
    name: {
      fa: "منشور شیشه‌ای دقیق",
      en: "Precision Prism Glass",
    },
    description: {
      fa: "شیشه مات اپتیکال با لبه‌های ۱ پیکسلی منشوری و کنترل پیوسته شفافیت",
      en: "Frosted optical glass with crisp 1px prism edges and intensity slider",
    },
    dark: {
      bg: "#090D16",
      surface: "#121A2C",
      accent: "#38BDF8",
      accentSecondary: "#818CF8",
      ink: "#F1F5F9",
    },
    light: {
      bg: "#EEF2F7",
      surface: "#FFFFFF",
      accent: "#1D4ED8",
      accentSecondary: "#0284C7",
      ink: "#0F172A",
    },
  },
};
