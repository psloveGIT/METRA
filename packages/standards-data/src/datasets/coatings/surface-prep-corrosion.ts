import { defineStandardRef } from "@metra/engineering-core";
import type {
  CoatingSystemEntry,
  CorrosivityCategory,
  GalvanicEntry,
  PreservationClassEntry,
  SurfacePrepGrade,
} from "@metra/engineering-core/coatings";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 8501-1",
  edition: "2007",
  publisher: "ISO",
  clause: "Preparation of Steel Substrates — Visual Assessment of Surface Cleanliness",
  clauseFa: "آماده‌سازی سطح فولاد — ارزیابی چشمی تمیزی سطح (Sa 3 تا St 2)",
  notes:
    "International visual cleanliness grades for blast-cleaned (Sa) and hand/power-tool cleaned (St) steel substrates.",
  notesFa: "درجه‌بندی بین‌المللی تمیزی چشمی سطوح سندبلاست‌شده (Sa) و ابزارزنی‌شده (St) پیش از پوشش‌دهی.",
  verifiedByTest: true,
});

export const SSPC_NACE_PREP_REF = defineStandardRef({
  standard: "SSPC-SP / NACE",
  edition: "2020",
  publisher: "SSPC",
  clause: "Joint Surface Preparation Standards (SP 1, SP 2, SP 3, SP 5, SP 6, SP 7, SP 10)",
  clauseFa: "استانداردهای مشترک آماده‌سازی سطح (SP 1 تا SP 10 و NACE No. 1–4)",
  notes:
    "Cross-reference between SSPC/AMPP surface preparation specifications and NACE No. 1–4 visual cleanliness definitions.",
  notesFa: "تطبیق استانداردهای آماده‌سازی سطح SSPC/AMPP با درجه‌بندی NACE No. 1 تا No. 4.",
  verifiedByTest: true,
});

export const CORROSION_REF = defineStandardRef({
  standard: "ISO 12944-2/5/9",
  edition: "2018",
  publisher: "ISO",
  clause: "Corrosivity Categories (C1–CX, Im1–Im4) & Protective Paint Systems",
  clauseFa: "رده‌های خوردگی (C1–CX و Im1–Im4) و سیستم‌های پوشش محافظتی",
  notes:
    "Edition years: Part 2 (2017), Part 5 (2019), Part 9 (2018). 1-year carbon steel mass/thickness loss ranges and industrial/offshore multi-coat systems. In Iranian practice, IPS-M-TP-100 governs paint/coating materials.",
  notesFa:
    "سال ویرایش بخش‌ها: بخش 2 (2017)، بخش 5 (2019)، بخش 9 (2018). نرخ خوردگی سالانه فولاد کربنی و سیستم‌های رنگ چندلایه؛ در پروژه‌های ایران، IPS-M-TP-100 مرجع مواد رنگ است.",
  verifiedByTest: true,
});

export const GALVANIC_REF = defineStandardRef({
  standard: "ASTM G82",
  edition: "1998 (R2021)",
  publisher: "ASTM",
  clause: "Standard Guide for Development and Use of a Galvanic Series",
  clauseFa: "راهنمای توسعه و کاربرد سری گالوانیک برای پیش‌بینی خوردگی",
  notes:
    "Approximate corrosion potential ranges (V vs SCE) in ambient flowing seawater for predicting galvanic couples.",
  notesFa:
    "بازه تقریبی پتانسیل خوردگی (V vs SCE) در آب دریای جاری جهت پیش‌بینی رفتار آند و کاتد در جفت‌فلزات.",
  verifiedByTest: true,
});

export const PRESERVATION_REF = defineStandardRef({
  standard: "IPS-G-GN-200",
  edition: "Rev. 1",
  publisher: "IPS",
  clause: "Equipment Packaging, Storage & Preservation Classes (A–D)",
  clauseFa: "بسته‌بندی، انبارداری و کلاس‌های حفظ و نگهداری تجهیزات (A تا D)",
  notes:
    "Iranian Petroleum Standard IPS-G-GN-200 (General Standard for Packaging, Preservation, Marking and Shipping) for plant equipment.",
  notesFa:
    "استاندارد نفت ایران IPS-G-GN-200 برای بسته‌بندی، حفاظت، انبارداری و حمل تجهیزات صنعتی و پالایشگاهی.",
  verifiedByTest: true,
});

