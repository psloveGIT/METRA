import { defineStandardRef } from "@metra/engineering-core";
import type {
  AtexCategorySpec,
  AtexGasGroupSpec,
  AtexProtectionSpec,
  AtexTempClassSpec,
} from "@metra/engineering-core/instrumentation";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60079 Series",
  edition: "2020 (Ed. 7.0)",
  publisher: "IEC",
  clause: "Equipment Groups, EPLs, Protection Concepts, Gas Groups & T-Classes",
  clauseFa: "گروه‌های تجهیز، سطوح EPL، روش‌های حفاظت، گروه‌های گاز/غبار و کلاس دمایی",
  notes:
    "IECEx hazardous-area classification, zone-to-EPL mapping, Ex protection methods, representative gas/dust groups, and maximum surface temperature classes T1–T6.",
  notesFa:
    "طبقه‌بندی نواحی خطرناک IECEx، نگاشت Zone به EPL، روش‌های حفاظت Ex، گروه‌های گاز/غبار و کلاس‌های دمای سطح T1 تا T6.",
  verifiedByTest: true,
});

export const ATEX_REF = defineStandardRef({
  standard: "Directive 2014/34/EU (ATEX)",
  edition: "2014",
  publisher: "EU",
  clause: "Annex I & II Equipment Categories",
  clauseFa: "پیوست‌های I و II — دسته‌بندی تجهیزات (1G–3G / 1D–3D)",
  notes: "European directive governing equipment intended for potentially explosive atmospheres.",
  notesFa: "دستورالعمل اتحادیه اروپا برای تجهیزات مورد استفاده در اتمسفرهای مستعد انفجار.",
  verifiedByTest: true,
});

export const ATEX_CATEGORIES: readonly AtexCategorySpec[] = [
  {
    atexCategory: "1G",
    epl: "Ga",
    zone: "Zone 0",
    medium: "gas",
    protectionLevel: {
      en: "Very high (2 independent faults)",
      fa: "بسیار بالا (تحمل 2 خطای مستقل)",
    },
  },
  {
    atexCategory: "2G",
    epl: "Gb",
    zone: "Zone 1",
    medium: "gas",
    protectionLevel: {
      en: "High (expected single fault)",
      fa: "بالا (تحمل 1 خطای محتمل)",
    },
  },
  {
    atexCategory: "3G",
    epl: "Gc",
    zone: "Zone 2",
    medium: "gas",
    protectionLevel: {
      en: "Enhanced (normal operation)",
      fa: "تقویت‌شده (عملکرد نرمال)",
    },
  },
  {
    atexCategory: "1D",
    epl: "Da",
    zone: "Zone 20",
    medium: "dust",
    protectionLevel: {
      en: "Very high (conductive/cloud dust)",
      fa: "بسیار بالا (غبار مستمر)",
    },
  },
  {
    atexCategory: "2D",
    epl: "Db",
    zone: "Zone 21",
    medium: "dust",
    protectionLevel: {
      en: "High (occasional dust cloud)",
      fa: "بالا (غبار محتمل)",
    },
  },
  {
    atexCategory: "3D",
    epl: "Dc",
    zone: "Zone 22",
    medium: "dust",
    protectionLevel: {
      en: "Enhanced (unlikely short dust)",
      fa: "تقویت‌شده (غبار کوتاه‌مدت بعید)",
    },
  },
];

