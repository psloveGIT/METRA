import { defineStandardRef } from "@metra/engineering-core";
import type {
  AsmePipeLabelSizeEntry,
  AsmePipeMarkingEntry,
  DinPipeMarkingEntry,
} from "@metra/engineering-core/coatings";

export const STANDARD_REF = defineStandardRef({
  standard: "ASME A13.1",
  edition: "2020",
  publisher: "ASME",
  clause: "Scheme for the Identification of Piping Systems (Tables 1, 2 & 3)",
  clauseFa: "سامانه شناسایی و رنگ‌بندی خطوط لوله (جداول 1، 2 و 3)",
  notes: "Color schemes (incl. 2020 oxidizing yellow/black) and OD-based label sizing rules.",
  notesFa:
    "الگوهای رنگ سیالات (شامل سیالات اکسیدکننده زرد/مشکی در ویرایش 2020) و جدول ابعاد برچسب و ارتفاع حروف.",
  verifiedByTest: true,
});

export const DIN_PIPE_REF = defineStandardRef({
  standard: "DIN 2403",
  edition: "2018",
  publisher: "DIN",
  clause: "Identification of Pipelines According to the Fluid Conveyed",
  clauseFa: "شناسایی خطوط لوله بر اساس سیال عبوری (گروه‌های 0 تا 9)",
  notes: "German/European RAL Classic color group coding for industrial plant pipelines.",
  notesFa: "کدگذاری رنگ مبتنی بر RAL Classic برای شناسایی خطوط لوله در تأسیسات صنعتی اروپا.",
  verifiedByTest: true,
});

export const ASME_PIPE_MARKINGS: readonly AsmePipeMarkingEntry[] = [
  {
    id: "asme-fire",
    fluidClass: { en: "Fire-Quenching Fluids", fa: "سیالات اطفای حریق" },
    bgHex: "#C8102E",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Red / White text", fa: "قرمز ایمنی / نوشته سفید" },
    examples: {
      en: "Fire water, sprinkler lines, foam, CO₂ fire suppression",
      fa: "آب آتش‌نشانی، اسپرینکلر، فوم و سیستم اطفا CO₂",
    },
  },
  {
    id: "asme-toxic",
    fluidClass: { en: "Toxic & Corrosive Fluids", fa: "سیالات سمی و خورنده" },
    bgHex: "#FF6A13",
    textHex: "#000000",
    colorName: { en: "Safety Orange / Black text", fa: "نارنجی ایمنی / نوشته مشکی" },
    examples: {
      en: "H₂S, acids, caustic (NaOH), ammonia, chlorine",
      fa: "گاز H₂S، اسیدها، سود (NaOH)، آمونیاک و کلر",
    },
  },
  {
    id: "asme-flam",
    fluidClass: { en: "Flammable Fluids", fa: "سیالات قابل اشتعال" },
    bgHex: "#FFD100",
    textHex: "#000000",
    colorName: { en: "Safety Yellow / Black text", fa: "زرد ایمنی / نوشته مشکی" },
    examples: {
      en: "Natural gas, hydrogen, LPG, gasoline, solvents",
      fa: "گاز طبیعی، هیدروژن، LPG، بنزین و حلال‌ها",
    },
  },
  {
    id: "asme-ox",
    fluidClass: { en: "Oxidizing Fluids (2020 Ed.)", fa: "سیالات اکسیدکننده (ویرایش 2020)" },
    bgHex: "#FFD100",
    textHex: "#000000",
    colorName: { en: "Safety Yellow / Black text", fa: "زرد ایمنی / نوشته مشکی" },
    examples: {
      en: "Oxygen (O₂), ozone, hydrogen peroxide, nitric acid",
      fa: "اکسیژن (O₂)، ازون، پراکسید هیدروژن و اسید نیتریک",
    },
  },
  {
    id: "asme-comb",
    fluidClass: { en: "Combustible Fluids", fa: "سیالات سوختنی (نقطه اشتعال بالا)" },
    bgHex: "#7A4B2A",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Brown / White text", fa: "قهوه‌ای ایمنی / نوشته سفید" },
    examples: {
      en: "Lube oil, hydraulic oil, diesel, heavy fuel oil",
      fa: "روغن روان‌کار، هیدرولیک، گازوئیل و مازوت",
    },
  },
  {
    id: "asme-water",
    fluidClass: {
      en: "Potable, Cooling & Boiler Feed Water",
      fa: "آب شرب، خنک‌کننده و تغذیه دیگ",
    },
    bgHex: "#007A33",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Green / White text", fa: "سبز ایمنی / نوشته سفید" },
    examples: {
      en: "Cooling water, demin water, condensate, chilled water",
      fa: "آب کولینگ، آب دمین، کندانس و چیلر",
    },
  },
  {
    id: "asme-air",
    fluidClass: { en: "Compressed Air", fa: "هوای فشرده" },
    bgHex: "#005EB8",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Blue / White text", fa: "آبی ایمنی / نوشته سفید" },
    examples: {
      en: "Instrument air (IA), plant/service air (PA)",
      fa: "هوای ابزار دقیق (IA) و هوای سرویس (PA)",
    },
  },
  {
    id: "asme-user-purple",
    fluidClass: { en: "User-Defined (Purple)", fa: "تعریف‌شده توسط کاربر (بنفش)" },
    bgHex: "#6D28D9",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Purple / White text", fa: "بنفش ایمنی / نوشته سفید" },
    examples: { en: "Site-defined special fluids", fa: "سیالات خاص تعریف‌شده در کارخانه" },
  },
  {
    id: "asme-user-white",
    fluidClass: { en: "User-Defined (White)", fa: "تعریف‌شده توسط کاربر (سفید)" },
    bgHex: "#FFFFFF",
    textHex: "#000000",
    colorName: { en: "Safety White / Black text", fa: "سفید ایمنی / نوشته مشکی" },
    examples: { en: "Site-defined utility or inert fluids", fa: "یوتیلیتی یا گاز خنثی سفارشی" },
  },
  {
    id: "asme-user-gray",
    fluidClass: { en: "User-Defined (Gray)", fa: "تعریف‌شده توسط کاربر (خاکستری)" },
    bgHex: "#6B7280",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Gray / White text", fa: "خاکستری ایمنی / نوشته سفید" },
    examples: { en: "Site-defined drains, vents or steam", fa: "درین، ونت یا بخار سفارشی" },
  },
  {
    id: "asme-user-black",
    fluidClass: { en: "User-Defined (Black)", fa: "تعریف‌شده توسط کاربر (مشکی)" },
    bgHex: "#111827",
    textHex: "#FFFFFF",
    colorName: { en: "Safety Black / White text", fa: "مشکی ایمنی / نوشته سفید" },
    examples: { en: "Site-defined waste or blowdown lines", fa: "فاضلاب صنعتی یا بلودان سفارشی" },
  },
];

