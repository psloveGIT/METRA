import { defineStandardRef } from "@metra/engineering-core";
import type {
  GdtCharacteristicEntry,
  GdtModifierEntry,
} from "@metra/engineering-core/reference-wiki";

export const STANDARD_REF = defineStandardRef({
  standard: "ASME Y14.5 / ISO 1101",
  edition: "2018 / 2017",
  publisher: "ASME",
  clause: "Geometric Dimensioning & Tolerancing (14 Characteristics & Modifiers)",
  clauseFa: "اندازه‌گذاری و تلرانس‌دهی هندسی (۱۴ مشخصه و اصلاح‌گرهای MMC/LMC/RFS)",
  notes:
    "Includes ASME Y14.5-2018 update notes on Concentricity and Symmetry (retained in ISO 1101:2017).",
  notesFa: "شامل یادداشت حذف هم‌مرکزی و تقارن در ASME Y14.5-2018 (حفظ‌شده در ISO 1101:2017).",
  verifiedByTest: true,
});

export const GDT_ASME_REF = defineStandardRef({
  standard: "ASME Y14.5",
  edition: "2018",
  publisher: "ASME",
  clause: "Dimensioning and Tolerancing — Feature Control Frames & Modifiers",
  clauseFa: "اندازه‌گذاری و تلرانس‌دهی هندسی — کادر کنترل مشخصه و اصلاح‌گرها",
  notes:
    "Rule #2 (RFS default) and 2018 removal of Concentricity & Symmetry in favor of Position/Profile.",
  notesFa:
    "قانون شماره ۲ (پیش‌فرض RFS) و جایگزینی هم‌مرکزی و تقارن با Position/Profile در ویرایش ۲۰۱۸.",
  verifiedByTest: true,
});

export const GDT_ISO_REF = defineStandardRef({
  standard: "ISO 1101",
  edition: "2017",
  publisher: "ISO",
  clause: "Geometrical Product Specifications (GPS) — Geometrical Tolerancing",
  clauseFa: "مشخصات هندسی محصول (GPS) — تلرانس‌دهی هندسی",
  notes: "Retains Concentricity/Coaxiality and Symmetry alongside all 14 GPS symbols.",
  notesFa: "تمام ۱۴ نماد هندسی از جمله هم‌محوری و تقارن در ISO 1101:2017 حفظ شده‌اند.",
  verifiedByTest: true,
});

