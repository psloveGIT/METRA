import { defineStandardRef } from "@metra/engineering-core";
import type {
  Api526OrificeEntry,
  Api610PumpTypeEntry,
  Api650MaterialEntry,
  Api650MinPlateEntry,
  AsmeJointEfficiencyEntry,
  AsmeVesselMaterialEntry,
} from "@metra/engineering-core/plant-equipment";

export const API_526_REF = defineStandardRef({
  standard: "API 526 / API 520 Part I",
  edition: "7th Ed. (2017) / 10th Ed. (2020)",
  publisher: "API",
  clause: "Table 2 (Standard Effective Orifice Areas D–T)",
  notes: "Official 14 standard flanged steel pressure-relief valve orifice designations and areas.",
  verifiedByTest: true,
});

export const API_610_REF = defineStandardRef({
  standard: "API 610",
  edition: "12th Ed. (2021)",
  publisher: "API",
  clause: "Table 1 — Centrifugal Pump Type Designations (OH, BB, VS)",
  notes:
    "All 18 API 610 heavy-duty centrifugal pump types used in refinery and power-plant service.",
  verifiedByTest: true,
});

export const API_650_ASME_REF = defineStandardRef({
  standard: "API 650 / ASME BPVC Sec. VIII Div. 1",
  edition: "13th Ed. (2020) / 2023",
  publisher: "API",
  clause: "API 650 Tables 5.2a & 5.6.1.1; ASME VIII UW-12 & II-D Table 1A",
  clauseFa: "جداول 5.2a و 5.6.1.1 استاندارد API 650؛ بند UW-12 و جدول تنش مجاز ASME II-D",
  notes:
    "SI allowable stresses for welded atmospheric tanks (API 650 1-Foot method) and ambient allowable stresses / UW-12 joint efficiencies for pressure vessels.",
  notesFa:
    "تنش‌های مجاز SI برای مخازن ذخیره اتمسفریک (روش ۱ فوت API 650) و مخازن تحت فشار (ASME VIII Div. 1).",
  verifiedByTest: true,
});

export const ASME_VIII_REF = defineStandardRef({
  standard: "ASME BPVC Sec. VIII Div. 1",
  edition: "2023",
  publisher: "ASME",
  clause: "UG-27, UG-32, UW-12 & Sec. II-D Table 1A",
  clauseFa: "بندهای UG-27، UG-32، UW-12 و جدول تنش مجاز II-D Table 1A",
  notes:
    "Minimum required thickness and MAWP formulas for cylindrical shells, 2:1 ellipsoidal heads, and hemispherical heads.",
  notesFa:
    "روابط حداقل ضخامت و فشار مجاز کاری (MAWP) برای پوسته استوانه‌ای، عدسی بیضوی ۲:۱ و عدسی نیم‌کره.",
  verifiedByTest: true,
});

export const API_650_REF = defineStandardRef({
  standard: "API 650",
  edition: "13th Ed. (2020)",
  publisher: "API",
  clause: "Section 5.6.3 (1-Foot Method), Tables 5.2a & 5.6.1.1",
  clauseFa: "بخش 5.6.3 (روش ۱ فوت) و جداول 5.2a و 5.6.1.1",
  notes:
    "Welded atmospheric storage tanks — SI allowable stresses (S_d/S_t) and nominal minimum shell plate thicknesses.",
  notesFa: "مخازن ذخیره اتمسفریک جوشی — تنش‌های مجاز طراحی/هیدروتست و حداقل ضخامت اسمی ورق پوسته.",
  verifiedByTest: true,
});

export const STANDARD_REF = API_526_REF;

