import { defineStandardRef } from "@metra/engineering-core";
import type {
  Api598DurationRow,
  Api598LeakageRow,
  ValveStandardEntry,
} from "@metra/engineering-core/mechanical";

export const STANDARD_REF = defineStandardRef({
  standard: "API 598 / API 600 / API 602 / API 608 / API 609",
  edition: "10th Ed. (2016) / 2021 / 2022 / 2020 / 2021",
  publisher: "API",
  clause: "Valve Inspection, Pressure Tests & Leakage Limits (Tables 1–5)",
  notes:
    "Industrial steel valve construction standards and API 598 hydrostatic/pneumatic shell & closure test pressures, minimum hold durations, and maximum allowable seat leakage rates.",
  verifiedByTest: true,
});

export const API_598_REF = defineStandardRef({
  standard: "API 598",
  edition: "10th Ed. (2016)",
  publisher: "API",
  clause: "Valve Inspection, Pressure Tests & Leakage Limits (Tables 1–5)",
  clauseFa: "بازرسی، فشارهای تست و حد نشتی مجاز شیرآلات (جداول ۱ تا ۵)",
  notes:
    "Hydrostatic shell (1.5 × CWP), backseat/high-pressure closure (1.1 × CWP), low-pressure pneumatic closure (4–7 bar), Table 4 hold durations, and Table 5 seat leakage allowances.",
  notesFa:
    "فشار تست هیدرواستاتیک بدنه (1.5 × CWP)، بک‌سیت و بستن پرفشار (1.1 × CWP)، تست پنوماتیک کم‌فشار (4–7 bar)، مدت زمان نگهداری جدول ۴ و حد مجاز نشتی سیت جدول ۵.",
  verifiedByTest: true,
});

export const API_VALVE_DESIGN_REF = defineStandardRef({
  standard: "API 600 / 602 / 608 / 609",
  edition: "2021 / 2022 / 2020 / 2021",
  publisher: "API",
  clause: "Industrial Steel Gate, Globe, Ball & Butterfly Valve Construction",
  clauseFa: "استانداردهای ساخت شیرآلات صنعتی فولادی (کشویی، فورج، توپی، پروانه‌ای)",
  notes:
    "Selection matrix covering API 600 bolted-bonnet gate, API 602 compact forged, API 608 metal ball, and API 609 Category A/B butterfly valve construction standards.",
  notesFa:
    "ماتریس استانداردهای ساخت شیرهای کشویی API 600، فورج‌شده API 602، توپی فلزی API 608 و پروانه‌ای رده A/B استاندارد API 609.",
  verifiedByTest: true,
});

export const API_598_TEST_PRESSURES = Object.freeze([
  {
    id: "shell-hydro",
    testEn: "Shell Hydrostatic Test",
    testFa: "تست هیدرواستاتیک بدنه (Shell)",
    formula: "1.5 × CWP @ 38 °C",
    mediumEn: "Water (max 30 ppm Cl⁻ for SS), kerosene, or non-corrosive liquid",
    mediumFa: "آب (حداکثر 30 ppm کلراید برای استنلس)، نفت سفید یا مایع غیرخورنده",
    limitEn: "Zero visible leakage or sweating through shell/body/bonnet",
    limitFa: "صفر نشتی قابل مشاهده یا تعریق در بدنه و بونت",
  },
  {
    id: "backseat",
    testEn: "Backseat Test (if fitted)",
    testFa: "تست بک‌سیت (در صورت وجود)",
    formula: "1.1 × CWP @ 38 °C",
    mediumEn: "Water or air/inert gas",
    mediumFa: "آب یا هوا/گاز خنثی",
    limitEn: "Zero visible leakage (15 s min ≤ DN 50; 60 s min ≥ DN 65)",
    limitFa: "صفر نشتی قابل مشاهده (15 s تا DN 50 و 60 s از DN 65 به بالا)",
  },
  {
    id: "high-pressure-closure",
    testEn: "High-Pressure Closure Test",
    testFa: "تست بسته‌شدن پرفشار (Closure)",
    formula: "1.1 × CWP @ 38 °C",
    mediumEn: "Hydrostatic liquid (mandatory for check valves & metal-seated gate/globe)",
    mediumFa: "مایع هیدرواستاتیک (الزامی برای چک‌والو و شیرهای فلزی)",
    limitEn: "Per API 598 Table 5 allowable drops/min",
    limitFa: "مطابق حد مجاز قطره بر دقیقه جدول ۵ استاندارد API 598",
  },
  {
    id: "low-pressure-closure",
    testEn: "Low-Pressure Pneumatic Closure Test",
    testFa: "تست بسته‌شدن کم‌فشار پنوماتیک",
    formula: "4–7 bar (60–100 psi)",
    mediumEn: "Air or inert gas (mandatory for resilient-seated valves)",
    mediumFa: "هوا یا گاز خنثی (الزامی برای شیرهای سیت نرم / الاستومری)",
    limitEn: "Zero bubbles (resilient) / API 598 Table 5 bubbles/min (metal-seated)",
    limitFa: "صفر حباب (سیت نرم) / جدول ۵ API 598 (سیت فلزی)",
  },
]);