export const GDT_CHARACTERISTICS: readonly GdtCharacteristicEntry[] = [
  // Form (4) — Datum NEVER allowed
  {
    id: "gdt-straightness",
    symbolKey: "straightness",
    category: "form",
    name: { en: "Straightness", fa: "راستای خط (صافی)" },
    datumRequirement: "never",
    toleranceZone: {
      en: "Two parallel lines or cylinder (with Ø)",
      fa: "دو خط موازی یا استوانه (با نماد Ø)",
    },
    standardNote: { en: "Form control — no datum allowed", fa: "کنترل فرم — فاقد دیتام" },
    exampleUse: { en: "Shaft axis bowing, valve stem", fa: "خمش محور شفت و ساقه شیر" },
  },
  {
    id: "gdt-flatness",
    symbolKey: "flatness",
    category: "form",
    name: { en: "Flatness", fa: "تختی سطح" },
    datumRequirement: "never",
    toleranceZone: { en: "Two parallel planes", fa: "دو صفحه موازی" },
    standardNote: { en: "Form control — no datum allowed", fa: "کنترل فرم — فاقد دیتام" },
    exampleUse: {
      en: "Flange gasket seating faces, bedplates",
      fa: "نشیمنگاه گسکت فلنج و بیس‌پلیت",
    },
  },
  {
    id: "gdt-circularity",
    symbolKey: "circularity",
    category: "form",
    name: { en: "Circularity (Roundness)", fa: "دایروی بودن (گردی)" },
    datumRequirement: "never",
    toleranceZone: {
      en: "Two concentric circles per cross-section",
      fa: "دو دایره هم‌مرکز در هر مقطع",
    },
    standardNote: { en: "Form control — no datum allowed", fa: "کنترل فرم — فاقد دیتام" },
    exampleUse: { en: "Bearing journals, pump shafts", fa: "محل نشیمن بلبرینگ روی شفت" },
  },
  {
    id: "gdt-cylindricity",
    symbolKey: "cylindricity",
    category: "form",
    name: { en: "Cylindricity", fa: "استوانه‌ای بودن" },
    datumRequirement: "never",
    toleranceZone: {
      en: "Two coaxial cylinders (entire length)",
      fa: "دو استوانه هم‌محور در کل طول",
    },
    standardNote: {
      en: "Combines roundness, straightness & taper",
      fa: "ترکیب گردی، صافی و مخروطیت",
    },
    exampleUse: {
      en: "Hydraulic cylinder bores, bearing seats",
      fa: "سیلندر هیدرولیک و نشیمنگاه دقیق",
    },
  },
  // Profile (2) — Datum optional
  {
    id: "gdt-profile-line",
    symbolKey: "profile-line",
    category: "profile",
    name: { en: "Profile of a Line", fa: "پروفیل خط" },
    datumRequirement: "optional",
    toleranceZone: {
      en: "2D envelope around true curve profile",
      fa: "بازه دو‌بعدی حول منحنی ایده‌آل",
    },
    standardNote: {
      en: "Datum optional; controls cross-section",
      fa: "دیتام اختیاری؛ کنترل یک مقطع",
    },
    exampleUse: { en: "Turbine blade airfoils, cams", fa: "مقطع پره توربین و بادامک" },
  },
  {
    id: "gdt-profile-surface",
    symbolKey: "profile-surface",
    category: "profile",
    name: { en: "Profile of a Surface", fa: "پروفیل سطح" },
    datumRequirement: "optional",
    toleranceZone: { en: "3D envelope enclosing true surface", fa: "بازه سه‌بعدی حول سطح ایده‌آل" },
    standardNote: {
      en: "Replaces concentricity/symmetry in 2018",
      fa: "جایگزین هم‌مرکزی و تقارن در ویرایش 2018",
    },
    exampleUse: {
      en: "Castings, impeller shrouds, complex housings",
      fa: "قطعات ریختگی و ایمپلر پمپ",
    },
  },
  // Orientation (3) — Datum REQUIRED
  {
    id: "gdt-angularity",
    symbolKey: "angularity",
    category: "orientation",
    name: { en: "Angularity", fa: "زاویه‌داری" },
    datumRequirement: "required",
    toleranceZone: {
      en: "Parallel planes/cylinder at basic angle",
      fa: "دو صفحه موازی با زاویه مرجع",
    },
    standardNote: {
      en: "Datum required (≠ 0° / 90°)",
      fa: "نیازمند دیتام (زوایای غیر 0 و 90 درجه)",
    },
    exampleUse: { en: "Angled nozzle ports, chamfer pads", fa: "نازل‌های زاویه‌دار و نشیمن‌های مورب" },
  },
  {
    id: "gdt-perpendicularity",
    symbolKey: "perpendicularity",
    category: "orientation",
    name: { en: "Perpendicularity", fa: "تعامد" },
    datumRequirement: "required",
    toleranceZone: {
      en: "Parallel planes or cylinder at 90°",
      fa: "دو صفحه موازی یا استوانه عمود 90°",
    },
    standardNote: {
      en: "Datum required; controls 90° orientation",
      fa: "نیازمند دیتام؛ کنترل زاویه 90°",
    },
    exampleUse: { en: "Flange face to pipe axis, seal faces", fa: "سطح فلنج نسبت به محور لوله" },
  },
  {
    id: "gdt-parallelism",
    symbolKey: "parallelism",
    category: "orientation",
    name: { en: "Parallelism", fa: "موازی بودن" },
    datumRequirement: "required",
    toleranceZone: {
      en: "Parallel planes/cylinder at 0° to datum",
      fa: "دو صفحه موازی یا استوانه با زاویه 0°",
    },
    standardNote: {
      en: "Datum required; controls orientation only",
      fa: "نیازمند دیتام؛ فقط جهت‌گیری",
    },
    exampleUse: { en: "Pump base feet, heat-exchanger tube sheets", fa: "پایه پمپ و تیوب‌شیت مبدل" },
  },
  // Location (3) — Datum REQUIRED
  {
    id: "gdt-position",
    symbolKey: "position",
    category: "location",
    name: { en: "True Position", fa: "موقعیت واقعی (Position)" },
    datumRequirement: "required",
    toleranceZone: {
      en: "Cylindrical zone around basic location",
      fa: "ناحیه استوانه‌ای حول مختصات پایه",
    },
    standardNote: {
      en: "Most used GD&T control; accepts MMC/LMC",
      fa: "پرکاربردترین نماد؛ پذیرش MMC/LMC",
    },
    exampleUse: { en: "Flange bolt-circle hole patterns", fa: "الگوی سوراخ‌های پیچ فلنج" },
  },
  {
    id: "gdt-concentricity",
    symbolKey: "concentricity",
    category: "location",
    name: { en: "Concentricity / Coaxiality", fa: "هم‌مرکزی / هم‌محوری" },
    datumRequirement: "required",
    toleranceZone: {
      en: "Median-point cylinder coaxial to datum",
      fa: "استوانه نقاط میانی هم‌محور با دیتام",
    },
    standardNote: {
      en: "Removed in ASME Y14.5-2018 (use Position/Runout); retained in ISO 1101:2017",
      fa: "در ASME Y14.5-2018 حذف شده (جایگزین: موقعیت/لنگی)؛ در ISO 1101 حفظ شده",
    },
    exampleUse: { en: "Legacy rotating shafts & sleeves", fa: "شفت‌ها و بوش‌های نقشه‌های قدیمی" },
  },
  {
    id: "gdt-symmetry",
    symbolKey: "symmetry",
    category: "location",
    name: { en: "Symmetry", fa: "تقارن" },
    datumRequirement: "required",
    toleranceZone: {
      en: "Parallel planes about datum center plane",
      fa: "دو صفحه موازی نسبت به صفحه میانی",
    },
    standardNote: {
      en: "Removed in ASME Y14.5-2018 (use Position/Profile); retained in ISO 1101:2017",
      fa: "در ASME Y14.5-2018 حذف شده (جایگزین: موقعیت/پروفیل)؛ در ISO 1101 حفظ شده",
    },
    exampleUse: {
      en: "Keyways & centered slots (ISO drawings)",
      fa: "جای خار و شیارهای متقارن (ISO)",
    },
  },
  // Runout (2) — Datum REQUIRED
  {
    id: "gdt-circular-runout",
    symbolKey: "circular-runout",
    category: "runout",
    name: { en: "Circular Runout (TIR)", fa: "لنگی دایره‌ای (TIR)" },
    datumRequirement: "required",
    toleranceZone: {
      en: "2D indicator swing per single revolution",
      fa: "بازه ساعت اندیکاتور در یک دور",
    },
    standardNote: {
      en: "Datum axis required; one cross-section",
      fa: "نیازمند محور دیتام؛ در هر مقطع",
    },
    exampleUse: {
      en: "Shaft shoulders, couplings, flywheels",
      fa: "پیشانی شفت، کوپلینگ و فلایویل",
    },
  },
  {
    id: "gdt-total-runout",
    symbolKey: "total-runout",
    category: "runout",
    name: { en: "Total Runout", fa: "لنگی کل" },
    datumRequirement: "required",
    toleranceZone: {
      en: "3D indicator swing across entire surface",
      fa: "بازه اندیکاتور در کل طول سطح",
    },
    standardNote: {
      en: "Controls form + orientation + coaxiality",
      fa: "کنترل هم‌زمان فرم، تعامد و هم‌محوری",
    },
    exampleUse: {
      en: "Mechanical seal faces, turbine rotors",
      fa: "سطوح مکانیکال‌سیل و روتور توربین",
    },
  },
];