export const API_526_ORIFICES: readonly Api526OrificeEntry[] = [
  {
    id: "psv-d",
    letter: "D",
    areaIn2: "0.110",
    areaMm2: "71",
    typicalInletOutlet: "1D2",
    notes: {
      fa: "سرویس‌های ابزاردقیق و دبی پایین.",
      en: "Small instrumentation and low-flow relief duties.",
    },
  },
  {
    id: "psv-e",
    letter: "E",
    areaIn2: "0.196",
    areaMm2: "126",
    typicalInletOutlet: "1E2",
    notes: {
      fa: "تخلیه حرارتی خطوط و تجهیزات کوچک.",
      en: "Thermal relief and small equipment protection.",
    },
  },
  {
    id: "psv-f",
    letter: "F",
    areaIn2: "0.307",
    areaMm2: "198",
    typicalInletOutlet: "1.5F2",
    notes: {
      fa: "پرکاربرد در فشارهای بالا و خطوط گاز.",
      en: "Common high-pressure gas and steam relief.",
    },
  },
  {
    id: "psv-g",
    letter: "G",
    areaIn2: "0.503",
    areaMm2: "325",
    typicalInletOutlet: "1.5G3",
    notes: { fa: "سرویس‌های عمومی مایع و بخار.", en: "General liquid and vapor process relief." },
  },
  {
    id: "psv-h",
    letter: "H",
    areaIn2: "0.785",
    areaMm2: "506",
    typicalInletOutlet: "1.5H3 / 2H3",
    notes: {
      fa: "مخازن متوسط و خطوط فرآیندی.",
      en: "Medium vessels and process line overpressure.",
    },
  },
  {
    id: "psv-j",
    letter: "J",
    areaIn2: "1.287",
    areaMm2: "830",
    typicalInletOutlet: "2J3 / 3J4",
    notes: {
      fa: "تجهیزات فرآیندی با ظرفیت متوسط.",
      en: "Medium-capacity refinery and utility vessels.",
    },
  },
  {
    id: "psv-k",
    letter: "K",
    areaIn2: "1.838",
    areaMm2: "1186",
    typicalInletOutlet: "3K4",
    notes: {
      fa: "بخار و هیدروکربن در ظرفیت‌های بالاتر.",
      en: "Higher-capacity steam and hydrocarbon service.",
    },
  },
  {
    id: "psv-l",
    letter: "L",
    areaIn2: "2.853",
    areaMm2: "1841",
    typicalInletOutlet: "3L4 / 4L6",
    notes: {
      fa: "حفاظت از آتش‌سوزی (Fire Case) مخازن بزرگ.",
      en: "Frequently selected for vessel fire-case relief.",
    },
  },
  {
    id: "psv-m",
    letter: "M",
    areaIn2: "3.60",
    areaMm2: "2323",
    typicalInletOutlet: "4M6",
    notes: {
      fa: "تخلیه اضطراری برج‌ها و درام‌ها.",
      en: "Emergency relief for columns and surge drums.",
    },
  },
  {
    id: "psv-n",
    letter: "N",
    areaIn2: "4.34",
    areaMm2: "2800",
    typicalInletOutlet: "4N6",
    notes: {
      fa: "خطوط اصلی بخار و واحدهای بزرگ.",
      en: "Main steam headers and major process units.",
    },
  },
  {
    id: "psv-p",
    letter: "P",
    areaIn2: "6.38",
    areaMm2: "4116",
    typicalInletOutlet: "4P6",
    notes: { fa: "دبی بالا در فشارهای متوسط.", en: "High-capacity relief at moderate pressures." },
  },
  {
    id: "psv-q",
    letter: "Q",
    areaIn2: "11.05",
    areaMm2: "7129",
    typicalInletOutlet: "6Q8",
    notes: {
      fa: "ظرفیت بسیار بالا؛ بررسی نیروی عکس‌العمل الزامی است.",
      en: "Very high flow; reaction force analysis required.",
    },
  },
  {
    id: "psv-r",
    letter: "R",
    areaIn2: "16.0",
    areaMm2: "10323",
    typicalInletOutlet: "6R8 / 6R10",
    notes: {
      fa: "تخلیه اضطراری بزرگ در فشار پایین/متوسط.",
      en: "Large low-to-medium pressure blowdown.",
    },
  },
  {
    id: "psv-t",
    letter: "T",
    areaIn2: "26.0",
    areaMm2: "16774",
    typicalInletOutlet: "8T10",
    notes: {
      fa: "بزرگ‌ترین اوریفیس استاندارد API 526.",
      en: "Largest standard API 526 flanged orifice.",
    },
  },
];

