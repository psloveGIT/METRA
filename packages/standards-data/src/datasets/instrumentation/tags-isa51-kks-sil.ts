import { defineStandardRef } from "@metra/engineering-core";
import type {
  IsaLetterSpec,
  KksEquipmentSpec,
  KksSystemSpec,
  SilLevelSpec,
} from "@metra/engineering-core/instrumentation";

export const ISA51_REF = defineStandardRef({
  standard: "ISA-5.1",
  edition: "2022",
  publisher: "ISA",
  clause: "Instrumentation Symbols and Identification — Table 4.1",
  clauseFa: "علائم و حروف شناسایی ابزار دقیق روی نقشه‌های P&ID — جدول 4.1",
  notes:
    "ISA-5.1 P&ID identification letters for measured variables, modifiers, readout/passive functions, and active/output functions.",
  notesFa:
    "حروف شناسایی تگ‌های ابزار دقیق مطابق ISA-5.1 شامل متغیر فرآیند، اصلاح‌گرها، توابع نمایش/پاسیو و توابع خروجی/اکتیو.",
  verifiedByTest: true,
});

export const KKS_REF = defineStandardRef({
  standard: "VGB-B 105 (KKS)",
  edition: "2009",
  publisher: "VGB",
  clause: "Identification System for Power Stations — System & Equipment Keys",
  clauseFa: "سامانه کدگذاری نیروگاهی KKS — کلید سیستم و تجهیزات",
  notes:
    "Curated VGB KKS power-plant function, system (e.g. LBA, LAC), and equipment (e.g. AA, AP, CT) identification keys.",
  notesFa:
    "کلیدهای منتخب سیستم‌های فرآیندی (مانند LBA و LAC) و تجهیزات (مانند AA، AP و CT) در سامانه کدگذاری نیروگاهی VGB KKS.",
  verifiedByTest: true,
});

export const SIL_REF = defineStandardRef({
  standard: "IEC 61508 / IEC 61511",
  edition: "2010 / 2016",
  publisher: "IEC",
  clause: "Safety Integrity Levels (SIL 1–4) — PFD_avg, RRF & PFH Targets",
  clauseFa: "سطوح یکپارچگی ایمنی (SIL 1–4) — اهداف PFD_avg، RRF و PFH",
  notes:
    "Low-demand (PFD_avg / RRF) and high-demand/continuous (PFH) reliability targets for safety instrumented functions.",
  notesFa:
    "اهداف قابلیت اطمینان در حالت تقاضای کم (PFD_avg / RRF) و تقاضای زیاد/پیوسته (PFH) برای سیستم‌های ابزار دقیق ایمنی (SIS).",
  verifiedByTest: true,
});

export const STANDARD_REF = ISA51_REF;