export const ATEX_PROTECTIONS: readonly AtexProtectionSpec[] = [
  {
    code: "d",
    standard: "IEC 60079-1",
    title: {
      en: "Flameproof Enclosure (db/dc)",
      fa: "محفظه ضدانفجار / ضدشعله (Flameproof)",
    },
    principle: {
      en: "Contains internal explosion & cools escaping flame",
      fa: "مهار انفجار داخلی و خنک‌کردن شعله خروجی",
    },
    typicalZones: "Zone 1, 2",
  },
  {
    code: "e",
    standard: "IEC 60079-7",
    title: { en: "Increased Safety (eb/ec)", fa: "ایمنی افزوده (eb/ec)" },
    principle: {
      en: "Prevents arcs, sparks & excessive temperature",
      fa: "جلوگیری از جرقه، قوس و دمای بیش‌ازحد",
    },
    typicalZones: "Zone 1, 2",
  },
  {
    code: "ia",
    standard: "IEC 60079-11",
    title: { en: "Intrinsic Safety (ia)", fa: "ایمنی ذاتی (ia)" },
    principle: {
      en: "Energy-limited circuit safe with 2 faults",
      fa: "محدودسازی انرژی حتی با 2 خطای همزمان",
    },
    typicalZones: "Zone 0, 1, 2",
  },
  {
    code: "ib",
    standard: "IEC 60079-11",
    title: { en: "Intrinsic Safety (ib)", fa: "ایمنی ذاتی (ib)" },
    principle: {
      en: "Energy-limited circuit safe with 1 fault",
      fa: "محدودسازی انرژی با 1 خطای همزمان",
    },
    typicalZones: "Zone 1, 2",
  },
  {
    code: "ic",
    standard: "IEC 60079-11",
    title: { en: "Intrinsic Safety (ic)", fa: "ایمنی ذاتی (ic)" },
    principle: {
      en: "Energy-limited circuit in normal operation",
      fa: "محدودسازی انرژی در عملکرد نرمال",
    },
    typicalZones: "Zone 2",
  },
  {
    code: "p",
    standard: "IEC 60079-2",
    title: { en: "Pressurized (px/py/pz)", fa: "فشارمثبت (px/py/pz)" },
    principle: {
      en: "Inert gas/air purge keeps explosive gas out",
      fa: "تزریق هوا/گاز خنثی برای خروج گاز قابل‌انفجار",
    },
    typicalZones: "Zone 1, 2",
  },
  {
    code: "nA",
    standard: "IEC 60079-15",
    title: { en: "Non-sparking (legacy → ec)", fa: "بدون جرقه (جایگزین با ec)" },
    principle: {
      en: "Constructed to avoid arcs/sparks normally",
      fa: "ساختار بدون جرقه در کارکرد عادی",
    },
    typicalZones: "Zone 2",
  },
  {
    code: "nC",
    standard: "IEC 60079-15",
    title: { en: "Enclosed-Break / Sealed (nC)", fa: "محفظه آب‌بندی‌شده / مهار جرقه (nC)" },
    principle: {
      en: "Sealed or enclosed-break device containing normal arcs",
      fa: "مهار جرقه‌های عملکرد عادی داخل محفظه آب‌بند",
    },
    typicalZones: "Zone 2",
  },
  {
    code: "nR",
    standard: "IEC 60079-15",
    title: { en: "Restricted Breathing (nR)", fa: "تنفس محدود (nR)" },
    principle: {
      en: "Limits ingress of explosive gas into enclosure",
      fa: "محدودکردن نفوذ گاز انفجاری به داخل محفظه",
    },
    typicalZones: "Zone 2",
  },
  {
    code: "m",
    standard: "IEC 60079-18",
    title: { en: "Encapsulation (ma/mb/mc)", fa: "رزین‌ریزی / کپسوله (ma/mb/mc)" },
    principle: {
      en: "Sealed in resin compound excluding atmosphere",
      fa: "ایزوله کامل با رزین در برابر اتمسفر انفجاری",
    },
    typicalZones: "Zone 0, 1, 2",
  },
  {
    code: "o",
    standard: "IEC 60079-6",
    title: { en: "Oil Immersion (ob/oc)", fa: "غوطه‌ور در روغن (ob/oc)" },
    principle: {
      en: "Submerged in protective insulating oil",
      fa: "غوطه‌وری قطعات در روغن عایق حفاظتی",
    },
    typicalZones: "Zone 1, 2",
  },
  {
    code: "q",
    standard: "IEC 60079-5",
    title: { en: "Powder Filling (qb)", fa: "پرشده با پودر کوارتز (qb)" },
    principle: {
      en: "Surrounded by quartz/sand to quench arcs",
      fa: "اطراف قطعات با پودر سیلیس برای خاموش‌کردن قوس",
    },
    typicalZones: "Zone 1, 2",
  },
  {
    code: "t",
    standard: "IEC 60079-31",
    title: { en: "Dust Ignition Protection (ta/tb/tc)", fa: "حفاظت در برابر غبار (ta/tb/tc)" },
    principle: {
      en: "Dust-tight enclosure & limited surface temp",
      fa: "محفظه کاملاً غباربند با دمای سطح محدود",
    },
    typicalZones: "Zone 20, 21, 22",
  },
];