export const API_610_PUMP_TYPES: readonly Api610PumpTypeEntry[] = [
  {
    id: "p-oh1",
    code: "OH1",
    family: "OH",
    title: { fa: "آویزان، پایه‌دار (Foot-Mounted)", en: "Foot-Mounted Single-Stage Overhung" },
    mounting: { fa: "افقی، نصب روی پایه از پایین", en: "Horizontal, foot-mounted" },
    impellerArrangement: { fa: "یک‌مرحله‌ای، آویزان (Overhung)", en: "Single-stage, overhung" },
    typicalService: {
      fa: "آب خنک‌کن، انتقال سیالات دمای پایین",
      en: "Cooling water, low-temperature transfer",
    },
    notes: {
      fa: "محدودیت انبساط حرارتی به دلیل نصب پایه‌دار.",
      en: "Thermal expansion limit due to foot mounting.",
    },
  },
  {
    id: "p-oh2",
    code: "OH2",
    family: "OH",
    title: { fa: "آویزان، نصب محوری (Centerline)", en: "Centerline-Mounted Single-Stage Overhung" },
    mounting: { fa: "افقی، نصب هم‌محور (Centerline)", en: "Horizontal, centerline-mounted" },
    impellerArrangement: { fa: "یک‌مرحله‌ای، آویزان", en: "Single-stage, overhung" },
    typicalService: {
      fa: "پرکاربردترین پمپ فرآیندی پالایشگاه و دمای بالا",
      en: "Workhorse refinery hot-process pump",
    },
    notes: {
      fa: "تحمل عالی انبساط حرارتی و نگهداری Back Pull-Out.",
      en: "Ideal for high temperatures with back pull-out.",
    },
  },
  {
    id: "p-oh3",
    code: "OH3",
    family: "OH",
    title: {
      fa: "عمودی این‌لاین با بیرینگ جداگانه",
      en: "Vertical In-Line with Separate Bearing Housing",
    },
    mounting: { fa: "عمودی، این‌لاین", en: "Vertical, in-line" },
    impellerArrangement: { fa: "یک‌مرحله‌ای، آویزان", en: "Single-stage, overhung" },
    typicalService: {
      fa: "رفلاکس، گردش فرآیندی با فضای محدود",
      en: "Reflux and space-constrained process loops",
    },
    notes: {
      fa: "بار محوری را بیرینگ پمپ تحمل می‌کند.",
      en: "Bearing bracket absorbs hydraulic thrust.",
    },
  },
  {
    id: "p-oh4",
    code: "OH4",
    family: "OH",
    title: { fa: "عمودی این‌لاین کوپل سخت", en: "Vertical In-Line Rigidly Coupled" },
    mounting: { fa: "عمودی، این‌لاین کوپل سخت", en: "Vertical, rigidly coupled" },
    impellerArrangement: {
      fa: "یک‌مرحله‌ای، بدون بیرینگ جدا",
      en: "Single-stage, motor-bearing supported",
    },
    typicalService: { fa: "سرویس‌های سبک و تمیز", en: "Light clean utility services" },
    notes: {
      fa: "محدود در دمای بالا و تعویض مکانیکال سیل.",
      en: "Requires motor lifting for seal maintenance.",
    },
  },
  {
    id: "p-oh5",
    code: "OH5",
    family: "OH",
    title: { fa: "عمودی این‌لاین کلوز-کوپل", en: "Vertical In-Line Close-Coupled" },
    mounting: { fa: "عمودی، کلوز-کوپل", en: "Vertical, close-coupled" },
    impellerArrangement: {
      fa: "پروانه مستقیماً روی شفت موتور",
      en: "Impeller mounted on motor shaft",
    },
    typicalService: { fa: "سیالات تمیز با توان پایین", en: "Low-power clean duties" },
    notes: {
      fa: "فضای نصب بسیار کم و هزینه اقتصادی.",
      en: "Compact footprint with minimal piping loads.",
    },
  },
  {
    id: "p-oh6",
    code: "OH6",
    family: "OH",
    title: { fa: "دور بالا با گیربکس یکپارچه", en: "High-Speed Integrally Geared" },
    mounting: {
      fa: "افقی یا عمودی با گیربکس افزاینده",
      en: "Horizontal/vertical with integral gearbox",
    },
    impellerArrangement: { fa: "یک‌مرحله‌ای دور بسیار بالا", en: "Single-stage, high-speed" },
    typicalService: {
      fa: "دبی کم و هد بسیار بالا (مانند تزریق شیمیایی/دیزل)",
      en: "Low-flow, high-head charge or injection",
    },
    notes: {
      fa: "جایگزین جمع‌وجور پمپ‌های چندمرحله‌ای در دبی کم.",
      en: "Compact alternative to multistage at low flow.",
    },
  },
  {
    id: "p-bb1",
    code: "BB1",
    family: "BB",
    title: {
      fa: "دوتکه محوری، یک یا دومرحله‌ای",
      en: "Axially Split, 1- or 2-Stage Between Bearings",
    },
    mounting: { fa: "افقی، بین دو یاتاقان", en: "Horizontal, between bearings" },
    impellerArrangement: {
      fa: "۱ یا ۲ مرحله‌ای، دوتکه محوری",
      en: "1–2 stage, axially split casing",
    },
    typicalService: {
      fa: "آب خنک‌کن، انتقال خط لوله و آتش‌نشانی",
      en: "Cooling water, pipelines, fire-water",
    },
    notes: {
      fa: "باز شدن پوسته بالایی بدون جدا کردن لوله‌کشی.",
      en: "Top casing opens without disturbing piping.",
    },
  },
  {
    id: "p-bb2",
    code: "BB2",
    family: "BB",
    title: {
      fa: "دوتکه شعاعی، یک یا دومرحله‌ای",
      en: "Radially Split, 1- or 2-Stage Between Bearings",
    },
    mounting: { fa: "افقی، هم‌محور (Centerline)", en: "Horizontal, centerline-mounted" },
    impellerArrangement: {
      fa: "۱ یا ۲ مرحله‌ای، دوتکه شعاعی",
      en: "1–2 stage, radially split casing",
    },
    typicalService: {
      fa: "سرویس‌های داغ و فشار متوسط پالایشگاهی",
      en: "High-temp, medium-pressure refinery service",
    },
    notes: { fa: "مناسب‌تر از BB1 در دماهای بالای 200 °C.", en: "Preferred over BB1 above 200 °C." },
  },
  {
    id: "p-bb3",
    code: "BB3",
    family: "BB",
    title: { fa: "چندمرحله‌ای دوتکه محوری", en: "Axially Split Multistage" },
    mounting: { fa: "افقی، بین دو یاتاقان", en: "Horizontal, between bearings" },
    impellerArrangement: { fa: "چندمرحله‌ای روبه‌رو (Opposed)", en: "Multistage, opposed impellers" },
    typicalService: {
      fa: "خطوط انتقال نفت، تغذیه بویلر فشار متوسط",
      en: "Pipeline booster, medium-pressure BFW",
    },
    notes: {
      fa: "بالانس ذاتی نیروی محوری با آرایش روبه‌روی پروانه‌ها.",
      en: "Inherent axial thrust balance via opposed stages.",
    },
  },
  {
    id: "p-bb4",
    code: "BB4",
    family: "BB",
    title: {
      fa: "چندمرحله‌ای تک‌پوسته سکشنال (Ring-Section)",
      en: "Single-Casing Radially Split Multistage",
    },
    mounting: { fa: "افقی، تای‌رود (Tie-Rod)", en: "Horizontal, ring-section" },
    impellerArrangement: {
      fa: "چندمرحله‌ای هم‌سو با دیسک بالانس",
      en: "Multistage with balance drum/disc",
    },
    typicalService: {
      fa: "تغذیه بویلر نیروگاهی فشار متوسط",
      en: "Medium-pressure boiler feedwater",
    },
    notes: {
      fa: "اقتصادی‌تر از BB5 با نگهداری پیچیده‌تر.",
      en: "Lower cost than BB5; requires more disassembly.",
    },
  },
  {
    id: "p-bb5",
    code: "BB5",
    family: "BB",
    title: { fa: "چندمرحله‌ای دوپوسته (Barrel)", en: "Double-Casing (Barrel) Multistage" },
    mounting: { fa: "افقی، هم‌محور سنگین", en: "Horizontal, centerline double-casing" },
    impellerArrangement: {
      fa: "کارتریج داخلی درون بشکه فورج‌شده",
      en: "Inner bundle inside forged barrel",
    },
    typicalService: {
      fa: "تغذیه بویلر فشار بالای نیروگاهی و تزریق آب",
      en: "High-pressure BFW and water injection",
    },
    notes: {
      fa: "بالاترین ایمنی و قابلیت اطمینان در فشارهای فوق بالا.",
      en: "Highest safety containment for extreme pressure.",
    },
  },
  {
    id: "p-vs1",
    code: "VS1",
    family: "VS",
    title: {
      fa: "عمودی توربینی (Wet-Pit Diffuser)",
      en: "Vertically Suspended Single-Casing Diffuser",
    },
    mounting: { fa: "عمودی، غوطه‌ور در حوضچه", en: "Vertical, wet-pit suspended" },
    impellerArrangement: { fa: "تک یا چندمرحله‌ای دیفیوزری", en: "Single/multistage diffuser bowl" },
    typicalService: {
      fa: "آبگیری دریا، برج خنک‌کن و آتش‌نشانی",
      en: "Seawater intake, cooling tower, fire pumps",
    },
    notes: {
      fa: "جریان خروجی از درون ستون عمودی به بالا می‌رود.",
      en: "Discharge flows up through the suspension column.",
    },
  },
  {
    id: "p-vs2",
    code: "VS2",
    family: "VS",
    title: { fa: "عمودی حلزونی (Wet-Pit Volute)", en: "Vertically Suspended Single-Casing Volute" },
    mounting: { fa: "عمودی، غوطه‌ور در حوضچه", en: "Vertical, wet-pit suspended" },
    impellerArrangement: {
      fa: "حلزونی تک یا چندمرحله‌ای",
      en: "Volute bowl, separate discharge pipe",
    },
    typicalService: { fa: "سرویس‌های دارای ذرات یا دبی بالا", en: "Circulating water and drainage" },
    notes: {
      fa: "دارای لوله تخلیه مجزا از ستون شفت.",
      en: "Uses a dedicated external discharge riser.",
    },
  },
  {
    id: "p-vs3",
    code: "VS3",
    family: "VS",
    title: { fa: "عمودی محوری (Axial Flow)", en: "Vertically Suspended Axial-Flow" },
    mounting: { fa: "عمودی، غوطه‌ور", en: "Vertical, wet-pit" },
    impellerArrangement: { fa: "پروانه ملخی جریان محوری", en: "Axial-flow propeller" },
    typicalService: {
      fa: "دبی بسیار زیاد با هد پایین (تصفیه و زهکشی)",
      en: "Very high flow, low head flood/CW",
    },
    notes: { fa: "منحنی توان صعودی در دبی صفر.", en: "Horsepower rises toward shutoff head." },
  },
  {
    id: "p-vs4",
    code: "VS4",
    family: "VS",
    title: { fa: "عمودی سامپ (Line-Shaft)", en: "Vertically Suspended Line-Shaft Sump" },
    mounting: { fa: "عمودی با شفت خطی درون حوضچه", en: "Vertical sump with line shaft" },
    impellerArrangement: { fa: "تک‌مرحله‌ای حلزونی", en: "Single-stage volute sump" },
    typicalService: {
      fa: "درین مخازن، اسید/قلیا و پساب صنعتی",
      en: "Sump drainage and closed-drain tanks",
    },
    notes: {
      fa: "روان‌کاری بیرینگ‌های شفت توسط سیال یا آب شستشو.",
      en: "Column bearings lubricated by fluid or flush.",
    },
  },
  {
    id: "p-vs5",
    code: "VS5",
    family: "VS",
    title: { fa: "عمودی سامپ کانتی‌لیور", en: "Vertically Suspended Cantilever Sump" },
    mounting: { fa: "عمودی بدون بیرینگ غوطه‌ور", en: "Vertical, no submerged bearings" },
    impellerArrangement: { fa: "شفت ضخیم آویزان از بالا", en: "Cantilevered stiff shaft" },
    typicalService: {
      fa: "سیالات ساینده، اسلاری و پساب کثیف",
      en: "Abrasive slurries and corrosive sumps",
    },
    notes: {
      fa: "عمر بسیار بالا به دلیل حذف کامل بیرینگ زیر سیال.",
      en: "Zero submerged bearings eliminates dry-run failure.",
    },
  },
  {
    id: "p-vs6",
    code: "VS6",
    family: "VS",
    title: { fa: "عمودی دوپوسته دیفیوزری (Can Pump)", en: "Double-Casing Diffuser (Can) Pump" },
    mounting: { fa: "عمودی با قوطی مکش مدفون", en: "Vertical with buried suction barrel" },
    impellerArrangement: { fa: "چندمرحله‌ای دیفیوزری", en: "Multistage diffuser inside can" },
    typicalService: {
      fa: "کندانسیت نیروگاهی و LPG با NPSHa کم",
      en: "Power-plant condensate & low-NPSHa LPG",
    },
    notes: {
      fa: "افزایش مصنوعی NPSHa به دلیل پایین رفتن اولین پروانه.",
      en: "Boosts available NPSH by lowering first stage.",
    },
  },
  {
    id: "p-vs7",
    code: "VS7",
    family: "VS",
    title: { fa: "عمودی دوپوسته حلزونی (Can Pump)", en: "Double-Casing Volute (Can) Pump" },
    mounting: { fa: "عمودی با قوطی مکش", en: "Vertical with suction barrel" },
    impellerArrangement: { fa: "حلزونی چندمرحله‌ای", en: "Multistage volute inside can" },
    typicalService: {
      fa: "سیالات فرّار و هیدروکربن‌های نزدیک به نقطه جوش",
      en: "Volatile hydrocarbons near boiling point",
    },
    notes: {
      fa: "مناسب دبی پایین/متوسط و NPSHa بحرانی.",
      en: "Alternative to VS6 for volute hydraulics.",
    },
  },
];

