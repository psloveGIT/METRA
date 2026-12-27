import { defineStandardRef } from "@metra/engineering-core";
import type { Iso9712LevelEntry, NdtMethodEntry } from "@metra/engineering-core/reference-wiki";

export const STANDARD_REF = defineStandardRef({
  standard: "ISO 9712 / ASME BPVC Section V",
  edition: "2022 / 2023",
  publisher: "ISO",
  clause: "Non-Destructive Testing Qualification, Methods & Certification Levels 1–3",
  clauseFa: "احراز صلاحیت، روش‌ها و سطوح گواهینامه آزمون‌های غیرمخرب (۱ تا ۳)",
  notes: "Authoritative industrial comparison of VT, PT, MT, UT (incl. PAUT/TOFD), RT, and ET.",
  notesFa: "مقایسه صنعتی ۶ روش آزمون غیرمخرب: VT، PT، MT، UT (شامل PAUT/TOFD)، RT و ET.",
  verifiedByTest: true,
});

export const ISO_9712_REF = defineStandardRef({
  standard: "ISO 9712",
  edition: "2022",
  publisher: "ISO",
  clause: "Qualification & Certification of NDT Personnel (Levels 1–3)",
  clauseFa: "احراز صلاحیت و گواهینامه پرسنل آزمون غیرمخرب (سطوح ۱ تا ۳)",
  notes: "Defines certification scopes and authority limits for Level 1, Level 2, and Level 3.",
  notesFa: "تعریف دامنه مسئولیت و حدود اختیارات پرسنل سطوح ۱، ۲ و ۳ در آزمون‌های غیرمخرب.",
  verifiedByTest: true,
});

export const ASME_SEC_V_REF = defineStandardRef({
  standard: "ASME BPVC Sec. V",
  edition: "2023",
  publisher: "ASME",
  clause: "Nondestructive Examination (Articles 2, 4, 6, 7, 8 & 9)",
  clauseFa: "آزمون‌های غیرمخرب تجهیزات تحت فشار (مقالات ۲، ۴، ۶، ۷، ۸ و ۹)",
  notes: "Governing pressure-equipment NDT articles covering RT, UT, PT, MT, ET, and VT.",
  notesFa: "مرجع الزامات فنی روش‌های RT، UT، PT، MT، ET و VT در تجهیزات تحت فشار ASME.",
  verifiedByTest: true,
});