export const ASTM_D3951_REF = defineStandardRef({
  standard: "ASTM D3951",
  edition: "2018",
  publisher: "ASTM",
  clause: "Standard Practice for Commercial Packaging",
  clauseFa: "روش استاندارد بسته‌بندی تجاری و حفاظت موقت تجهیزات",
  notes:
    "Complementary commercial packaging and temporary preservation guidance for industrial equipment storage and transit.",
  notesFa: "راهنمای تکمیلی بسته‌بندی تجاری، کنترل رطوبت و حفاظت موقت تجهیزات در حمل‌ونقل و انبار.",
  verifiedByTest: true,
});

export const SURFACE_PREP_GRADES: readonly SurfacePrepGrade[] = [
  {
    id: "prep-sa3",
    iso8501: "Sa 3",
    sspc: "SSPC-SP 5",
    nace: "NACE No. 1",
    title: { en: "White Metal Blast Cleaning", fa: "سندبلاست فلز سفید (کامل‌ترین)" },
    profileRzUm: "50–100 µm",
    description: {
      en: "100% free of oil, grease, dirt, mill scale, rust, and paint; uniform metallic color.",
      fa: "۱۰۰٪ عاری از روغن، چربی، پوسته اکسیدی، زنگ و رنگ با سطح فلزی کاملاً یکنواخت.",
    },
    typicalCoatings: {
      en: "Inorganic zinc silicate, tank linings, subsea/immersion coatings",
      fa: "سیلیکات روی غیرآلی، لاینینگ مخازن و پوشش‌های غوطه‌ور/دریایی",
    },
  },
  {
    id: "prep-sa25",
    iso8501: "Sa 2½",
    sspc: "SSPC-SP 10",
    nace: "NACE No. 2",
    title: { en: "Near-White Blast Cleaning", fa: "سندبلاست نزدیک به سفید" },
    profileRzUm: "40–85 µm",
    description: {
      en: "At least 95% of each unit area free of visible residues; slight shadows/stains allowed.",
      fa: "حداقل ۹۵٪ سطح عاری از هرگونه آلودگی و زنگ؛ تنها سایه و لکه بسیار جزئی مجاز است.",
    },
    typicalCoatings: {
      en: "Zinc-rich epoxy, C4/C5/CX heavy industrial & power-plant systems",
      fa: "اپوکسی غنی از روی و سیستم‌های سنگین صنعتی و نیروگاهی C4/C5/CX",
    },
  },
  {
    id: "prep-sa2",
    iso8501: "Sa 2",
    sspc: "SSPC-SP 6",
    nace: "NACE No. 3",
    title: { en: "Commercial Blast Cleaning", fa: "سندبلاست تجاری" },
    profileRzUm: "35–75 µm",
    description: {
      en: "At least 66% free of visible residues; tightly adhering mill scale/rust staining allowed.",
      fa: "حداقل دو سوم سطح عاری از زنگ و آلودگی؛ لکه‌های چسبیده جزئی مجاز است.",
    },
    typicalCoatings: {
      en: "C2/C3 structural steel, general epoxy or alkyd maintenance systems",
      fa: "سازه فولادی C2/C3 و پوشش‌های عمومی اپوکسی یا آلکید",
    },
  },
  {
    id: "prep-sa1",
    iso8501: "Sa 1",
    sspc: "SSPC-SP 7",
    nace: "NACE No. 4",
    title: { en: "Light / Brush-Off Blast", fa: "سندبلاست سبک (براش‌آف)" },
    profileRzUm: "20–40 µm",
    description: {
      en: "Removes loose mill scale, loose rust, and loose paint; tight coatings may remain.",
      fa: "زنگ و رنگ‌های شل را حذف می‌کند؛ لایه‌های کاملاً چسبیده می‌توانند باقی بمانند.",
    },
    typicalCoatings: {
      en: "Surface-tolerant epoxy over intact aged coatings (sweep blasting)",
      fa: "اپوکسی سطح‌پذیر روی پوشش قدیمی سالم (Sweep blast)",
    },
  },
  {
    id: "prep-st3",
    iso8501: "St 3",
    sspc: "SSPC-SP 3",
    nace: "—",
    title: { en: "Very Thorough Power-Tool Cleaning", fa: "تمیزکاری بسیار کامل با ابزار برقی" },
    profileRzUm: "Low / N/A",
    profileRzLabel: { en: "Low / N/A", fa: "کم / تعریف‌نشده" },
    description: {
      en: "Power wire brushing / grinding removes all loose scale, rust, and paint to a slight sheen.",
      fa: "برس سیمی برقی/سنگ‌زنی تا حذف کامل زنگ‌های شل و ایجاد درخشش جزئی فلز.",
    },
    typicalCoatings: {
      en: "Maintenance spot repairs with high-build epoxy mastic primers",
      fa: "تعمیرات موضعی با آستر اپوکسی ماستیک سطح‌پذیر",
    },
  },
  {
    id: "prep-st2",
    iso8501: "St 2",
    sspc: "SSPC-SP 2",
    nace: "—",
    title: { en: "Thorough Hand & Power-Tool Cleaning", fa: "تمیزکاری دستی و برقی کامل" },
    profileRzUm: "Low / N/A",
    profileRzLabel: { en: "Low / N/A", fa: "کم / تعریف‌نشده" },
    description: {
      en: "Hand scraping and wire brushing removing loose mill scale, rust, and foreign matter.",
      fa: "کاردک و برس‌زنی دستی برای حذف پوسته اکسیدی و زنگ‌زدگی شل.",
    },
    typicalCoatings: {
      en: "Interior C1/C2 touch-up alkyd or surface-tolerant mastic",
      fa: "ترمیم داخلی C1/C2 با آلکید یا ماستیک",
    },
  },
  {
    id: "prep-sp1",
    iso8501: "— (Pre-clean)",
    iso8501Label: { en: "— (Pre-clean)", fa: "— (پیش‌تمیزکاری)" },
    sspc: "SSPC-SP 1",
    nace: "—",
    title: {
      en: "Solvent Cleaning (Mandatory Step 0)",
      fa: "چربی‌زدایی با حلال (مرحله صفر الزامی)",
    },
    profileRzUm: "—",
    description: {
      en: "Removes oil, grease, dirt, drawing compounds & soluble contaminants BEFORE any blast/tool prep.",
      fa: "حذف روغن، گریس و آلودگی‌ها پیش از شروع هرگونه سندبلاست یا ابزارزنی.",
    },
    typicalCoatings: {
      en: "Mandatory pre-step for all ISO 8501 / SSPC coating systems",
      fa: "پیش‌نیاز الزامی تمام سیستم‌های پوشش ISO 8501 / SSPC",
    },
  },
];