export const API_650_MATERIALS: readonly Api650MaterialEntry[] = [
  {
    id: "t-a36",
    grade: "ASTM A36",
    sdMpa: "160",
    stMpa: "171",
    standard: "API 650 Table 5.2a",
    notes: {
      fa: "پرکاربردترین فولاد ورق مخزن برای ضخامت‌های تا 40 mm.",
      en: "Most common carbon tank plate up to 40 mm.",
    },
  },
  {
    id: "t-a283c",
    grade: "ASTM A283 Gr. C",
    sdMpa: "137",
    stMpa: "154",
    standard: "API 650 Table 5.2a",
    notes: {
      fa: "مخازن ذخیره کوچک تا متوسط فشار اتمسفریک.",
      en: "Small-to-medium atmospheric storage tanks.",
    },
  },
  {
    id: "t-a516-70",
    grade: "ASTM A516 Gr. 70",
    sdMpa: "173",
    stMpa: "195",
    standard: "API 650 Table 5.2a",
    notes: {
      fa: "چقرمگی ضربه‌ای بهتر در دمای پایین (مطابق جدول رسمی 5.2a).",
      en: "Improved notch toughness per official Table 5.2a SI stresses.",
    },
  },
  {
    id: "t-a573-70",
    grade: "ASTM A573 Gr. 70",
    sdMpa: "193",
    stMpa: "208",
    standard: "API 650 Table 5.2a",
    notes: {
      fa: "استحکام بالا برای کاهش ضخامت کورس‌های پایینی مخازن بزرگ.",
      en: "High-strength plate for lower shell courses of large tanks.",
    },
  },
];