export const NDT_METHODS: readonly NdtMethodEntry[] = [
  {
    id: "ndt-vt",
    code: "VT",
    name: { en: "Visual Testing", fa: "بازرسی چشمی (VT)" },
    detectionScope: {
      en: "Surface defects only (cracks, undercut, alignment, corrosion)",
      fa: "فقط عیوب سطحی (ترک، آندرکات، هم‌راستایی، خوردگی)",
    },
    materialCompatibility: {
      en: "All materials (metals, polymers, coatings, composites)",
      fa: "تمام مواد (فلزات، پلیمرها، پوشش‌ها و کامپوزیت)",
    },
    advantages: {
      en: "Fast, low cost, mandatory first step before any other NDT",
      fa: "سریع، کم‌هزینه و پیش‌نیاز الزامی سایر آزمون‌های NDT",
    },
    limitations: {
      en: "Cannot detect subsurface or closed tight hairline cracks",
      fa: "قادر به تشخیص عیوب زیرسطحی و ترک‌های بسیار ریز نیست",
    },
    safetyNote: {
      en: "Low hazard; confined-space/illumination rules apply",
      fa: "خطر کم؛ رعایت ایمنی فضای بسته و نورپردازی استاندارد",
    },
    standards: "ISO 17637 / ASME Sec. V Art. 9",
  },
  {
    id: "ndt-pt",
    code: "PT",
    name: { en: "Liquid Penetrant Testing", fa: "آزمون مایع نافذ (PT)" },
    detectionScope: {
      en: "Surface-breaking open discontinuities only (cracks, porosity)",
      fa: "فقط ناپیوستگی‌های راهیاب به سطح (ترک و تخلخل باز)",
    },
    materialCompatibility: {
      en: "Any non-porous material (ideal for austenitic SS, Al, Ti, plastics)",
      fa: "تمام مواد غیرمتخلخل (ایده‌آل برای استنلس آستنیتی، آلومینیوم، تیتانیوم)",
    },
    advantages: {
      en: "Portable, inexpensive, works on non-ferromagnetic alloys",
      fa: "قابل حمل، ارزان و مناسب آلیاژهای غیرمغناطیسی",
    },
    limitations: {
      en: "Misses subsurface flaws; requires thorough pre-cleaning; porous fails",
      fa: "عیوب زیرسطحی را نمی‌بیند؛ نیازمند تمیزکاری دقیق قبل آزمون",
    },
    safetyNote: {
      en: "Chemical solvents/flammable aerosols — ensure ventilation",
      fa: "حلال‌های شیمیایی و افشانه‌های اشتعال‌پذیر — تهویه الزامی",
    },
    standards: "ISO 3452-1 / ASME Sec. V Art. 6",
  },
  {
    id: "ndt-mt",
    code: "MT",
    name: { en: "Magnetic Particle Testing", fa: "آزمون ذرات مغناطیسی (MT)" },
    detectionScope: {
      en: "Surface & slightly subsurface flaws (~1–2 mm depth)",
      fa: "عیوب سطحی و کمی زیرسطحی (تا عمق ~1–2 mm)",
    },
    materialCompatibility: {
      en: "Ferromagnetic materials ONLY (carbon/low-alloy steel, cast iron)",
      fa: "فقط مواد فرومغناطیس (فولاد کربنی، کم‌آلیاژ و چدن)",
    },
    advantages: {
      en: "Fast, tolerant of thin paint/scale, detects tight fatigue cracks",
      fa: "سریع، حساس به ترک‌های خستگی، قابل اجرا روی لایه رنگ نازک",
    },
    limitations: {
      en: "Useless on austenitic SS (304/316), Al, Cu, Ti; demagnetization needed",
      fa: "روی استیل 304/316، آلومینیوم و مس کارایی ندارد",
    },
    safetyNote: {
      en: "Electrical shock (prods) / UV-A eye protection for fluorescent MT",
      fa: "خطر برق‌گرفتگی در پروب‌ها و نیاز به عینک UV در حالت فلورسنت",
    },
    standards: "ISO 17638 / ASME Sec. V Art. 7",
  },
  {
    id: "ndt-ut",
    code: "UT",
    name: {
      en: "Ultrasonic Testing (incl. PAUT/TOFD)",
      fa: "آزمون اولتراسونیک (UT / PAUT / TOFD)",
    },
    detectionScope: {
      en: "Volumetric internal flaws, laminations, thickness gauging, planar cracks",
      fa: "عیوب حجمی داخلی، لایه‌لایه، ضخامت‌سنجی و ترک‌های صفحه‌ای",
    },
    materialCompatibility: {
      en: "Fine-grained metals, welds, forgings, plates (coarse cast/austenitic harder)",
      fa: "فلزات ریزدانه، جوش‌ها و ورق‌ها (در چدن و آستنیتی دشوارتر)",
    },
    advantages: {
      en: "One-sided access, accurate depth sizing, no radiation; PAUT/TOFD log data",
      fa: "دسترسی یک‌طرفه، تعیین دقیق عمق، بدون پرتوی یونیزان؛ ثبت داده در PAUT/TOFD",
    },
    limitations: {
      en: "Requires couplant & skilled operator; rough surfaces impede probe contact",
      fa: "نیاز به کوپلنت و اپراتور ماهر؛ حساس به زبری سطح",
    },
    safetyNote: {
      en: "Non-ionizing & safe; no exclusion zone required",
      fa: "بدون تشعشع و کاملاً ایمن بدون نیاز به منطقه قرنطینه",
    },
    standards: "ISO 17640 / ISO 13588 (PAUT) / ASME Sec. V Art. 4",
  },
  {
    id: "ndt-rt",
    code: "RT",
    name: { en: "Radiographic Testing (X / Gamma)", fa: "آزمون رادیوگرافی (RT)" },
    detectionScope: {
      en: "Volumetric flaws (porosity, slag, lack of penetration, root defects)",
      fa: "عیوب حجمی (تخلخل، سرباره، عدم نفوذ و عیوب ریشه)",
    },
    materialCompatibility: {
      en: "Virtually all materials regardless of grain/magnetism",
      fa: "تقریباً تمام فلزات و مواد بدون محدودیت مغناطیسی",
    },
    advantages: {
      en: "Permanent film/digital image record; excels at volumetric weld voids",
      fa: "ثبت دائمی تصویر فیلم/دیجیتال؛ عالی برای عیوب حجمی جوش",
    },
    limitations: {
      en: "Needs two-sided access; weak at tight cracks perpendicular to beam",
      fa: "نیاز به دسترسی دوطرفه؛ ضعف در تشخیص ترک‌های ریز عمود بر پرتو",
    },
    safetyNote: {
      en: "CRITICAL: Ionizing radiation — strict exclusion zone, dosimeters & licensing",
      fa: "حیاتی: تشعشع یونیزان — قرنطینه منطقه، دزیمتر و مجوز رسمی الزامی",
    },
    standards: "ISO 17636-1/2 / ASME Sec. V Art. 2",
  },
  {
    id: "ndt-et",
    code: "ET",
    name: { en: "Eddy Current Testing", fa: "آزمون جریان گردابی (ET)" },
    detectionScope: {
      en: "Surface/near-surface cracks, tube wall loss, pitting, coating thickness",
      fa: "ترک‌های سطحی، کاهش ضخامت تیوب مبدل، حفره و ضخامت پوشش",
    },
    materialCompatibility: {
      en: "Electrically conductive materials (non-ferrous tubes, heat exchangers)",
      fa: "مواد رسانای الکتریکی (به‌ویژه تیوب‌های مبدل حرارتی غیرآهنی)",
    },
    advantages: {
      en: "Ultra-fast scanning, no couplant needed, detects through thin non-conductive coats",
      fa: "اسکن بسیار سریع، بدون نیاز به کوپلنت و عبور از پوشش عایق نازک",
    },
    limitations: {
      en: "Shallow penetration; limited on thick ferromagnetic steel without saturation",
      fa: "عمق نفوذ محدود؛ چالش در فولادهای فرومغناطیس ضخیم",
    },
    safetyNote: {
      en: "Non-ionizing & low hazard",
      fa: "بدون تشعشع و کم‌خطر",
    },
    standards: "ISO 15549 / ASME Sec. V Art. 8",
  },
];