export const CORROSIVITY_CATEGORIES: readonly CorrosivityCategory[] = [
  {
    id: "corr-c1",
    code: "C1",
    environmentType: "atmospheric",
    level: { en: "Very Low", fa: "بسیار کم" },
    steelLossUmYr: "≤ 1.3",
    massLossGm2Yr: "≤ 10",
    environments: {
      en: "Heated indoor offices, dry clean control rooms",
      fa: "فضای داخلی دارای گرمایش، اتاق کنترل خشک",
    },
  },
  {
    id: "corr-c2",
    code: "C2",
    environmentType: "atmospheric",
    level: { en: "Low", fa: "کم" },
    steelLossUmYr: "1.3–25",
    massLossGm2Yr: "10–200",
    environments: {
      en: "Rural areas with low pollution; unheated warehouses",
      fa: "مناطق روستایی کم‌آلودگی و انبارهای بدون گرمایش",
    },
  },
  {
    id: "corr-c3",
    code: "C3",
    environmentType: "atmospheric",
    level: { en: "Medium", fa: "متوسط" },
    steelLossUmYr: "25–50",
    massLossGm2Yr: "200–400",
    environments: {
      en: "Urban/light industrial SO₂, indoor high-humidity plants",
      fa: "مناطق شهری، صنعتی سبک و سالن‌های مرطوب",
    },
  },
  {
    id: "corr-c4",
    code: "C4",
    environmentType: "atmospheric",
    level: { en: "High", fa: "زیاد" },
    steelLossUmYr: "50–80",
    massLossGm2Yr: "400–650",
    environments: {
      en: "Industrial areas, coastal zones (moderate salinity), chemical plants",
      fa: "مناطق صنعتی، ساحلی با شوری متوسط و واحدهای شیمیایی",
    },
  },
  {
    id: "corr-c5",
    code: "C5",
    environmentType: "atmospheric",
    level: { en: "Very High", fa: "بسیار زیاد" },
    steelLossUmYr: "80–200",
    massLossGm2Yr: "650–1500",
    environments: {
      en: "Heavy industrial, high-humidity aggressive coastal & cooling towers",
      fa: "صنعتی سنگین، ساحلی بسیار مرطوب و اطراف برج خنک‌کننده",
    },
  },
  {
    id: "corr-cx",
    code: "CX",
    environmentType: "atmospheric",
    level: { en: "Extreme", fa: "فوق‌العاده شدید" },
    steelLossUmYr: "200–700",
    massLossGm2Yr: "1500–5500",
    environments: {
      en: "Offshore marine splash/salt spray, extreme subtropical chemical plants",
      fa: "پلتفرم‌های فراساحلی، پاشش آب دریا و محیط‌های شیمیایی فوق‌خورنده",
    },
  },
  {
    id: "corr-im1",
    code: "Im1",
    environmentType: "immersion",
    level: { en: "Fresh Water", fa: "آب شیرین" },
    steelLossUmYr: "Immersion",
    massLossGm2Yr: "—",
    environments: {
      en: "River installations, hydroelectric & fresh water tanks",
      fa: "تأسیسات رودخانه‌ای، نیروگاه برق‌آبی و مخازن آب شیرین",
    },
  },
  {
    id: "corr-im2",
    code: "Im2",
    environmentType: "immersion",
    level: { en: "Sea / Brackish Water", fa: "آب دریا / لب‌شور" },
    steelLossUmYr: "Immersion",
    massLossGm2Yr: "—",
    environments: {
      en: "Harbor structures, sluice gates, seawater cooling intakes",
      fa: "سازه‌های بندری، دریچه‌ها و حوضچه‌های آبگیر دریایی",
    },
  },
  {
    id: "corr-im3",
    code: "Im3",
    environmentType: "immersion",
    level: { en: "Soil (Buried)", fa: "مدفون در خاک" },
    steelLossUmYr: "Buried",
    massLossGm2Yr: "—",
    environments: {
      en: "Buried tanks, steel piles & underground piping",
      fa: "مخازن مدفون، شمع‌های فولادی و خطوط لوله زیرزمینی",
    },
  },
  {
    id: "corr-im4",
    code: "Im4",
    environmentType: "immersion",
    level: { en: "Sea or brackish water + CP", fa: "آب دریا یا لب‌شور با حفاظت کاتدی (CP)" },
    steelLossUmYr: "Seawater + CP",
    massLossGm2Yr: "—",
    environments: {
      en: "Offshore submerged/splash structures in sea or brackish water with cathodic protection (ISO 12944-2:2017 / 12944-9)",
      fa: "سازه‌های غوطه‌ور در آب دریا یا لب‌شور دارای حفاظت کاتدی (ISO 12944-2:2017 / 12944-9)",
    },
  },
];