export const API_650_MIN_PLATES: readonly Api650MinPlateEntry[] = [
  {
    id: "mp-1",
    diameterRangeM: "D < 15 m",
    maxDiameterM: "15",
    minThicknessMm: "5",
    notes: {
      fa: "حداقل ضخامت اسمی ورق پوسته (API 650 بند 5.6.1.1).",
      en: "Nominal minimum shell plate thickness (Clause 5.6.1.1).",
    },
  },
  {
    id: "mp-2",
    diameterRangeM: "15 ≤ D < 36 m",
    maxDiameterM: "36",
    minThicknessMm: "6",
    notes: { fa: "مخازن صنعتی متوسط.", en: "Medium industrial storage tanks." },
  },
  {
    id: "mp-3",
    diameterRangeM: "36 ≤ D ≤ 60 m",
    maxDiameterM: "60",
    minThicknessMm: "8",
    notes: { fa: "مخازن بزرگ پالایشگاهی.", en: "Large refinery storage tanks." },
  },
  {
    id: "mp-4",
    diameterRangeM: "D > 60 m",
    maxDiameterM: null,
    minThicknessMm: "10",
    notes: {
      fa: "مخازن خیلی بزرگ؛ بالای 61 m روش Variable-Design-Point لازم است.",
      en: "Above 61 m diameter use Variable-Design-Point method.",
    },
  },
];