export const ISO_9712_LEVELS: readonly Iso9712LevelEntry[] = [
  {
    id: "lvl-1",
    level: "Level 1",
    title: { en: "NDT Technician (Operator)", fa: "سطح ۱ — اپراتور آزمون" },
    responsibilities: {
      en: "Set up equipment, perform tests per written instructions, record raw indications under Level 2/3 supervision.",
      fa: "راه‌اندازی تجهیزات، انجام آزمون طبق دستورالعمل مکتوب و ثبت نشانه‌ها زیر نظر سطح ۲ یا ۳.",
    },
    limitations: {
      en: "Cannot select test method, interpret results, or sign final acceptance reports.",
      fa: "مجاز به انتخاب روش، تفسیر نتایج یا امضای گزارش نهایی تأیید نیست.",
    },
  },
  {
    id: "lvl-2",
    level: "Level 2",
    title: { en: "NDT Inspector (Evaluator)", fa: "سطح ۲ — بازرس و مفسر" },
    responsibilities: {
      en: "Select technique, calibrate instruments, interpret/evaluate results against codes (ASME/ISO), write & sign NDT reports.",
      fa: "انتخاب تکنیک، کالیبراسیون، تفسیر و ارزیابی نتایج طبق کد و صدور/امضای گزارش NDT.",
    },
    limitations: {
      en: "Works within approved procedures; cannot approve new NDT procedures independently.",
      fa: "بر اساس دستورالعمل‌های تأییدشده عمل می‌کند.",
    },
  },
  {
    id: "lvl-3",
    level: "Level 3",
    title: { en: "NDT Principal Engineer (Authority)", fa: "سطح ۳ — مهندس ارشد و مرجع فنی" },
    responsibilities: {
      en: "Write/approve NDT procedures & technique sheets, resolve code disputes, train & oversee Level 1/2 staff.",
      fa: "تدوین و تأیید دستورالعمل‌های NDT، حل اختلافات فنی کد و نظارت بر پرسنل سطح ۱ و ۲.",
    },
    limitations: {
      en: "Full technical responsibility for NDT program & method selection.",
      fa: "مسئولیت کامل فنی برنامه و انتخاب روش‌های آزمون.",
    },
  },
];