export const GDT_MODIFIERS: readonly GdtModifierEntry[] = [
  {
    id: "mod-mmc",
    code: "MMC",
    symbol: "Ⓜ",
    name: { en: "Maximum Material Condition", fa: "حداکثر شرط ماده (MMC)" },
    description: {
      en: "Condition where feature holds the most material (largest shaft / smallest hole). Grants bonus tolerance for go/no-go gauging.",
      fa: "حالت بیشترین ماده (بزرگ‌ترین شفت / کوچک‌ترین سوراخ). تلرانس جایزه (Bonus) می‌دهد.",
    },
  },
  {
    id: "mod-lmc",
    code: "LMC",
    symbol: "Ⓛ",
    name: { en: "Least Material Condition", fa: "حداقل شرط ماده (LMC)" },
    description: {
      en: "Condition where feature holds the least material (smallest shaft / largest hole). Used to protect minimum wall thickness.",
      fa: "حالت کمترین ماده (کوچک‌ترین شفت / بزرگ‌ترین سوراخ). برای حفظ حداقل ضخامت دیواره.",
    },
  },
  {
    id: "mod-rfs",
    code: "RFS",
    symbol: "—",
    name: { en: "Regardless of Feature Size (Default)", fa: "مستقل از اندازه (پیش‌فرض)" },
    description: {
      en: "Rule #2 default in ASME Y14.5: stated tolerance applies at any produced size with zero bonus tolerance.",
      fa: "قانون پیش‌فرض ASME Y14.5: تلرانس بدون جایزه در تمام اندازه‌های ساخته‌شده اعمال می‌شود.",
    },
  },
];