export const ASME_JOINT_EFFICIENCIES: readonly AsmeJointEfficiencyEntry[] = [
  {
    id: "je-full",
    code: "RT-1 (Full RT)",
    label: { fa: "رادیوگرافی کامل (E = 1.00)", en: "Full Radiography (E = 1.00)" },
    efficiency: "1.00",
    description: {
      fa: "جوش لب‌به‌لب نوع ۱ با آزمون رادیوگرافی کامل ۱۰۰٪.",
      en: "Type 1 butt weld with 100% radiographic examination.",
    },
  },
  {
    id: "je-spot",
    code: "RT-3 (Spot RT)",
    label: { fa: "رادیوگرافی نقطه‌ای (E = 0.85)", en: "Spot Radiography (E = 0.85)" },
    efficiency: "0.85",
    description: {
      fa: "جوش لب‌به‌لب نوع ۱ با آزمون رادیوگرافی نقطه‌ای.",
      en: "Type 1 butt weld with spot radiographic examination.",
    },
  },
  {
    id: "je-none",
    code: "RT-4 (No RT)",
    label: { fa: "بدون رادیوگرافی (E = 0.70)", en: "No Radiography (E = 0.70)" },
    efficiency: "0.70",
    description: {
      fa: "جوش لب‌به‌لب نوع ۱ بدون آزمون رادیوگرافی.",
      en: "Type 1 butt weld without radiographic examination.",
    },
  },
];

