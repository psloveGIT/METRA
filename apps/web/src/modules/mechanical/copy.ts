export type MechanicalTabId =
  "pipes" | "iso286" | "hydraulics" | "steam" | "fasteners" | "profiles";

export const MECHANICAL_COPY = {
  header: {
    title: {
      fa: "مکانیک، پایپینگ، سیالات و انطباقات",
      en: "Mechanical, Piping, Fluids & Fits",
    },
    subtitle: {
      fa: "رده‌های لوله ASME، فلنج و گسکت، انطباقات ISO 286، هیدرولیک Darcy–Weisbach، بخار اشباع IAPWS-IF97، پیچ و پروفیل‌های سازه‌ای",
      en: "ASME pipe schedules, flanges & gaskets, ISO 286 fits, Darcy–Weisbach hydraulics, IAPWS-IF97 steam, fasteners & structural profiles",
    },
  },
  tabs: {
    pipes: { fa: "لوله، فلنج و اتصالات", en: "Pipes, Flanges & Fittings" },
    iso286: { fa: "انطباقات ISO 286", en: "ISO 286 Fits" },
    hydraulics: { fa: "هیدرولیک و Cv/Kv", en: "Hydraulics & Cv/Kv" },
    steam: { fa: "بخار و شیرهای API", en: "Steam & API Valves" },
    fasteners: { fa: "پیچ‌ها و گشتاور", en: "Bolts & Torque" },
    profiles: { fa: "پروفیل‌های سازه‌ای", en: "Structural Profiles" },
  },
  pipeSubTabs: {
    schedules: { fa: "رده‌های لوله (B36.10/19)", en: "Pipe Schedules (B36.10/19)" },
    flanges: { fa: "فلنج و گسکت (B16.5/20)", en: "Flanges & Gaskets (B16.5/20)" },
    fittings: { fa: "اتصالات و اولت (B16.9)", en: "Fittings & Olets (B16.9)" },
    gauges: { fa: "گیج تیوب (BWG / SWG)", en: "Tube Gauges (BWG / SWG)" },
  },
  steamSubTabs: {
    steam: { fa: "بخار اشباع (IAPWS-IF97)", en: "Saturated Steam (IAPWS-IF97)" },
    valves: { fa: "شیرآلات و تست API 598", en: "API Valves & API 598 Tests" },
  },
  hydraulicSubTabs: {
    darcy: { fa: "افت فشار Darcy–Weisbach", en: "Darcy–Weisbach Drop" },
    valve: { fa: "سایزینگ شیر کنترل Cv/Kv", en: "Valve Cv/Kv Sizing" },
  },
  emptyHint: {
    fa: "مقادیر را برای محاسبه دقیق وارد کنید.",
    en: "Enter values to compute exact results.",
  },
  invalidNumber: {
    fa: "مقدار عددی معتبر وارد کنید.",
    en: "Enter a valid numeric value.",
  },
  mustBePositive: {
    fa: "مقدار باید بزرگ‌تر از صفر باشد.",
    en: "Value must be greater than zero.",
  },
  sendToHydraulics: {
    fa: "ارسال ID به هیدرولیک",
    en: "Send ID to Hydraulics",
  },
  classification: {
    clearance: { fa: "انطباق لقی (Clearance)", en: "Clearance Fit" },
    transition: { fa: "انطباق انتقالی (Transition)", en: "Transition Fit" },
    interference: { fa: "انطباق تداخلی (Interference)", en: "Interference Fit" },
  },
  regime: {
    laminar: { fa: "جریان آرام (Laminar)", en: "Laminar" },
    transitional: { fa: "جریان گذرا (Transitional)", en: "Transitional" },
    turbulent: { fa: "جریان متلاطم (Turbulent)", en: "Turbulent" },
  },
} as const;
