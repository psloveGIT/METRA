import type { BilingualText } from "@metra/engineering-core";

export type ReferenceWikiTabId = "encyclopedia" | "welding" | "gdt" | "ndt" | "workshop";

export const WIKI_COPY = {
  header: {
    title: {
      fa: "دانشنامه استانداردها، جوشکاری، GD&T، NDT و مرجع کارگاهی",
      en: "Reference Wiki: Standards, Welding, GD&T, NDT & Workshop",
    },
    subtitle: {
      fa: "مرجع تعاملی ۳۷ نهاد استاندارد، واژه‌نامه ۳۶ اصطلاح، رمزگشای الکترود AWS، ۱۴ نماد GD&T، ۶ روش NDT و مته قلاویز",
      en: "37-body standards encyclopedia, 36-term glossary, AWS electrode decoder, 14 GD&T SVGs, 6 NDT methods & tap drills",
    },
  },
  tabs: {
    encyclopedia: { fa: "دانشنامه و واژه‌نامه", en: "Standards & Glossary" } satisfies BilingualText,
    welding: { fa: "جوشکاری و الکترود", en: "Welding & AWS" } satisfies BilingualText,
    gdt: { fa: "تلرانس هندسی GD&T", en: "GD&T (ASME/ISO)" } satisfies BilingualText,
    ndt: { fa: "آزمون غیرمخرب NDT", en: "NDT (ISO 9712)" } satisfies BilingualText,
    workshop: { fa: "مته قلاویز و سوراخ", en: "Tap Drills" } satisfies BilingualText,
  },
  errors: {
    invalidElectrode: {
      fa: "کد الکترود نامعتبر است (مثال: E6010، E7018-1، E8018-B2، E9018-B3).",
      en: "Invalid AWS electrode code (e.g. E6010, E7018-1, E8018-B2, E9018-B3).",
    },
    invalidNumber: { fa: "مقدار عددی نامعتبر است.", en: "Enter a valid numeric value." },
    mustBePositive: {
      fa: "مقدار باید بزرگ‌تر از صفر باشد.",
      en: "Value must be greater than zero.",
    },
    pitchExceedsDia: {
      fa: "گام رزوه نباید بزرگ‌تر یا مساوی قطر نامی باشد.",
      en: "Pitch must be smaller than major diameter.",
    },
    outOfRange: {
      fa: "درصد درگیری رزوه باید بین 50% تا 85% باشد.",
      en: "Thread engagement must be between 50% and 85%.",
    },
  },
} as const;