export const ASME_PIPE_LABEL_SIZES: readonly AsmePipeLabelSizeEntry[] = [
  {
    id: "sz-1",
    odRangeMm: "19–32 mm",
    odRangeIn: "0.75–1.25 in",
    colorFieldMm: "200 mm (8 in)",
    letterHeightMm: "13 mm (0.5 in)",
  },
  {
    id: "sz-2",
    odRangeMm: "38–51 mm",
    odRangeIn: "1.5–2 in",
    colorFieldMm: "200 mm (8 in)",
    letterHeightMm: "19 mm (0.75 in)",
  },
  {
    id: "sz-3",
    odRangeMm: "64–150 mm",
    odRangeIn: "2.5–6 in",
    colorFieldMm: "300 mm (12 in)",
    letterHeightMm: "32 mm (1.25 in)",
  },
  {
    id: "sz-4",
    odRangeMm: "200–250 mm",
    odRangeIn: "8–10 in",
    colorFieldMm: "600 mm (24 in)",
    letterHeightMm: "64 mm (2.5 in)",
  },
  {
    id: "sz-5",
    odRangeMm: "> 250 mm",
    odRangeIn: "> 10 in",
    colorFieldMm: "800 mm (32 in)",
    letterHeightMm: "89 mm (3.5 in)",
  },
];