export const VALVE_STANDARDS_API: readonly ValveStandardEntry[] = [
  {
    id: "api-600",
    standard: "API 600",
    valveType: {
      en: "Steel Gate Valves (Bolted Bonnet)",
      fa: "شیر کشویی فولادی (بونت پیچ‌شده)",
    },
    sizeRange: 'DN 25–DN 1200 (NPS 1"–48")',
    pressureClasses: "Class 150 – 2500",
    construction: {
      en: "Flanged or BW ends, OS&Y rising stem, heavy wall thickness per Table 3",
      fa: "اتصال فلنجی یا لب‌به‌لب، استم بالارونده OS&Y، ضخامت بدنه سنگین",
    },
    application: {
      en: "Refinery, power-plant, and petrochemical block isolation",
      fa: "ایزولاسیون خطوط اصلی پالایشگاه، نیروگاه و پتروشیمی",
    },
  },
  {
    id: "api-602",
    standard: "API 602",
    valveType: {
      en: "Compact Forged Steel Gate/Globe/Check",
      fa: "شیرهای فورج‌شده کامپکت (دروازه‌ای/گلوب/چک)",
    },
    sizeRange: '≤ DN 100 (≤ NPS 4")',
    pressureClasses: "Class 150 – 1500 (800# SW/NPT)",
    construction: {
      en: "Forged carbon/alloy/SS body, SW/NPT/flanged, bolted or welded bonnet",
      fa: "بدنه فورج‌شده کربن/آلیاژی/استنلس، سوکتی/رزوه‌ای/فلنجی",
    },
    application: {
      en: "Small-bore drains, vents, steam traps & high-pressure instrument isolation",
      fa: "خطوط سایز پایین درین، ونت، تله بخار و ایزولاسیون ابزار دقیق",
    },
  },
  {
    id: "api-608",
    standard: "API 608",
    valveType: {
      en: "Metal Ball Valves (Flanged/Threaded/BW)",
      fa: "شیر توپی فلزی (فلنجی/رزوه‌ای/لب‌به‌لب)",
    },
    sizeRange: 'DN 15–DN 600 (NPS 1/2"–24")',
    pressureClasses: "Class 150, 300, 600",
    construction: {
      en: "Quarter-turn floating or trunnion, fire-safe API 607/6FA optional",
      fa: "ربع‌گرد شناور یا ترانیون، قابلیت ضدانفجار/ضدحریق API 607",
    },
    application: {
      en: "Fast tight shutoff in oil, gas & chemical process services",
      fa: "قطع‌ووصل سریع با آب‌بندی کامل در نفت، گاز و شیمی",
    },
  },
  {
    id: "api-609-a",
    standard: "API 609 (Cat. A)",
    valveType: { en: "Concentric Butterfly Valve", fa: "شیر پروانه‌ای هم‌مرکز (رده A)" },
    sizeRange: 'DN 50–DN 1200 (NPS 2"–48")',
    pressureClasses: "PN 10–16 / Class 150 max",
    construction: {
      en: "Wafer/lug resilient elastomer-lined seat for utility isolation",
      fa: "ویفر یا لاگ با لاینر الاستومری برای خطوط یوتیلیتی",
    },
    application: {
      en: "Cooling water, HVAC, and low-pressure general utility service",
      fa: "آب خنک‌کننده، تاسیسات و سرویس‌های عمومی کم‌فشار",
    },
  },
  {
    id: "api-609-b",
    standard: "API 609 (Cat. B)",
    valveType: {
      en: "Offset High-Performance Butterfly Valve",
      fa: "شیر پروانه‌ای آفست (رده B / عملکرد بالا)",
    },
    sizeRange: 'DN 80–DN 1200 (NPS 3"–48")',
    pressureClasses: "Class 150, 300, 600",
    construction: {
      en: "Double-offset (PTFE/RTFE) or triple-offset metal-to-metal fire-safe seat",
      fa: "دبل‌آفست (سیت PTFE) یا تریپل‌آفست تمام‌فلزی ضدحریق",
    },
    application: {
      en: "Refinery, steam, and high-temp hydrocarbon isolation",
      fa: "ایزولاسیون خطوط پالایشگاهی، بخار و هیدروکربن دمای بالا",
    },
  },
];