export const ISA51_LETTERS: readonly IsaLetterSpec[] = [
  {
    letter: "A",
    firstMeaning: { en: "Analysis", fa: "آنالیز (ترکیب/pH)" },
    readoutFunction: { en: "Alarm", fa: "آلارم" },
  },
  {
    letter: "B",
    firstMeaning: { en: "Burner / Combustion", fa: "مشعل / احتراق" },
    readoutFunction: { en: "User Choice", fa: "انتخاب کاربر" },
  },
  {
    letter: "C",
    firstMeaning: { en: "User Choice (Conductivity)", fa: "هدایت الکتریکی / کاربر" },
    outputFunction: { en: "Control", fa: "کنترل" },
  },
  {
    letter: "D",
    firstMeaning: { en: "User Choice (Density)", fa: "چگالی / کاربر" },
    firstModifier: { en: "Differential", fa: "اختلافی (Differential)" },
  },
  {
    letter: "E",
    firstMeaning: { en: "Voltage", fa: "ولتاژ" },
    readoutFunction: { en: "Sensor (Primary Element)", fa: "حسگر / المنت اولیه" },
  },
  {
    letter: "F",
    firstMeaning: { en: "Flow Rate", fa: "دبی (جریان)" },
    firstModifier: { en: "Ratio (Fraction)", fa: "نسبت (Ratio)" },
  },
  {
    letter: "G",
    firstMeaning: { en: "User Choice (Gauging)", fa: "اندازه‌گیری ابعادی" },
    readoutFunction: { en: "Glass / Viewing Device", fa: "نمایشگر شیشه‌ای / گیج" },
  },
  {
    letter: "H",
    firstMeaning: { en: "Hand", fa: "دستی (Hand)" },
    succeedingModifier: { en: "High", fa: "بالا (High)" },
  },
  {
    letter: "I",
    firstMeaning: { en: "Current (Electrical)", fa: "جریان الکتریکی" },
    readoutFunction: { en: "Indicate", fa: "نشانگر (Indicate)" },
  },
  {
    letter: "J",
    firstMeaning: { en: "Power", fa: "توان" },
    firstModifier: { en: "Scan", fa: "اسکن" },
  },
  {
    letter: "K",
    firstMeaning: { en: "Time / Schedule", fa: "زمان / برنامه" },
    firstModifier: { en: "Time Rate of Change", fa: "نرخ تغییر زمانی" },
    outputFunction: { en: "Control Station", fa: "ایستگاه کنترل" },
  },
  {
    letter: "L",
    firstMeaning: { en: "Level", fa: "سطح (Level)" },
    readoutFunction: { en: "Light (Pilot)", fa: "چراغ سیگنال" },
    succeedingModifier: { en: "Low", fa: "پایین (Low)" },
  },
  {
    letter: "M",
    firstMeaning: { en: "User Choice (Moisture)", fa: "رطوبت / کاربر" },
    succeedingModifier: { en: "Middle / Intermediate", fa: "میانی" },
  },
  { letter: "N", firstMeaning: { en: "User Choice", fa: "انتخاب کاربر" } },
  {
    letter: "O",
    firstMeaning: { en: "User Choice", fa: "انتخاب کاربر" },
    readoutFunction: { en: "Orifice / Restriction", fa: "اوریفیس / محدودکننده" },
  },
  {
    letter: "P",
    firstMeaning: { en: "Pressure / Vacuum", fa: "فشار / خلأ" },
    readoutFunction: { en: "Point (Test Connection)", fa: "نقطه تست" },
  },
  {
    letter: "Q",
    firstMeaning: { en: "Quantity", fa: "مقدار تجمعی" },
    firstModifier: { en: "Integrate / Totalize", fa: "انتگرال‌گیر / توتالایزر" },
  },
  {
    letter: "R",
    firstMeaning: { en: "Radiation", fa: "تشعشع" },
    readoutFunction: { en: "Record", fa: "ثبت‌کننده (Record)" },
  },
  {
    letter: "S",
    firstMeaning: { en: "Speed / Frequency", fa: "سرعت / فرکانس" },
    firstModifier: { en: "Safety", fa: "ایمنی (Safety)" },
    outputFunction: { en: "Switch", fa: "سوئیچ (Switch)" },
  },
  {
    letter: "T",
    firstMeaning: { en: "Temperature", fa: "دما" },
    outputFunction: { en: "Transmit", fa: "ترانسمیتر (Transmit)" },
  },
  {
    letter: "U",
    firstMeaning: { en: "Multivariable", fa: "چندمتغیره" },
    readoutFunction: { en: "Multifunction", fa: "چندمنظوره" },
  },
  {
    letter: "V",
    firstMeaning: { en: "Vibration / Mech. Analysis", fa: "ارتعاشات مکانیکی" },
    outputFunction: { en: "Valve / Damper / Louver", fa: "شیر کنترل / دمپر" },
  },
  {
    letter: "W",
    firstMeaning: { en: "Weight / Force", fa: "وزن / نیرو" },
    readoutFunction: { en: "Well (Thermowell)", fa: "غلاف (ترمووِل)" },
  },
  {
    letter: "X",
    firstMeaning: { en: "Unclassified", fa: "طبقه‌بندی‌نشده" },
    succeedingModifier: { en: "X-Axis", fa: "محور X" },
  },
  {
    letter: "Y",
    firstMeaning: { en: "Event / State / Presence", fa: "رویداد / وضعیت" },
    outputFunction: { en: "Relay / Compute / Convert", fa: "رله / مبدل / محاسبه‌گر" },
  },
  {
    letter: "Z",
    firstMeaning: { en: "Position / Dimension", fa: "موقعیت / جابه‌جایی" },
    outputFunction: { en: "Driver / Actuator / Final", fa: "محرک / اکچویتور" },
  },
];