export const COATING_SYSTEMS: readonly CoatingSystemEntry[] = [
  {
    id: "sys-c3-h",
    code: "ISO12944-C3H",
    corrosivity: "C3",
    durability: "H",
    surfacePrep: "Sa 2½",
    coatsCount: "2",
    ndftUm: "200",
    primer: { en: "Epoxy Zinc Phosphate (140 µm)", fa: "آستر اپوکسی زینک‌فسفات (140 µm)" },
    intermediate: { en: "—", fa: "—" },
    topcoat: { en: "Aliphatic Polyurethane (60 µm)", fa: "رویه پلی‌یورتان آلیفاتیک (60 µm)" },
    notes: {
      en: "High durability (15–25 yr) indoor/light industrial structural steel (ISO 12944-5:2019 Table B.3 non-Zn(R) system: 200 µm NDFT).",
      fa: "دوام بالا (15–25 سال) برای اسکلت فلزی صنعتی سبک و شهری (ضخامت 200 µm مطابق جدول B.3 از ISO 12944-5:2019).",
    },
  },
  {
    id: "sys-c4-h",
    code: "ISO12944-C4H",
    corrosivity: "C4",
    durability: "H",
    surfacePrep: "Sa 2½",
    coatsCount: "3",
    ndftUm: "240",
    primer: { en: "Zinc-Rich Epoxy (60 µm)", fa: "آستر اپوکسی غنی از روی (60 µm)" },
    intermediate: { en: "Epoxy MIO / Build Coat (120 µm)", fa: "میانی اپوکسی MIO (120 µm)" },
    topcoat: { en: "Aliphatic Polyurethane (60 µm)", fa: "رویه پلی‌یورتان آلیفاتیک (60 µm)" },
    notes: {
      en: "Standard industrial/refinery exterior system (15–25 yr).",
      fa: "سیستم استاندارد فضای باز پالایشگاه و نیروگاه (15–25 سال).",
    },
  },
  {
    id: "sys-c5-h",
    code: "ISO12944-C5H",
    corrosivity: "C5",
    durability: "H",
    surfacePrep: "Sa 2½",
    coatsCount: "3",
    ndftUm: "320",
    primer: { en: "Zinc-Rich Epoxy (60 µm)", fa: "آستر اپوکسی غنی از روی (60 µm)" },
    intermediate: { en: "High-Build Epoxy MIO (200 µm)", fa: "میانی اپوکسی MIO ضخیم (200 µm)" },
    topcoat: { en: "Aliphatic Polyurethane (60 µm)", fa: "رویه پلی‌یورتان آلیفاتیک (60 µm)" },
    notes: {
      en: "Heavy coastal / chemical / cooling-tower service (15–25 yr).",
      fa: "محیط ساحلی سنگین، شیمیایی و برج خنک‌کننده (15–25 سال).",
    },
  },
  {
    id: "sys-c5-vh",
    code: "ISO12944-C5VH",
    corrosivity: "C5",
    durability: "VH",
    surfacePrep: "Sa 2½",
    coatsCount: "3",
    ndftUm: "360",
    primer: { en: "Inorganic Zinc Silicate (75 µm)", fa: "آستر زینک سیلیکات غیرآلی (75 µm)" },
    intermediate: { en: "Epoxy MIO Tie + Build (225 µm)", fa: "میانی اپوکسی MIO (225 µm)" },
    topcoat: { en: "Polysiloxane / PU (60 µm)", fa: "رویه پلی‌سیلوکسان / پلی‌یورتان (60 µm)" },
    notes: {
      en: "Very high durability (> 25 yr) critical power-plant steel.",
      fa: "دوام بسیار بالا (بیش از 25 سال) برای سازه‌های حیاتی نیروگاه.",
    },
  },
  {
    id: "sys-cx-vh",
    code: "ISO12944-CXVH",
    corrosivity: "CX",
    durability: "VH",
    surfacePrep: "Sa 2½",
    coatsCount: "3",
    ndftUm: "420",
    primer: { en: "Zinc-Rich Epoxy (60 µm)", fa: "آستر اپوکسی غنی از روی (60 µm)" },
    intermediate: {
      en: "Glass-Flake / HB Epoxy (300 µm)",
      fa: "میانی اپوکسی ضخیم / گلس‌فلیک (300 µm)",
    },
    topcoat: { en: "Aliphatic Polyurethane (60 µm)", fa: "رویه پلی‌یورتان آلیفاتیک (60 µm)" },
    notes: {
      en: "Offshore marine atmospheric / extreme chemical zone governed by ISO 12944-9:2018 (excluded from ISO 12944-5:2019; NORSOK-aligned).",
      fa: "فراساحل دریایی و مناطق شیمیایی فوق‌خورنده تحت ISO 12944-9:2018 (خارج از دامنه ISO 12944-5:2019؛ هم‌راستا با NORSOK).",
    },
  },
  {
    id: "sys-im2-h",
    code: "ISO12944-Im2H",
    corrosivity: "Im2",
    durability: "H",
    surfacePrep: "Sa 2½",
    coatsCount: "2",
    ndftUm: "400",
    primer: { en: "High-Build Epoxy Immersion (200 µm)", fa: "اپوکسی غوطه‌وری لایه اول (200 µm)" },
    intermediate: { en: "—", fa: "—" },
    topcoat: {
      en: "High-Build Epoxy / Glass-Flake (200 µm)",
      fa: "اپوکسی غوطه‌وری / گلس‌فلیک (200 µm)",
    },
    notes: {
      en: "Seawater immersion & ballast/intake steel compatible with CP.",
      fa: "غوطه‌وری آب دریا و سازگار با سیستم حفاظت کاتدی (CP).",
    },
  },
  {
    id: "sys-ht-al",
    code: "HT-SILICONE-400",
    corrosivity: "C4",
    durability: "H",
    surfacePrep: "Sa 2½",
    coatsCount: "2",
    ndftUm: "50",
    primer: { en: "High-Temp Silicone Al (25 µm)", fa: "سیلیکون آلومینیوم دمای بالا (25 µm)" },
    intermediate: { en: "—", fa: "—" },
    topcoat: { en: "High-Temp Silicone Al (25 µm)", fa: "سیلیکون آلومینیوم دمای بالا (25 µm)" },
    notes: {
      en: "Exhaust stacks, boiler ducts & hot piping up to ~400–540 °C (non-ISO 12944-5).",
      fa: "دودکش‌ها و خطوط داغ تا 400–540 °C (خارج از محدوده دمایی ISO 12944).",
    },
  },
];

