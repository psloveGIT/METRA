import type { BilingualText } from "@metra/engineering-core";

export type ElectricalTabId = "power" | "cables" | "transformer" | "earthing" | "resistor";

export const ELECTRICAL_COPY = {
  header: {
    title: {
      fa: "برق صنعتی، قدرت و کابل‌کشی",
      en: "Electrical, Power & Industrial Cabling",
    },
    subtitle: {
      fa: "محاسبات توان ۳ فاز، سایزینگ کابل IEC/ISIRI/NEC، گروه برداری ترانس، هادی حفاظتی PE و کد رنگی/SMD مقاومت",
      en: "3-phase power, IEC/ISIRI/NEC cable sizing, transformer vector groups, PE earthing, and IEC 60062 resistors",
    },
  },
  tabs: {
    power: { fa: "قدرت و موتور", en: "Power & Motors" } satisfies BilingualText,
    cables: { fa: "کابل، ISIRI و NEC", en: "Cable Sizing" } satisfies BilingualText,
    transformer: { fa: "گروه برداری ترانس", en: "Vector Groups" } satisfies BilingualText,
    earthing: { fa: "ارت و گلند", en: "Earthing & Glands" } satisfies BilingualText,
    resistor: { fa: "مقاومت و SMD", en: "Resistors & SMD" } satisfies BilingualText,
  },
  errors: {
    invalidNumber: { fa: "مقدار عددی نامعتبر است.", en: "Enter a valid numeric value." },
    mustBePositive: {
      fa: "مقدار باید بزرگ‌تر از صفر باشد.",
      en: "Value must be greater than zero.",
    },
    invalidPf: {
      fa: "ضریب قدرت باید بین 0 و 1 باشد.",
      en: "Power factor must be in (0, 1].",
    },
    invalidEff: {
      fa: "راندمان باید بین 0 و 100% باشد.",
      en: "Efficiency must be in (0, 100].",
    },
    targetPf: {
      fa: "ضریب قدرت هدف باید بزرگ‌تر از ضریب قدرت فعلی باشد.",
      en: "Target PF must exceed current PF.",
    },
    ambientOor: {
      fa: "دمای محیط خارج از بازه مجاز جدول (10–60 °C) است.",
      en: "Ambient temperature is outside the table range (10–60 °C).",
    },
    circuitsOor: {
      fa: "تعداد مدارهای هم‌گروه باید عدد صحیح بین 1 تا 12 باشد.",
      en: "Grouped circuits must be an integer between 1 and 12.",
    },
    invalidBand: {
      fa: "ترکیب نوار رنگی معتبر نیست.",
      en: "Invalid color band combination.",
    },
    invalidSmd: {
      fa: "کد SMD نامعتبر است (مثال: 472، 4R7، 4701، 01C یا 68X).",
      en: "Invalid SMD code (e.g. 472, 4R7, 4701, 01C, 68X).",
    },
  },
} as const;