/** API 598 Table 4 — Minimum duration of pressure tests (seconds). */
export const API_598_DURATIONS: readonly Api598DurationRow[] = [
  {
    sizeRange: { en: '≤ NPS 2" (≤ DN 50)', fa: '≤ NPS 2" (≤ DN 50)' },
    dnMin: 0,
    dnMax: 50,
    shellSeconds: 15,
    closureSeconds: 15,
  },
  {
    sizeRange: { en: 'NPS 2-1/2" – 6" (DN 65–150)', fa: 'NPS 2-1/2" – 6" (DN 65–150)' },
    dnMin: 65,
    dnMax: 150,
    shellSeconds: 60,
    closureSeconds: 60,
  },
  {
    sizeRange: { en: 'NPS 8" – 12" (DN 200–300)', fa: 'NPS 8" – 12" (DN 200–300)' },
    dnMin: 200,
    dnMax: 300,
    shellSeconds: 120,
    closureSeconds: 120,
  },
  {
    sizeRange: { en: '≥ NPS 14" (≥ DN 350)', fa: '≥ NPS 14" (≥ DN 350)' },
    dnMin: 350,
    dnMax: null,
    shellSeconds: 300,
    closureSeconds: 120,
  },
];

/** API 598 Table 5 — Maximum allowable seat leakage rates (gate/globe/ball/butterfly). */
export const API_598_LEAKAGE: readonly Api598LeakageRow[] = [
  {
    sizeRange: { en: '≤ NPS 2" (≤ DN 50)', fa: '≤ NPS 2" (≤ DN 50)' },
    dnMax: 50,
    resilientLiquidDrops: 0,
    resilientGasBubbles: 0,
    metalLiquidDropsPerMin: "0 (non-check)",
    metalGasBubblesPerMin: "0 (non-check)",
  },
  {
    sizeRange: { en: 'NPS 2-1/2" – 6" (DN 65–150)', fa: 'NPS 2-1/2" – 6" (DN 65–150)' },
    dnMax: 150,
    resilientLiquidDrops: 0,
    resilientGasBubbles: 0,
    metalLiquidDropsPerMin: "12",
    metalGasBubblesPerMin: "24",
  },
  {
    sizeRange: { en: 'NPS 8" – 12" (DN 200–300)', fa: 'NPS 8" – 12" (DN 200–300)' },
    dnMax: 300,
    resilientLiquidDrops: 0,
    resilientGasBubbles: 0,
    metalLiquidDropsPerMin: "20",
    metalGasBubblesPerMin: "40",
  },
  {
    sizeRange: { en: '≥ NPS 14" (≥ DN 350)', fa: '≥ NPS 14" (≥ DN 350)' },
    dnMax: null,
    resilientLiquidDrops: 0,
    resilientGasBubbles: 0,
    metalLiquidDropsPerMin: "28",
    metalGasBubblesPerMin: "56",
  },
];

export const API_598_CHECK_VALVE_NOTE = {
  en: 'Metal-seated check valves follow separate API 598 Table 5 allowances: 3 mL/min × NPS (liquid) or 0.42 m³/h (1.5 ft³/h) × NPS (gas), rather than 0 at ≤ NPS 2".',
  fa: "شیرهای یک‌طرفه (Check Valve) با سیت فلزی دارای حد نشتی مجاز جداگانه در جدول ۵ API 598 هستند: 3 mL/min × NPS (مایع) یا 0.42 m³/h (1.5 ft³/h) × NPS (گاز).",
} as const;