export const GALVANIC_SERIES: readonly GalvanicEntry[] = [
  {
    id: "galv-mg",
    alloy: { en: "Magnesium (pure / AZ31)", fa: "منیزیم (آند فداکار)" },
    code: "Mg",
    minVSce: "-1.70",
    maxVSce: "-1.55",
    midVSce: "-1.63",
    notes: { en: "Most active (sacrificial anodes)", fa: "فعال‌ترین فلز (آند فداکار)" },
  },
  {
    id: "galv-zn",
    alloy: { en: "Zinc (hot-dip galvanized)", fa: "روی (گالوانیزه گرم)" },
    code: "Zn",
    minVSce: "-1.08",
    maxVSce: "-0.98",
    midVSce: "-1.03",
    notes: { en: "Common sacrificial coating/anode", fa: "پوشش گالوانیزه و آند فداکار" },
  },
  {
    id: "galv-al-5083",
    alloy: { en: "Aluminum 5083 / 6061", fa: "آلومینیوم 5083 / 6061" },
    code: "Al",
    minVSce: "-0.95",
    maxVSce: "-0.75",
    midVSce: "-0.85",
    notes: {
      en: "Avoid bare contact with Cu or SS in seawater",
      fa: "عدم تماس مستقیم با مس/استیل در آب دریا",
    },
  },
  {
    id: "galv-cs",
    alloy: { en: "Carbon Steel (A36 / A106)", fa: "فولاد کربنی (A36 / A106)" },
    code: "CS",
    minVSce: "-0.72",
    maxVSce: "-0.60",
    midVSce: "-0.66",
    notes: {
      en: "Corrodes rapidly if coupled to large SS cathode",
      fa: "خوردگی سریع کنار کاتد بزرگ استنلس",
    },
  },
  {
    id: "galv-ci",
    alloy: { en: "Cast Iron (grey / ductile)", fa: "چدن (خاکستری / داکتیل)" },
    code: "CI",
    minVSce: "-0.70",
    maxVSce: "-0.60",
    midVSce: "-0.65",
    notes: {
      en: "Prone to graphitic corrosion near noble alloys",
      fa: "مستعد خوردگی گرافیتی کنار آلیاژ نجیب",
    },
  },
  {
    id: "galv-304-act",
    alloy: { en: "AISI 304 (Active / crevice)", fa: "استنلس 304 (فعال / شیاری)" },
    code: "304-A",
    minVSce: "-0.55",
    maxVSce: "-0.45",
    midVSce: "-0.50",
    state: "active",
    notes: {
      en: "Oxygen-depleted crevices or stagnant seawater",
      fa: "در شیارها یا آب دریای راکد",
    },
  },
  {
    id: "galv-316-act",
    alloy: { en: "AISI 316L (Active / crevice)", fa: "استنلس 316L (فعال / شیاری)" },
    code: "316L-A",
    minVSce: "-0.50",
    maxVSce: "-0.40",
    midVSce: "-0.45",
    state: "active",
    notes: { en: "Active depassivated state", fa: "حالت فعال بدون لایه پسیو" },
  },
  {
    id: "galv-brass",
    alloy: { en: "Yellow Brass (C36000 / C26000)", fa: "برنج (C36000)" },
    code: "Brass",
    minVSce: "-0.40",
    maxVSce: "-0.26",
    midVSce: "-0.33",
    notes: { en: "Susceptible to dezincification", fa: "مستعد روی‌زدایی در آب دریا" },
  },
  {
    id: "galv-cu",
    alloy: { en: "Copper (C11000 / C12200)", fa: "مس (C11000)" },
    code: "Cu",
    minVSce: "-0.36",
    maxVSce: "-0.28",
    midVSce: "-0.32",
    notes: {
      en: "Highly cathodic relative to Al/Zn/steel",
      fa: "به‌شدت کاتدی نسبت به فولاد و آلومینیوم",
    },
  },
  {
    id: "galv-bronze",
    alloy: { en: "Nickel-Aluminum Bronze", fa: "برنز نیکل-آلومینیوم" },
    code: "NAB",
    minVSce: "-0.28",
    maxVSce: "-0.18",
    midVSce: "-0.23",
    notes: { en: "Seawater valves, pumps & propellers", fa: "شیرآلات و پروانه پمپ آب دریا" },
  },
  {
    id: "galv-304-pass",
    alloy: { en: "AISI 304 (Passive)", fa: "استنلس 304 (پسیو)" },
    code: "304-P",
    minVSce: "-0.12",
    maxVSce: "-0.02",
    midVSce: "-0.07",
    state: "passive",
    notes: { en: "Aerated flowing condition", fa: "در محیط هوادهی و جریان" },
  },
  {
    id: "galv-monel",
    alloy: { en: "Monel 400 (N04400)", fa: "مونل 400" },
    code: "N04400",
    minVSce: "-0.10",
    maxVSce: "-0.02",
    midVSce: "-0.06",
    notes: { en: "Fastener & shaft alloy for marine service", fa: "پیچ و شفت سرویس دریایی" },
  },
  {
    id: "galv-316-pass",
    alloy: { en: "AISI 316L (Passive)", fa: "استنلس 316L (پسیو)" },
    code: "316L-P",
    minVSce: "-0.08",
    maxVSce: "0.02",
    midVSce: "-0.03",
    state: "passive",
    notes: {
      en: "Standard stainless bolt/tubing reference",
      fa: "مرجع متداول پیچ و تیوبینگ استیل",
    },
  },
  {
    id: "galv-2205",
    alloy: { en: "Duplex 2205 / Inconel 625", fa: "دوپلکس 2205 / اینکونل 625" },
    code: "2205/625",
    minVSce: "-0.04",
    maxVSce: "0.08",
    midVSce: "0.02",
    state: "passive",
    notes: { en: "Noble passive high-alloy steels", fa: "آلیاژهای نجیب مقاوم به پیتینگ" },
  },
  {
    id: "galv-ti",
    alloy: { en: "Titanium (Gr. 2 / Gr. 5)", fa: "تیتانیوم (Gr. 2 / Gr. 5)" },
    code: "Ti",
    minVSce: "-0.05",
    maxVSce: "0.06",
    midVSce: "0.01",
    state: "passive",
    notes: {
      en: "Very noble; accelerates attack on Al/CS/Cu (ASTM G82 Fig. 1 flowing seawater)",
      fa: "بسیار نجیب؛ باعث خوردگی سریع آلومینیوم و فولاد (نمودار 1 استاندارد ASTM G82)",
    },
  },
  {
    id: "galv-graphite",
    alloy: { en: "Graphite (gaskets / packing)", fa: "گرافیت (گسکت / پکینگ)" },
    code: "Gr",
    minVSce: "0.20",
    maxVSce: "0.35",
    midVSce: "0.28",
    notes: {
      en: "Most noble; graphite packing can pit SS stems",
      fa: "نجیب‌ترین ماده؛ خطر پیتینگ شفت استنلس",
    },
  },
];