export const ATEX_GAS_GROUPS: readonly AtexGasGroupSpec[] = [
  {
    group: "IIA",
    medium: "gas",
    substances: {
      en: "Propane, Methane, Gasoline, Ammonia",
      fa: "پروپان، متان، بنزین، آمونیاک",
    },
    notes: {
      en: "Least easily ignited industrial gas group",
      fa: "کمترین حساسیت اشتعال در میان گازها",
    },
  },
  {
    group: "IIB",
    medium: "gas",
    substances: {
      en: "Ethylene, City Gas, Diethyl Ether",
      fa: "اتیلن، گاز شهری، اتر",
    },
    notes: {
      en: "Moderate ignition energy; covers IIA",
      fa: "انرژی اشتعال متوسط؛ پوشش‌دهنده IIA",
    },
  },
  {
    group: "IIC",
    medium: "gas",
    substances: {
      en: "Hydrogen (H₂), Acetylene (C₂H₂), CS₂",
      fa: "هیدروژن (H₂)، استیلن، CS₂",
    },
    notes: {
      en: "Most stringent gas group; covers IIA & IIB",
      fa: "سخت‌گیرانه‌ترین گروه گازی؛ پوشش IIA و IIB",
    },
  },
  {
    group: "IIIA",
    medium: "dust",
    substances: {
      en: "Combustible flyings (cotton, fibers)",
      fa: "الیاف قابل اشتعال (پنبه و پارچه)",
    },
    notes: { en: "Group III dust rating", fa: "گروه غبار IIIA" },
  },
  {
    group: "IIIB",
    medium: "dust",
    substances: {
      en: "Non-conductive dust (grain, sugar, plastic)",
      fa: "غبار غیررسانا (آرد، شکر، پلاستیک)",
    },
    notes: { en: "Covers IIIA", fa: "پوشش‌دهنده IIIA" },
  },
  {
    group: "IIIC",
    medium: "dust",
    substances: {
      en: "Conductive dust (aluminum, carbon, metal)",
      fa: "غبار رسانا (آلومینیوم، کربن، فلزات)",
    },
    notes: {
      en: "Most stringent dust group; covers IIIA & IIIB",
      fa: "سخت‌گیرانه‌ترین گروه غبار؛ پوشش IIIA و IIIB",
    },
  },
];

export const ATEX_TEMP_CLASSES: readonly AtexTempClassSpec[] = [
  {
    tempClass: "T1",
    maxSurfaceC: "450",
    exampleGas: { en: "Hydrogen, Methane, CO", fa: "هیدروژن، متان، CO" },
  },
  {
    tempClass: "T2",
    maxSurfaceC: "300",
    exampleGas: { en: "Acetylene, Ethylene, Ethanol", fa: "استیلن، اتیلن، اتانول" },
  },
  {
    tempClass: "T3",
    maxSurfaceC: "200",
    exampleGas: { en: "Gasoline, Diesel, Hexane", fa: "بنزین، گازوئیل، هگزان" },
  },
  {
    tempClass: "T4",
    maxSurfaceC: "135",
    exampleGas: { en: "Acetaldehyde, Ethyl Ether", fa: "استالدئید، اتیل‌اتر" },
  },
  {
    tempClass: "T5",
    maxSurfaceC: "100",
    exampleGas: { en: "Special low-AIT vapors", fa: "بخارات با دمای خوداشتعال پایین" },
  },
  {
    tempClass: "T6",
    maxSurfaceC: "85",
    exampleGas: { en: "Carbon Disulfide (CS₂)", fa: "دی‌سولفید کربن (CS₂)" },
  },
];
