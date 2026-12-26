import type { BilingualText } from "@metra/engineering-core";

export type PlantTabId = "tema" | "psv" | "pumps" | "vessels" | "vibration" | "rigging";

export const PLANT_COPY = {
  header: {
    title: {
      fa: "تجهیزات فرآیندی، نیروگاهی و صنعتی",
      en: "Process, Power-Plant & Factory Equipment",
    },
    subtitle: {
      fa: "فاز ۵.۵ — مبدل حرارتی TEMA، شیر اطمینان API 520/526، پمپ API 610، مخازن ASME VIII / API 650، ارتعاش ISO 20816-3، بلبرینگ ISO 15 و باربرداری ASME B30.9",
      en: "PHASE 5.5 — TEMA exchangers, API 520/526 PSV, API 610 pumps, ASME VIII / API 650 vessels, ISO 20816-3 vibration, ISO 15 bearings & ASME B30.9 rigging",
    },
    phaseBadge: {
      fa: "فاز ۵.۵",
      en: "PHASE 5.5",
    },
  },
  tabs: {
    tema: { fa: "مبدل TEMA", en: "TEMA" },
    psv: { fa: "شیر اطمینان PSV", en: "PSV 520" },
    pumps: { fa: "پمپ API 610", en: "Pumps 610" },
    vessels: { fa: "مخازن VIII / 650", en: "Vessels" },
    vibration: { fa: "ارتعاش و بلبرینگ", en: "Vib & Bearing" },
    rigging: { fa: "باربرداری B30.9", en: "Rigging" },
  } satisfies Record<PlantTabId, BilingualText>,
  common: {
    errorInvalidNumber: { fa: "مقدار عددی نامعتبر است.", en: "Enter a valid number." },
    errorMustBePositive: {
      fa: "مقدار باید بزرگ‌تر از صفر باشد.",
      en: "Value must be greater than zero.",
    },
    errorMustBeNonNegative: { fa: "مقدار نمی‌تواند منفی باشد.", en: "Value cannot be negative." },
    errorInvalidEfficiency: {
      fa: "مقدار باید بین 0 تا 100% (یا 0 تا 1) باشد.",
      en: "Value must be within valid range.",
    },
    emptyNeutral: { fa: "—", en: "—" },
    enterInputs: {
      fa: "مقادیر ورودی را برای محاسبه دقیق وارد کنید.",
      en: "Enter input values to compute results.",
    },
    compare: { fa: "مقایسه", en: "Compare" },
  },
  tema: {
    decoderTitle: {
      fa: "رمزگشای کد ۳حرفی مبدل حرارتی TEMA",
      en: "TEMA 3-Letter Designation Decoder",
    },
    decoderSubtitle: {
      fa: "انتخاب هد جلو، نوع شل و هد عقب به همراه دیاگرام شماتیک زنده",
      en: "Interactive front head, shell, and rear head selector with live schematic",
    },
    frontLabel: { fa: "هد جلو (Stationary Head)", en: "Front Head" },
    shellLabel: { fa: "نوع شل (Shell Type)", en: "Shell Type" },
    rearLabel: { fa: "هد عقب (Rear Head)", en: "Rear Head" },
    removableYes: { fa: "باندل قابل بیرون کشیدن", en: "Removable Bundle" },
    removableNo: { fa: "تیوب‌شیت ثابت", en: "Fixed Tubesheet" },
    presetsLabel: { fa: "چیدمان‌های متداول صنعتی:", en: "Common Industrial Presets:" },
    lmtdTitle: {
      fa: "محاسبه‌گر اختلاف دمای متوسط لگاریتمی (LMTD)",
      en: "LMTD Heat Exchanger Calculator",
    },
    lmtdSubtitle: {
      fa: "محاسبه دقیق ΔT_1 و ΔT_2 و تصحیح F_t برای جریان ناهمسو و همسو",
      en: "Exact ΔT_1, ΔT_2, and F_t corrected LMTD for counter/parallel flow",
    },
    arrangement: { fa: "آرایش جریان", en: "Flow Arrangement" },
    counter: { fa: "ناهمسو (Counter)", en: "Counter-Current" },
    parallel: { fa: "همسو (Parallel)", en: "Parallel-Current" },
    tHotIn: { fa: "ورودی گرم (T_hin)", en: "Hot Inlet (T_hin)" },
    tHotOut: { fa: "خروجی گرم (T_hout)", en: "Hot Outlet (T_hout)" },
    tColdIn: { fa: "ورودی سرد (T_cin)", en: "Cold Inlet (T_cin)" },
    tColdOut: { fa: "خروجی سرد (T_cout)", en: "Cold Outlet (T_cout)" },
    ftFactor: { fa: "ضریب تصحیح F_t", en: "Correction Factor F_t" },
    heatDutyKw: { fa: "بار حرارتی Q (اختیاری)", en: "Heat Duty Q (opt)" },
    overallU: { fa: "ضریب انتقال حرارت U (اختیاری)", en: "Overall U (opt)" },
    lowFtWarning: {
      fa: "هشدار TEMA / Kern: ضریب F_t کمتر از 0.75 است؛ ناپایداری حرارتی محتمل است — مبدل‌های چندپاس سری یا اصلاح دما بررسی شود.",
      en: "TEMA / Kern advisory: F_t < 0.75 indicates steep temperature cross; consider multiple shells in series.",
    },
    classesTitle: {
      fa: "کلاس‌های مکانیکی TEMA (R / C / B)",
      en: "TEMA Mechanical Classes (R / C / B)",
    },
    tempCrossWarning: {
      fa: "همپوشانی دما (Temperature Cross) مشاهده شد — شل چندپاس (مانند F) یا مبدل‌های سری بررسی شود.",
      en: "Temperature cross detected — evaluate multi-pass F-shell or shells in series.",
    },
    equalLimitNote: {
      fa: "حد هم‌دمایی ΔT_1 = ΔT_2 اعمال شد (LMTD = میانگین حسابی).",
      en: "Equal-approach limit ΔT_1 = ΔT_2 applied (LMTD = arithmetic mean).",
    },
    foulingTitle: {
      fa: "ضرایب رسوب طراحی (TEMA RGP-T-2.4)",
      en: "Design Fouling Resistances (TEMA RGP-T-2.4)",
    },
    foulingSubtitle: {
      fa: "۱۵ سیال پرکاربرد صنعتی و نیروگاهی با امکان مقایسه جانبی در سینی مقایسه",
      en: "15 industrial & power-plant fluids with side-by-side ComparisonDrawer diff",
    },
  },
  psv: {
    title: {
      fa: "سایزینگ شیر اطمینان (API 520 Part I) و انتخاب اوریفیس (API 526)",
      en: "PSV Sizing (API 520 Part I) & API 526 Orifice Selection",
    },
    subtitle: {
      fa: "محاسبات SI با بررسی رژیم جریان بحرانی/زیربحرانی و انتخاب خودکار اوریفیس D تا T",
      en: "SI sizing with critical/subcritical check and automatic API 526 orifice D–T selection",
    },
    serviceGas: { fa: "گاز / بخار", en: "Gas / Vapor" },
    serviceLiquid: { fa: "مایع", en: "Liquid" },
    orificeTitle: {
      fa: "جدول ۱۴ اوریفیس استاندارد API 526",
      en: "API 526 Standard Effective Orifices (14)",
    },
  },
  pumps: {
    title: {
      fa: "قوانین تشابه، توان شفت و حاشیه کاویتاسیون (API 610 / HI 9.6.1)",
      en: "Affinity Laws, Shaft Power & NPSHa (API 610 / HI 9.6.1)",
    },
    subtitle: {
      fa: "محاسبات دقیق پمپ گریزازمرکز همراه با فهرست کامل ۱۸ تیپ پمپ API 610",
      en: "Deterministic centrifugal pump calculations plus all 18 API 610 pump types",
    },
    catalogTitle: {
      fa: "طبقه‌بندی ۱۸ تیپ پمپ API 610 (OH / BB / VS)",
      en: "API 610 Pump Type Classification (18 Types)",
    },
    trimWarning: {
      fa: "هشدار: نسبت تراش پروانه خارج از محدوده متداول 0.85–1.05 است؛ افت راندمان و منحنی سازنده بررسی شود.",
      en: "Warning: Impeller trim ratio outside typical 0.85–1.05 range; verify efficiency with OEM curve.",
    },
  },
  vessels: {
    title: {
      fa: "مخازن تحت فشار ASME VIII Div. 1 و مخازن ذخیره API 650",
      en: "ASME VIII Div. 1 Vessels & API 650 Storage Tanks",
    },
    subtitle: {
      fa: "محاسبه ضخامت پوسته و عدسی (UG-27/UG-32)، MAWP و روش ۱ فوت API 650",
      en: "Shell/head minimum thickness (UG-27/UG-32), MAWP & API 650 1-Foot method",
    },
    steamCrossLink: {
      fa: "برای فشار اشباع بخار آب به جدول IAPWS-IF97 در ماژول مکانیک (MOD-03) مراجعه کنید.",
      en: "For saturated steam pressure, consult IAPWS-IF97 in Mechanical (MOD-03).",
    },
    openSteamBtn: { fa: "باز کردن جدول بخار IAPWS-IF97", en: "Open IAPWS-IF97 Steam Table" },
  },
  vibration: {
    vibTitle: {
      fa: "ارزیاب شدت ارتعاش ماشین‌آلات صنعتی (ISO 20816-3:2022)",
      en: "Machinery Vibration Severity (ISO 20816-3:2022)",
    },
    vibSubtitle: {
      fa: "دسته‌بندی زون‌های A–D بر اساس RMS در 120–30000 rpm (باند 2–1000 Hz زیر 600 rpm و 10–1000 Hz در ≥ 600 rpm)",
      en: "Zone A–D RMS limits for 120–30000 rpm (2–1000 Hz < 600 rpm; 10–1000 Hz ≥ 600 rpm)",
    },
    iso208162Note: {
      fa: "دامنه استاندارد: توربین‌های بخار/گاز و ژنراتورهای > 50 MW مشمول ISO 20816-2 هستند (نه ISO 20816-3).",
      en: "Scope note: Steam/gas turbines & generators > 50 MW are governed by ISO 20816-2 (not ISO 20816-3).",
    },
    bearingTitle: {
      fa: "رمزگشای کد بلبرینگ و رولبرینگ (ISO 15)",
      en: "Rolling Bearing Code Decoder (ISO 15)",
    },
    bearingSubtitle: {
      fa: "پشتیبانی از پیشوندهای NU/NJ/NUP/NF/N، کدهای ۳ تا ۵ رقمی، قطر /xx و پسوندهای آب‌بند و لقی",
      en: "Supports NU/NJ/NUP/NF/N prefixes, 3–5 digit codes, /xx bores, and seal/clearance suffixes",
    },
  },
  rigging: {
    title: {
      fa: "محاسبه‌گر باربرداری و زاویه اسلینگ (ASME B30.9)",
      en: "Sling Rigging & Angle Calculator (ASME B30.9)",
    },
    subtitle: {
      fa: "دیاگرام زنده، اعمال قانون بار صلب (۲ رشته مؤثر برای ۳/۴ رشته) و هشدار ممنوعیت زیر ۳۰°",
      en: "Live SVG diagram, rigid-load 2-leg rule (for 3–4 legs), and < 30° prohibition alert",
    },
  },
} as const;
