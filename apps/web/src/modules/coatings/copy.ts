import type { BilingualText } from "@metra/engineering-core";

export type CoatingsTabId = "ral" | "dft" | "prep" | "piping" | "preservation";

export const COATINGS_COPY = {
  header: {
    title: {
      fa: "پوشش‌ها، آماده‌سازی سطح، خوردگی و رنگ‌های RAL",
      en: "Coatings, Surface Prep, Corrosion & RAL",
    },
    subtitle: {
      fa: "محاسبه DFT/WFT و نقطه شبنم ISO 8502-4، پالت صنعتی RAL Classic، خوردگی گالوانیک ASTM G82 و کدگذاری لوله ASME/DIN",
      en: "ISO 2808 DFT/WFT & ISO 8502-4 dew point, RAL Classic industrial palette, ASTM G82 galvanic matrix & ASME/DIN pipe marking",
    },
  },
  tabs: {
    ral: { fa: "رنگ‌های RAL", en: "RAL Palette" } satisfies BilingualText,
    dft: { fa: "DFT / WFT و شبنم", en: "DFT / Dew Point" } satisfies BilingualText,
    prep: { fa: "سطح و خوردگی", en: "Prep & Corrosion" } satisfies BilingualText,
    piping: { fa: "رنگ‌بندی لوله", en: "Pipe Marking" } satisfies BilingualText,
    preservation: { fa: "انبارداری IPS", en: "Preservation" } satisfies BilingualText,
  },
  ralDisclaimer: {
    fa: "نمایش رنگ روی نمایشگر (sRGB) تقریبی است. برای خرید، تطبیق رنگ و کنترل کیفیت حتماً از کالیته فیزیکی رسمی RAL K7 / K5 استفاده کنید. (مجموعه کامل ۲۱۳ رنگ کلاسیک رسمی RAL — RAL 1000 تا RAL 9023)",
    en: "On-screen sRGB swatches are approximate. Always verify procurement and QC shades against an official physical RAL K7/K5 fan deck. (Complete 213 official RAL Classic shades — RAL 1000 to RAL 9023)",
  },
  errors: {
    invalidNumber: { fa: "مقدار عددی نامعتبر است.", en: "Enter a valid numeric value." },
    mustBePositive: {
      fa: "مقدار باید بزرگ‌تر از صفر باشد.",
      en: "Value must be greater than zero.",
    },
    outOfRange: {
      fa: "مقدار خارج از بازه مجاز است:",
      en: "Value is outside the valid range:",
    },
  },
  dewVerdicts: {
    ok: {
      fa: "مجاز برای رنگ‌آمیزی (ΔT ≥ 3 °C و RH ≤ 85%)",
      en: "PASS — Safe to coat (ΔT ≥ 3 °C and RH ≤ 85%)",
    },
    marginal: {
      fa: "احتیاط — حاشیه مرزی (2.0 ≤ ΔT < 3.0 °C)",
      en: "CAUTION — Marginal dew-point spread (2.0 ≤ ΔT < 3.0 °C)",
    },
    "low-margin": {
      fa: "غیرمجاز — خطر میعان روی فولاد (ΔT < 2.0 °C)",
      en: "DO NOT COAT — Condensation risk (ΔT < 2.0 °C)",
    },
    "high-humidity": {
      fa: "غیرمجاز — رطوبت نسبی بالای 85% (ISO 8502-4)",
      en: "DO NOT COAT — Relative humidity exceeds 85% (ISO 8502-4)",
    },
    "low-margin-and-high-humidity": {
      fa: "غیرمجاز — خطر میعان (ΔT < 2.0 °C) و رطوبت بالای 85% (ISO 8502-4)",
      en: "DO NOT COAT — Condensation risk (ΔT < 2.0 °C) & RH > 85% (ISO 8502-4)",
    },
  },
  galvanicVerdicts: {
    safe: {
      fa: "سازگار — اختلاف پتانسیل کم (ΔE ≤ 0.15 V)",
      en: "Compatible — low potential difference (ΔE ≤ 0.15 V)",
    },
    caution: {
      fa: "احتیاط — مناسب محیط داخلی/خشک؛ در محیط دریایی عایق‌کاری شود (0.15–0.25 V)",
      en: "Caution — acceptable indoors; isolate in marine/wet service (0.15–0.25 V)",
    },
    isolate: {
      fa: "نیاز به عایق‌کاری الکتریکی — خطر خوردگی گالوانیک شدید (ΔE > 0.25 V)",
      en: "Isolation required — severe galvanic corrosion risk (ΔE > 0.25 V)",
    },
  },
} as const;