export const KKS_SYSTEMS: readonly KksSystemSpec[] = [
  {
    code: "LBA",
    title: { en: "Main Steam System", fa: "سیستم بخار اصلی" },
    area: { en: "Steam / Water Cycle", fa: "سیکل بخار و آب" },
  },
  {
    code: "LBB",
    title: { en: "Hot Reheat Steam", fa: "بخار ری‌هیت گرم" },
    area: { en: "Steam / Water Cycle", fa: "سیکل بخار و آب" },
  },
  {
    code: "LBC",
    title: { en: "Cold Reheat Steam", fa: "بخار ری‌هیت سرد" },
    area: { en: "Steam / Water Cycle", fa: "سیکل بخار و آب" },
  },
  {
    code: "LAC",
    title: { en: "Feedwater System", fa: "سیستم آب تغذیه بویلر" },
    area: { en: "Steam / Water Cycle", fa: "سیکل بخار و آب" },
  },
  {
    code: "LCA",
    title: { en: "Main Condensate System", fa: "سیستم کندانس اصلی" },
    area: { en: "Steam / Water Cycle", fa: "سیکل بخار و آب" },
  },
  {
    code: "MBA",
    title: { en: "Gas Turbine Plant", fa: "واحد توربین گاز" },
    area: { en: "Power Generation", fa: "تولید توان" },
  },
  {
    code: "MAA",
    title: { en: "Steam Turbine HP Section", fa: "بخش فشارقوی توربین بخار" },
    area: { en: "Power Generation", fa: "تولید توان" },
  },
  {
    code: "MKA",
    title: { en: "Main Generator", fa: "ژنراتور اصلی" },
    area: { en: "Power Generation", fa: "تولید توان" },
  },
  {
    code: "HAD",
    title: { en: "Evaporator / Drum / Boiler", fa: "بویلر / درام / اواپراتور" },
    area: { en: "Steam Generation", fa: "تولید بخار" },
  },
  {
    code: "HAH",
    title: { en: "Superheater System", fa: "سیستم سوپرهیتر" },
    area: { en: "Steam Generation", fa: "تولید بخار" },
  },
  {
    code: "BFA",
    title: { en: "LV Main Distribution Switchgear", fa: "تابلو توزیع فشارضعیف اصلی" },
    area: { en: "Power Transmission", fa: "برق و قدرت" },
  },
  {
    code: "BBA",
    title: { en: "MV Normal Switchgear", fa: "تابلو فشارمتوسط نرمال" },
    area: { en: "Power Transmission", fa: "برق و قدرت" },
  },
  {
    code: "BAT",
    title: { en: "Generator Step-Up Transformer", fa: "ترانس افزاینده ژنراتور" },
    area: { en: "Power Transmission", fa: "برق و قدرت" },
  },
  {
    code: "PAB",
    title: { en: "Main Cooling Water System", fa: "سیستم آب خنک‌کننده اصلی" },
    area: { en: "Auxiliary Cooling", fa: "خنک‌کاری کمکی" },
  },
  {
    code: "PGB",
    title: { en: "Closed Cooling Water System", fa: "آب خنک‌کننده مدار بسته" },
    area: { en: "Auxiliary Cooling", fa: "خنک‌کاری کمکی" },
  },
  {
    code: "QJA",
    title: { en: "Instrument Air Supply", fa: "سیستم هوای ابزار دقیق" },
    area: { en: "Auxiliary Services", fa: "سرویس‌های کمکی" },
  },
  {
    code: "QKA",
    title: { en: "Service Air Supply", fa: "سیستم هوای سرویس" },
    area: { en: "Auxiliary Services", fa: "سرویس‌های کمکی" },
  },
  {
    code: "EKA",
    title: { en: "Fuel Gas System", fa: "سیستم سوخت گاز" },
    area: { en: "Fuel Supply", fa: "تأمین سوخت" },
  },
  {
    code: "EGA",
    title: { en: "Fuel Oil System", fa: "سیستم سوخت مایع (گازوئیل/مازوت)" },
    area: { en: "Fuel Supply", fa: "تأمین سوخت" },
  },
  {
    code: "GCA",
    title: { en: "Water Treatment / Demin Plant", fa: "تصفیه‌خانه آب و دمین" },
    area: { en: "Water Supply", fa: "تأمین آب" },
  },
  {
    code: "SGA",
    title: { en: "Fire Protection System", fa: "سیستم اطفای حریق" },
    area: { en: "Safety & HVAC", fa: "ایمنی و تهویه" },
  },
  {
    code: "CJA",
    title: { en: "Unit DCS / Control System", fa: "سیستم کنترل مرکزی (DCS)" },
    area: { en: "I&C", fa: "ابزار دقیق و کنترل" },
  },
];