export const DIN_PIPE_MARKINGS: readonly DinPipeMarkingEntry[] = [
  {
    id: "din-0",
    groupCode: "Group 0",
    fluidGroup: { en: "Oxygen (O₂)", fa: "اکسیژن (O₂)" },
    ralCode: "RAL 5005",
    bgHex: "#005387",
    textHex: "#FFFFFF",
    notes: {
      en: "Industrial & medical oxygen service (RAL 5005 / RAL 5015 blue per DIN 2403 Table 1)",
      fa: "اکسیژن صنعتی و پزشکی (آبی RAL 5005 / RAL 5015 مطابق جدول 1 DIN 2403)",
    },
  },
  {
    id: "din-1",
    groupCode: "Group 1",
    fluidGroup: { en: "Water (all types)", fa: "آب (انواع آب صنعتی و آشامیدنی)" },
    ralCode: "RAL 6018",
    bgHex: "#57A639",
    textHex: "#FFFFFF",
    notes: {
      en: "Cooling, potable, demin & feedwater (fire-fighting water uses RAL 3000 red)",
      fa: "خنک‌کننده، شرب، دمین و تغذیه دیگ (آب آتش‌نشانی قرمز RAL 3000 است)",
    },
  },
  {
    id: "din-2",
    groupCode: "Group 2",
    fluidGroup: { en: "Steam", fa: "بخار آب" },
    ralCode: "RAL 3000",
    bgHex: "#AF2B1E",
    textHex: "#FFFFFF",
    notes: { en: "Saturated & superheated steam headers", fa: "بخار اشباع و سوپرهیت نیروگاهی" },
  },
  {
    id: "din-3",
    groupCode: "Group 3",
    fluidGroup: { en: "Air & Vacuum", fa: "هوای فشرده و خلأ" },
    ralCode: "RAL 7001",
    bgHex: "#8A9597",
    textHex: "#000000",
    notes: {
      en: "Compressed, instrument, breathing air & vacuum lines (RAL 7001 / RAL 7035 grey — NOT blue)",
      fa: "هوای فشرده، ابزار دقیق، تنفسی و خطوط خلأ (طوسی RAL 7001 / RAL 7035 — برخلاف ASME آبی نیست)",
    },
  },
  {
    id: "din-4",
    groupCode: "Group 4",
    fluidGroup: { en: "Combustible Gases", fa: "گازهای قابل اشتعال" },
    ralCode: "RAL 1003",
    bgHex: "#F9A800",
    textHex: "#000000",
    accentRalCode: "RAL 3000",
    accentHex: "#AF2B1E",
    notes: {
      en: "Natural gas, H₂, acetylene — red accent band",
      fa: "گاز طبیعی، هیدروژن، استیلن — نوار قرمز",
    },
  },
  {
    id: "din-5",
    groupCode: "Group 5",
    fluidGroup: { en: "Non-Combustible Gases", fa: "گازهای غیرقابل اشتعال" },
    ralCode: "RAL 1003",
    bgHex: "#F9A800",
    textHex: "#000000",
    accentRalCode: "RAL 9005",
    accentHex: "#0A0A0A",
    notes: {
      en: "N₂, CO₂, Ar — black accent band",
      fa: "نیتروژن، CO₂ و آرگون — نوار مشکی",
    },
  },
  {
    id: "din-6",
    groupCode: "Group 6",
    fluidGroup: { en: "Acids", fa: "اسیدها" },
    ralCode: "RAL 2004",
    bgHex: "#E25303",
    textHex: "#FFFFFF",
    notes: { en: "H₂SO₄, HCl, HNO₃ dosing & transfer", fa: "اسید سولفوریک، کلریدریک و نیتریک" },
  },
  {
    id: "din-7",
    groupCode: "Group 7",
    fluidGroup: { en: "Alkalis / Caustics", fa: "قلیاها و بازها" },
    ralCode: "RAL 4001",
    bgHex: "#6D3F5B",
    textHex: "#FFFFFF",
    notes: { en: "NaOH, KOH, ammonia water", fa: "سود سوزآور و محلول‌های قلیایی" },
  },
  {
    id: "din-8",
    groupCode: "Group 8",
    fluidGroup: { en: "Combustible Liquids", fa: "مایعات قابل اشتعال" },
    ralCode: "RAL 8001",
    bgHex: "#955F20",
    textHex: "#FFFFFF",
    notes: { en: "Diesel, lube oil, hydraulic & fuel oil", fa: "گازوئیل، روغن و سوخت مایع" },
  },
  {
    id: "din-9",
    groupCode: "Group 9",
    fluidGroup: { en: "Non-Combustible Liquids", fa: "مایعات غیرقابل اشتعال" },
    ralCode: "RAL 9005",
    bgHex: "#0A0A0A",
    textHex: "#FFFFFF",
    notes: {
      en: "Glycol, brine, non-flammable aqueous chemical solutions",
      fa: "گلیکول، آب‌نمک و محلول‌های مایع غیرقابل اشتعال",
    },
  },
  {
    id: "din-fire",
    groupCode: "Fire",
    fluidGroup: { en: "Fire-Fighting Water", fa: "آب آتش‌نشانی" },
    ralCode: "RAL 3000",
    bgHex: "#AF2B1E",
    textHex: "#FFFFFF",
    notes: {
      en: "Dedicated red fire-water ring mains (DIN 2403)",
      fa: "خطوط رینگ آتش‌نشانی (DIN 2403)",
    },
  },
];