export const PRESERVATION_CLASSES: readonly PreservationClassEntry[] = [
  {
    id: "pres-a",
    classCode: "A",
    title: {
      en: "Class A — Indoor Climate-Controlled",
      fa: "کلاس A — انبار سرپوشیده با کنترل دما و رطوبت",
    },
    storageConditions: {
      en: "Enclosed HVAC warehouse; clean, dust-free, vibration-isolated.",
      fa: "سوله کاملاً مسقف با تهویه مطبوع، بدون گردوغبار و لرزش.",
    },
    rhLimit: "≤ 50% RH",
    tempRange: "+15 to +27 °C",
    methods: {
      en: "Original sealed packaging, silica gel desiccant inside panels, space heaters connected for large HV motors, quarterly shaft rotation.",
      fa: "بسته‌بندی اصلی پلمپ، سیلیکاژل داخل تابلوها، روشن‌کردن هیتر ضدمیعان موتورهای بزرگ و چرخاندن فصلی شفت.",
    },
    inspectionInterval: { en: "Every 3–6 months", fa: "هر ۳ تا ۶ ماه" },
    equipmentExamples: {
      en: "PLC/DCS racks, precision transmitters, analyzers, electronics, spares",
      fa: "رک‌های PLC/DCS، ترانسمیترهای دقیق، آنالایزرها و بردهای الکترونیکی",
    },
  },
  {
    id: "pres-b",
    classCode: "B",
    title: {
      en: "Class B — Covered Unheated Warehouse",
      fa: "کلاس B — سوله مسقف بدون کنترل حرارت",
    },
    storageConditions: {
      en: "Roofed warehouse with paved floor protecting from direct rain and sun.",
      fa: "انبار دارای سقف و کف‌سازی، محافظت‌شده در برابر باران و تابش مستقیم.",
    },
    rhLimit: "≤ 70% RH (ambient)",
    tempRange: "+2 to +45 °C",
    methods: {
      en: "VCI vapor corrosion inhibitor wraps, light rust-preventive oil on machined faces, flanged nozzle blinds, monthly shaft rotation (90°–120°).",
      fa: "پوشش VCI ضدخوردگی، روغن محافظ روی سطوح ماشین‌کاری‌شده، درپوش فلنج‌ها و چرخش ماهانه شفت.",
    },
    inspectionInterval: { en: "Every 3 months", fa: "هر ۳ ماه" },
    equipmentExamples: {
      en: "LV motors, control valves, pumps, switchgear cubicles, cables",
      fa: "موتورهای فشارضعیف، شیرآلات کنترلی، پمپ‌ها، تابلو برق و کابل‌ها",
    },
  },
  {
    id: "pres-c",
    classCode: "C",
    title: {
      en: "Class C — Outdoor Covered / Crated",
      fa: "کلاس C — محوطه باز با پوشش برزنتی یا صندوق",
    },
    storageConditions: {
      en: "Raised wooden pallets/sleepers (> 150 mm off ground) under breathable waterproof tarpaulin.",
      fa: "روی پالت یا تراورس چوبی (حداقل 150 mm از زمین) زیر چادر برزنتی ضدآب با تهویه.",
    },
    rhLimit: "Ambient (ventilated)",
    tempRange: "−20 to +55 °C",
    methods: {
      en: "Desiccant bags + humidity indicators, VCI coating on internal bearings, blind flanges on all openings, positive nitrogen purge (0.3–0.5 bar g) for exchangers/vessels.",
      fa: "بسته‌های سیلیکاژل، روغن VCI یاتاقان‌ها، فلنج کور تمام نازل‌ها و تزریق نیتروژن خشک (0.3–0.5 bar g) برای مبدل‌ها.",
    },
    inspectionInterval: { en: "Monthly", fa: "ماهانه" },
    equipmentExamples: {
      en: "Heat exchangers, skids, large API valves, transformers, compressors",
      fa: "مبدل‌های حرارتی، اسکیدها، شیرآلات بزرگ API، ترانسفورماتور و کمپرسور",
    },
  },
  {
    id: "pres-d",
    classCode: "D",
    title: {
      en: "Class D — Open Yard Storage",
      fa: "کلاس D — محوطه کاملاً باز",
    },
    storageConditions: {
      en: "Well-drained hardstanding area, sloped for rainwater runoff, elevated on sleepers.",
      fa: "محوطه مسطح با زهکشی مناسب، شیب‌بندی جهت تخلیه آب باران روی ساپورت چوبی.",
    },
    rhLimit: "Open atmosphere",
    tempRange: "Full site ambient",
    methods: {
      en: "Plastic end-caps on all pipes, external temporary weldable/primer coating, UV-stable banding, segregate carbon steel from stainless to prevent iron contamination.",
      fa: "درپوش پلاستیکی دو سر لوله‌ها، آستر محافظ، جداسازی کامل فولاد کربنی از استنلس جهت جلوگیری از آلودگی آهنی.",
    },
    inspectionInterval: { en: "Every 1–3 months", fa: "هر ۱ تا ۳ ماه" },
    equipmentExamples: {
      en: "Structural steel, line pipes, castings, bare steel plates, cable drums",
      fa: "اسکلت فلزی، لوله‌ها، ورق‌های فولادی و قرقره‌های کابل",
    },
  },
];