export const KKS_EQUIPMENT: readonly KksEquipmentSpec[] = [
  { code: "AA", title: { en: "Valves / Dampers", fa: "شیرآلات / دمپرها" }, category: "mechanical" },
  { code: "AP", title: { en: "Pump Units", fa: "پمپ‌ها" }, category: "mechanical" },
  {
    code: "AN",
    title: { en: "Compressors / Fans", fa: "کمپرسورها / فن‌ها" },
    category: "mechanical",
  },
  {
    code: "AT",
    title: { en: "Filters / Separators / Cleaners", fa: "فیلترها / جداکننده‌ها" },
    category: "mechanical",
  },
  {
    code: "AC",
    title: { en: "Heat Exchangers", fa: "مبدل‌های حرارتی" },
    category: "mechanical",
  },
  {
    code: "BB",
    title: { en: "Vessels / Storage Tanks", fa: "مخازن ذخیره / تحت فشار" },
    category: "mechanical",
  },
  { code: "BR", title: { en: "Piping / Ducts", fa: "لوله‌کشی / داکت‌ها" }, category: "mechanical" },
  { code: "CF", title: { en: "Flow Measurement", fa: "اندازه‌گیری دبی" }, category: "measurement" },
  { code: "CL", title: { en: "Level Measurement", fa: "اندازه‌گیری سطح" }, category: "measurement" },
  {
    code: "CP",
    title: { en: "Pressure Measurement", fa: "اندازه‌گیری فشار" },
    category: "measurement",
  },
  {
    code: "CT",
    title: { en: "Temperature Measurement", fa: "اندازه‌گیری دما" },
    category: "measurement",
  },
  {
    code: "CQ",
    title: { en: "Analytical / Quality Measurement", fa: "اندازه‌گیری آنالیتیکال / کیفیت" },
    category: "measurement",
  },
  {
    code: "CG",
    title: { en: "Position / Distance / Vibration", fa: "موقعیت / فاصله / ارتعاش" },
    category: "measurement",
  },
  {
    code: "CS",
    title: { en: "Speed / Frequency Measurement", fa: "اندازه‌گیری دور / فرکانس" },
    category: "measurement",
  },
  {
    code: "CE",
    title: { en: "Electrical Variables", fa: "اندازه‌گیری پارامترهای الکتریکی" },
    category: "electrical",
  },
  {
    code: "EY",
    title: { en: "Safety / Protection Circuits", fa: "مدارهای ایمنی و حفاظت" },
    category: "safety",
  },
  {
    code: "GH",
    title: { en: "Electrical Cubicles / Panels", fa: "تابلوها و کابینت‌های برق" },
    category: "electrical",
  },
  {
    code: "GS",
    title: { en: "Switchgear / Circuit Breakers", fa: "کلیدها و تجهیزات کلیدزنی" },
    category: "electrical",
  },
];

export const SIL_LEVELS: readonly SilLevelSpec[] = [
  {
    sil: "SIL 1",
    pfdAvgRange: "10⁻² to < 10⁻¹",
    rrfRange: "10 to 100",
    pfhRange: "10⁻⁶ to < 10⁻⁵ /h",
    availabilityPct: "90–99%",
    architectureNote: {
      en: "Typically 1oo1 (SFF ≥ 60% for Type A)",
      fa: "معمولاً معماری 1oo1 (یا SFF ≥ 60%)",
    },
  },
  {
    sil: "SIL 2",
    pfdAvgRange: "10⁻³ to < 10⁻²",
    rrfRange: "100 to 1,000",
    pfhRange: "10⁻⁷ to < 10⁻⁶ /h",
    availabilityPct: "99–99.9%",
    architectureNote: {
      en: "Typically 1oo1 (certified) or 1oo2 / 2oo3",
      fa: "معمولاً 1oo1 گواهی‌شده یا 1oo2 / 2oo3",
    },
  },
  {
    sil: "SIL 3",
    pfdAvgRange: "10⁻⁴ to < 10⁻³",
    rrfRange: "1,000 to 10,000",
    pfhRange: "10⁻⁸ to < 10⁻⁷ /h",
    availabilityPct: "99.9–99.99%",
    architectureNote: {
      en: "Redundant HFT ≥ 1 (1oo2, 2oo3 voting)",
      fa: "افزونگی HFT ≥ 1 (رأی‌گیری 1oo2 یا 2oo3)",
    },
  },
  {
    sil: "SIL 4",
    pfdAvgRange: "10⁻⁵ to < 10⁻⁴",
    rrfRange: "10,000 to 100,000",
    pfhRange: "10⁻⁹ to < 10⁻⁸ /h",
    availabilityPct: "99.99–99.999%",
    architectureNote: {
      en: "Rare in process; prefer inherently safe design",
      fa: "نادر در صنعت فرآیند؛ اولویت با طراحی ذاتاً ایمن",
    },
  },
];
