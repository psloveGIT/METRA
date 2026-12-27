import type { BilingualText } from "@metra/engineering-core";
import type { MaterialFamily, PrenTier, WeldabilityBand } from "@metra/engineering-core/materials";

export type MaterialsTab = "explorer" | "hardness" | "calculators";
export type MaterialFamilyFilter = "all" | MaterialFamily;

export const MATERIALS_COPY = {
  title: {
    fa: "مواد، متالورژی و پلیمرها",
    en: "Materials, Metallurgy & Polymers",
  },
  subtitle: {
    fa: "۴۳ گرید مرجع با معادل‌یاب ASTM / UNS / EN / DIN / JIS / ISIRI، تبدیل سختی ASTM E140 (HRC / HRB / HBW / HV / UTS)، PREN و معادل کربن",
    en: "43 verified grades with ASTM / UNS / EN / DIN / JIS / ISIRI lookup, ASTM E140 (HRC / HRB / HBW / HV / UTS) hardness conversion, PREN & Carbon Equivalent",
  },
  liveStatus: {
    fa: "۴۳ گرید استاندارد آماده",
    en: "43 Verified Grades Active",
  },
  tabs: {
    explorer: { fa: "کاوشگر مواد و معادل‌ها", en: "Materials Explorer" },
    hardness: { fa: "تبدیل سختی (ASTM E140)", en: "Hardness (ASTM E140)" },
    calculators: { fa: "PREN و معادل کربن", en: "PREN & CE Calculators" },
  } satisfies Record<MaterialsTab, BilingualText>,
  families: {
    all: { fa: "همه خانواده‌ها", en: "All Families" },
    "carbon-alloy": { fa: "کربنی و آلیاژی", en: "Carbon & Alloy" },
    "stainless-nickel": { fa: "استیل و نیکل", en: "Stainless & Nickel" },
    "non-ferrous": { fa: "غیرآهنی", en: "Non-Ferrous" },
    "polymers-elastomers": { fa: "پلیمر و الاستومر", en: "Polymers & Elastomers" },
  } satisfies Record<MaterialFamilyFilter, BilingualText>,
  explorer: {
    cardTitle: {
      fa: "پایگاه داده مواد و معادل‌یابی بین‌استانداردی",
      en: "Materials & Cross-Standard Explorer",
    },
    cardSubtitle: {
      fa: "جستجو بر اساس ASTM، UNS، EN (مثل 1.4404)، DIN (مثل St37)، JIS، ISIRI 3132، نام فارسی یا انگلیسی",
      en: "Search by ASTM, UNS, EN (e.g. 1.4404), DIN (e.g. St37), JIS, ISIRI 3132, or Persian/English name",
    },
    searchPlaceholder: {
      fa: "جستجو (مثلاً 1.4404، St37، P91، ISIRI 3132، ۳۱۶L)...",
      en: "Search (e.g. 1.4404, St37, P91, ISIRI 3132, 316L)...",
    },
    columns: {
      grade: { fa: "گرید و استاندارد", en: "Grade & Spec" },
      equivalents: { fa: "معادل‌ها (UNS / EN / DIN)", en: "Equivalents (UNS / EN / DIN)" },
      yield: { fa: "تسلیم (MPa)", en: "Yield (MPa)" },
      uts: { fa: "کشش (MPa)", en: "UTS (MPa)" },
      density: { fa: "چگالی (g/cm³)", en: "Density (g/cm³)" },
      maxTemp: { fa: "حداکثر دما (°C)", en: "Max Temp (°C)" },
      details: { fa: "جزئیات", en: "Details" },
    },
    inspect: { fa: "مشاهده برگه فنی", en: "Inspect grade" },
    openCompare: { fa: "باز کردن سینی مقایسه", en: "Open Compare Tray" },
  },
  detail: {
    titleSuffix: { fa: "برگه مشخصات فنی متریال", en: "Material Specification Sheet" },
    equivalents: { fa: "معادل‌های بین‌استانداردی", en: "Cross-Standard Equivalents" },
    mechanical: { fa: "خواص مکانیکی", en: "Mechanical Properties" },
    thermal: { fa: "خواص فیزیکی و حرارتی", en: "Physical & Thermal Properties" },
    chemistry: { fa: "ترکیب شیمیایی (% وزنی)", en: "Chemical Composition (wt.%)" },
    naceNotes: {
      fa: "ملاحظات سرویس ترش (NACE MR0175 / ISO 15156)",
      en: "Sour-Service Notes (NACE MR0175 / ISO 15156)",
    },
    chemicalNotes: { fa: "سازگاری شیمیایی و خوردگی", en: "Chemical & Corrosion Suitability" },
    applications: { fa: "کاربردهای صنعتی و نیروگاهی", en: "Industrial & Power-Plant Applications" },
    yieldLabel: { fa: "حداقل تنش تسلیم", en: "Min Yield Strength" },
    utsLabel: { fa: "استحکام کششی (UTS)", en: "Tensile Strength (UTS)" },
    proofLoadLabel: { fa: "تنش بار آزمون مهره (Proof Load)", en: "Nut Proof Load Stress" },
    elongLabel: { fa: "ازدیاد طول", en: "Elongation" },
    modulusLabel: { fa: "مدول الاستیک", en: "Elastic Modulus" },
    hardnessLabel: { fa: "سختی استاندارد", en: "Typical / Max Hardness" },
    densityLabel: { fa: "چگالی", en: "Density" },
    conductivityLabel: { fa: "هدایت حرارتی", en: "Thermal Conductivity" },
    tempRangeLabel: { fa: "بازه دمای کارکرد", en: "Service Temp Range" },
    addToCompare: { fa: "افزودن به مقایسه", en: "Add to Compare" },
    removeFromCompare: { fa: "حذف از مقایسه", en: "Remove from Compare" },
    loadPren: { fa: "ارسال به PREN", en: "Load in PREN" },
    loadCe: { fa: "ارسال به معادل کربن", en: "Load in CE" },
    close: { fa: "بستن", en: "Close" },
  },
  hardness: {
    cardTitle: { fa: "مبدل سختی استاندارد ASTM E140", en: "ASTM E140 Hardness Converter" },
    cardSubtitle: {
      fa: "درون‌یابی خطی دقیق با Decimal.js بین نقاط مرجع جداول ۱، ۱B، ۲ و ۳ بدون برون‌یابی خارج از محدوده",
      en: "Exact piecewise-linear Decimal.js interpolation between ASTM E140 Tables 1, 1B, 2 & 3 anchors with strict bounds checking",
    },
    table1Hrc: { fa: "جدول ۱: غیرآستنیتی (HRC)", en: "Table 1: Non-Austenitic (HRC)" },
    table1bHrb: { fa: "جدول ۱B: غیرآستنیتی (HRB)", en: "Table 1B: Non-Austenitic (HRB)" },
    table23Austenitic: {
      fa: "جداول ۲ و ۳: استیل آستنیتی",
      en: "Tables 2 & 3: Austenitic Stainless",
    },
    austeniticHbwNote: {
      fa: "توجه استاندارد: جدول ۲ (ورق استیل آستنیتی) فاقد ستون برینل است؛ مقادیر HBW تا 100 HRB از جدول ۳ (ورق ضخیم/میلگرد) استخراج شده‌اند و بالاتر از 100 HRB تعریف نشده‌اند.",
      en: "Standard note: ASTM E140 Table 2 (sheet) omits Brinell; HBW values ≤ 100 HRB come from Table 3 (plate/bar) and are undefined above 100 HRB.",
    },
    tableLabel: { fa: "خانواده فولاد", en: "Steel Family" },
    inputLabel: { fa: "مقدار سختی ورودی", en: "Hardness Input" },
    scaleLabel: { fa: "مقیاس مبدأ", en: "Source Scale" },
    validRange: { fa: "محدوده مجاز", en: "Valid Domain" },
    presetsLabel: { fa: "مقادیر پرکاربرد", en: "Quick Presets" },
    invalidNumber: {
      fa: "لطفاً یک عدد معتبر وارد کنید (ارقام فارسی یا انگلیسی پذیرفته می‌شود).",
      en: "Enter a valid numeric hardness value (Latin or Persian/Arabic digits accepted).",
    },
    outOfDomainBelow: {
      fa: "خارج از محدوده مجاز ASTM E140: مقدار کمتر از حداقل جدول است (برون‌یابی انجام نمی‌شود).",
      en: "Outside ASTM E140 domain: value is below table minimum (no extrapolation performed).",
    },
    outOfDomainAbove: {
      fa: "خارج از محدوده مجاز ASTM E140: مقدار بیشتر از حداکثر جدول است (برون‌یابی انجام نمی‌شود).",
      en: "Outside ASTM E140 domain: value exceeds table maximum (no extrapolation performed).",
    },
    notDefinedAtLevel: {
      fa: "در این سطح سختی تعریف نشده است",
      en: "Outside scale domain at this level",
    },
    utsNotPublishedAustenitic: {
      fa: "برای فولاد آستنیتی منتشر نشده است (جداول ۲ و ۳ ASTM E140)",
      en: "Not published for austenitic stainless (ASTM E140 Tables 2 & 3)",
    },
    readoutLabels: {
      HRC: { fa: "راکول C", en: "Rockwell C" },
      HRB: { fa: "راکول B", en: "Rockwell B" },
      HBW: { fa: "برینل (10mm / 3000kgf)", en: "Brinell (10mm / 3000kgf)" },
      HV: { fa: "ویکرز", en: "Vickers" },
      utsMpa: { fa: "کشش تقریبی (MPa)", en: "Approx. UTS (MPa)" },
      utsKsi: { fa: "کشش تقریبی (ksi)", en: "Approx. UTS (ksi)" },
    },
    tableTitle: { fa: "جدول نقاط مرجع ASTM E140", en: "ASTM E140 Reference Anchor Table" },
  },
  calculators: {
    prenTitle: { fa: "محاسبه‌گر PREN و PREN_W", en: "PREN & PREN_W Calculator" },
    prenSubtitle: {
      fa: "شاخص مقاومت به خوردگی حفره‌ای (NACE MR0175 / ISO 15156-3)",
      en: "Pitting Resistance Equivalent Number for stainless steels & CRAs",
    },
    ceTitle: { fa: "معادل کربن و جوش‌پذیری (CE_IIW / Pcm)", en: "Carbon Equivalent (CE_IIW / Pcm)" },
    ceSubtitle: {
      fa: "ارزیابی سختی‌شوندگی و نیاز به پیش‌گرم مطابق AWS D1.1 و API 5L",
      en: "Weldability and preheat advisory per AWS D1.1 Annex H & API 5L Annex B",
    },
    loadFromGrade: { fa: "بارگذاری از گرید استاندارد", en: "Load from Grade" },
    presetMidpointHint: {
      fa: "مقادیر میانی اسمی استاندارد — برای تأیید نهایی، مقادیر واقعی گواهی تست (MTC) یا حد کمینه/بیشینه را وارد کنید.",
      en: "Typical nominal midpoint preset — enter actual MTC or spec min/max values for qualification.",
    },
    selectGradePlaceholder: { fa: "انتخاب گرید...", en: "Select a grade..." },
    customGradeOption: { fa: "ترکیب سفارشی (دستی)", en: "Custom composition (manual)" },
    prenBandsTitle: {
      fa: "رده‌های مرجع خوردگی حفره‌ای (PREN)",
      en: "PREN Pitting Resistance Reference Bands",
    },
    formulaLabel: { fa: "رابطه استاندارد", en: "Standard Formula" },
    invalidChemistry: {
      fa: "مقادیر درصدی نامعتبر یا منفی هستند (مجموع نباید از 100% بیشتر شود).",
      en: "Chemistry percentages must be non-negative and total ≤ 100%.",
    },
    prenReadout: { fa: "عدد PREN", en: "PREN" },
    prenWReadout: { fa: "PREN_W (با تنگستن)", en: "PREN_W (incl. W)" },
    prenTiers: {
      basic: {
        fa: "رده پایه (< 20): مقاومت محدود در برابر کلریدها (فریتی/مارتنزیتی)",
        en: "Basic (< 20): Limited chloride pitting resistance (ferritic/martensitic)",
      },
      "standard-austenitic": {
        fa: "رده آستنیتی استاندارد (20–32): مناسب محیط‌های خفیف تا متوسط کلریدی (304/316L)",
        en: "Standard Austenitic (20–32): Mild to moderate chloride service (304/316L)",
      },
      "duplex-marine": {
        fa: "رده داپلکس و دریایی (32–40): مقاومت بالا در آب شور و سرویس ترش (2205)",
        en: "Duplex / Marine (32–40): High pitting resistance in seawater & sour service (2205)",
      },
      "super-duplex-severe": {
        fa: "رده سوپرداپلکس / شدید (≥ 40): مقاومت فوق‌العاده در کلرید داغ و H₂S (2507 / C-276)",
        en: "Super Duplex / Severe (≥ 40): Severe hot-chloride and sour resistance (2507 / C-276)",
      },
    } satisfies Record<PrenTier, BilingualText>,
    ceIiwReadout: { fa: "CE_IIW", en: "CE_IIW" },
    pcmReadout: { fa: "Pcm (Ito-Bessyo)", en: "Pcm (Ito-Bessyo)" },
    recommendedPcm: {
      fa: "پیشنهاد استاندارد: به‌دلیل کربن پایین (C ≤ 0.12%) در محدوده HSLA، معیار Pcm ملاک اصلی است.",
      en: "Standard advisory: low carbon (C ≤ 0.12%, Cr ≤ 1.5%, Mo ≤ 0.6%) — Ito-Bessyo Pcm governs (API 5L / AWS D1.1).",
    },
    recommendedCeIiw: {
      fa: "پیشنهاد استاندارد: برای C > 0.12% معیار CE_IIW ملاک اصلی است.",
      en: "Standard advisory: for C > 0.12%, IIW Carbon Equivalent (CE_IIW) governs.",
    },
    outOfEnvelopeAdvisory: {
      fa: "هشدار خارج از دامنه کاربرد (Cr > 1.5% یا Mo > 0.6%): معیارهای کربنی CE_IIW و Pcm برای فولادهای آلیاژی کروم-مولی (مثل P22/P91) معتبر نیستند؛ دستورالعمل پیش‌گرم، دمای بین‌پاس و PWHT مطابق ASME B31.1 / B31.3 / AWS ملاک است.",
      en: "Out-of-envelope advisory (Cr > 1.5% or Mo > 0.6%): standard carbon-steel CE_IIW/Pcm bands do not govern Cr-Mo creep-resistant steels (e.g. P22/P91); apply dedicated ASME B31.1/B31.3/AWS preheat, interpass, and PWHT rules.",
    },
    pcmWeldabilityBands: {
      excellent: {
        fa: "جوش‌پذیری عالی (Pcm ≤ 0.20): مقاومت بالا به ترک هیدروژنی در خطوط انتقال HSLA.",
        en: "Excellent (Pcm ≤ 0.20): High resistance to hydrogen cracking in HSLA line pipe.",
      },
      good: {
        fa: "جوش‌پذیری خوب (0.20 < Pcm ≤ 0.25): الکترود کم‌هیدروژن و پیش‌گرم ملایم در ضخامت بالا.",
        en: "Good (0.20 < Pcm ≤ 0.25): Low-hydrogen consumables; light preheat for heavy walls.",
      },
      moderate: {
        fa: "جوش‌پذیری متوسط (0.25 < Pcm ≤ 0.30): پیش‌گرم کنترل‌شده و کنترل دقیق حرارت ورودی.",
        en: "Moderate (0.25 < Pcm ≤ 0.30): Controlled preheat and heat-input management required.",
      },
      difficult: {
        fa: "سختی‌شوندگی بالا (Pcm > 0.30): پیش‌گرم دقیق، الکترود کم‌هیدروژن و PWHT الزامی است.",
        en: "Difficult (Pcm > 0.30): Strict preheat, low-H₂ consumables, and PWHT mandatory.",
      },
    } satisfies Record<WeldabilityBand, BilingualText>,
    weldabilityBands: {
      excellent: {
        fa: "جوش‌پذیری عالی (CE ≤ 0.35): معمولاً بدون نیاز به پیش‌گرم در ضخامت‌های متعارف.",
        en: "Excellent (CE ≤ 0.35): Generally weldable without preheat for moderate thickness.",
      },
      good: {
        fa: "جوش‌پذیری خوب (0.35 < CE ≤ 0.45): استفاده از الکترود کم‌هیدروژن؛ پیش‌گرم در ضخامت بالا.",
        en: "Good (0.35 < CE ≤ 0.45): Low-hydrogen consumables; preheat thick sections (> 25 mm).",
      },
      moderate: {
        fa: "جوش‌پذیری متوسط (0.45 < CE ≤ 0.55): پیش‌گرم کنترل‌شده و کنترل دمای بین‌پاس الزامی است.",
        en: "Moderate (0.45 < CE ≤ 0.55): Controlled preheat and interpass temperature required.",
      },
      difficult: {
        fa: "سختی‌شوندگی بالا (CE > 0.55): پیش‌گرم دقیق، الکترود کم‌هیدروژن و PWHT الزامی است.",
        en: "Difficult (CE > 0.55): Strict preheat, low-H₂ process, and PWHT mandatory.",
      },
    } satisfies Record<WeldabilityBand, BilingualText>,
  },
} as const;