export const ASME_VESSEL_MATERIALS: readonly AsmeVesselMaterialEntry[] = [
  {
    id: "vm-sa516-70",
    grade: "SA-516 Gr. 70",
    allowableStressMpa: "138",
    maxTempC: "343",
    standard: "ASME II-D Table 1A",
    notes: {
      fa: "تنش مجاز در دمای محیط (~40 °C تا 260 °C).",
      en: "Ambient design stress (~40 °C to 260 °C).",
    },
  },
  {
    id: "vm-sa516-60",
    grade: "SA-516 Gr. 60",
    allowableStressMpa: "118",
    maxTempC: "343",
    standard: "ASME II-D Table 1A",
    notes: {
      fa: "مخازن تحت فشار عمومی فولاد کربنی.",
      en: "General carbon-steel pressure vessel service.",
    },
  },
  {
    id: "vm-304l",
    grade: "SA-240 304L",
    allowableStressMpa: "115",
    maxTempC: "427",
    standard: "ASME II-D Table 1A",
    notes: {
      fa: "تنش مجاز در دمای محیط (≤ 40 °C) برابر 115 MPa؛ در دمای بالاتر کاهش می‌یابد (مثلاً ~98 MPa در 100 °C).",
      en: "115 MPa is the ≤ 40 °C ambient allowable stress; decreases at elevated temp (e.g. ~98 MPa at 100 °C).",
    },
  },
  {
    id: "vm-316l",
    grade: "SA-240 316L",
    allowableStressMpa: "115",
    maxTempC: "427",
    standard: "ASME II-D Table 1A",
    notes: {
      fa: "تنش مجاز در دمای محیط (≤ 40 °C) برابر 115 MPa (مقاوم‌تر به حفره‌زایی کلرید)؛ در دمای بالاتر کاهش می‌یابد (~98 MPa در 100 °C).",
      en: "115 MPa is the ≤ 40 °C ambient allowable stress (improved chloride pitting resistance); decreases at elevated temp (~98 MPa at 100 °C).",
    },
  },
];
