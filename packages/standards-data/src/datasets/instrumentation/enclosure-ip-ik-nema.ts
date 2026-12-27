import { defineStandardRef } from "@metra/engineering-core";
import type {
  IkRatingSpec,
  IpDigitSpec,
  NemaIpCrossRef,
} from "@metra/engineering-core/instrumentation";

export const IP_REF = defineStandardRef({
  standard: "IEC 60529",
  edition: "2013",
  publisher: "IEC",
  clause: "Degrees of Protection Provided by Enclosures (IP00–IP69K)",
  clauseFa: "درجه حفاظت محفظه‌ها در برابر اجسام جامد و آب (IP00 تا IP69K)",
  notes:
    "Full IEC 60529 solid-object, water-ingress, additional access letter (A–D), and supplementary letter (H/M/S/W) codes.",
  notesFa:
    "کدهای کامل IEC 60529 شامل رقم اجسام جامد، رقم نفوذ آب، حروف اضافی (A–D) و حروف تکمیلی (H/M/S/W).",
  verifiedByTest: true,
});

export const IK_REF = defineStandardRef({
  standard: "IEC 62262",
  edition: "2021",
  publisher: "IEC",
  clause: "Degrees of Protection Against External Mechanical Impacts (IK00–IK10)",
  clauseFa: "درجه حفاظت محفظه در برابر ضربات مکانیکی خارجی (IK00 تا IK10)",
  notes: "Defines impact energy (0–20 J), striker mass, and drop height test requirements.",
  notesFa: "تعریف انرژی ضربه (۰ تا ۲۰ ژول)، جرم چکش و ارتفاع سقوط در آزمون مقاومت مکانیکی.",
  verifiedByTest: true,
});

export const NEMA_250_REF = defineStandardRef({
  standard: "NEMA 250",
  edition: "2020",
  publisher: "NEMA",
  clause: "Enclosures for Electrical Equipment — Approximate NEMA → IP Cross-Reference",
  clauseFa: "محفظه‌های تجهیزات الکتریکی — مقایسه تقریبی NEMA به IP",
  notes:
    "Approximate one-way NEMA → IP reference. NEMA 250 additionally covers corrosion, icing, oil/coolant seepage, and gasket aging.",
  notesFa:
    "مقایسه تقریبی یک‌طرفه از NEMA به IP؛ استاندارد NEMA 250 موارد خوردگی، یخ‌زدگی خارجی و نفوذ روغن را نیز پوشش می‌دهد.",
  verifiedByTest: true,
});

export const STANDARD_REF = IP_REF;

export const NEMA_DISCLAIMER = {
  en: "NEMA 250 tests additional factors not covered by IEC 60529 (corrosion resistance, external icing, oil/coolant seepage, gasket aging, and constructional strength). Conversion is approximate NEMA → IP only, never strictly IP → NEMA.",
  fa: "استاندارد NEMA 250 معیارهایی فراتر از IEC 60529 را می‌سنجد (مقاومت خوردگی، یخ‌زدگی خارجی، نفوذ روغن/خنک‌کننده و استحکام مکانیکی). تبدیل فقط به‌صورت تقریبی از NEMA به IP معتبر است.",
} as const;

export const IP_FIRST_DIGITS: readonly IpDigitSpec[] = [
  {
    code: "0",
    title: { en: "No protection", fa: "بدون حفاظت" },
    description: {
      en: "No protection against contact or ingress of solid objects",
      fa: "بدون حفاظت در برابر تماس یا ورود اجسام جامد",
    },
  },
  {
    code: "1",
    title: { en: "> 50 mm (Back of hand)", fa: "> 50 mm (پشت دست)" },
    description: {
      en: "Protected against solid objects larger than 50 mm",
      fa: "حفاظت در برابر اجسام جامد بزرگ‌تر از 50 mm",
    },
  },
  {
    code: "2",
    title: { en: "> 12.5 mm (Finger)", fa: "> 12.5 mm (انگشت)" },
    description: {
      en: "Protected against solid objects larger than 12.5 mm",
      fa: "حفاظت در برابر اجسام جامد بزرگ‌تر از 12.5 mm",
    },
  },
  {
    code: "3",
    title: { en: "> 2.5 mm (Tools / thick wire)", fa: "> 2.5 mm (ابزار و سیم ضخیم)" },
    description: {
      en: "Protected against solid objects larger than 2.5 mm",
      fa: "حفاظت در برابر اجسام جامد بزرگ‌تر از 2.5 mm",
    },
  },
  {
    code: "4",
    title: { en: "> 1.0 mm (Small wire)", fa: "> 1.0 mm (سیم نازک)" },
    description: {
      en: "Protected against solid objects larger than 1.0 mm",
      fa: "حفاظت در برابر اجسام جامد بزرگ‌تر از 1.0 mm",
    },
  },
  {
    code: "5",
    title: { en: "Dust-protected", fa: "حفاظت در برابر گردوغبار" },
    description: {
      en: "Limited dust ingress permitted; no harmful interference",
      fa: "نفوذ محدود گردوغبار مجاز است ولی به عملکرد دستگاه آسیب نمی‌زند",
    },
  },
  {
    code: "6",
    title: { en: "Dust-tight", fa: "کاملاً ضدرگردوغبار (Dust-tight)" },
    description: {
      en: "Complete protection against dust ingress (vacuum test)",
      fa: "حفاظت کامل در برابر هرگونه نفوذ گردوغبار (تست خلأ)",
    },
  },
  {
    code: "X",
    title: { en: "Not tested / unspecified", fa: "نامشخص / بدون تست" },
    description: {
      en: "Solid-object protection not evaluated or specified",
      fa: "حفاظت در برابر اجسام جامد مشخص یا آزمایش نشده است",
    },
  },
];

export const IP_SECOND_DIGITS: readonly IpDigitSpec[] = [
  {
    code: "0",
    title: { en: "No protection", fa: "بدون حفاظت" },
    description: { en: "No protection against water", fa: "بدون حفاظت در برابر آب" },
  },
  {
    code: "1",
    title: { en: "Dripping water (vertical)", fa: "چکه عمودی آب" },
    description: {
      en: "Protected against vertically falling water drops",
      fa: "حفاظت در برابر چکه کردن عمودی قطرات آب",
    },
  },
  {
    code: "2",
    title: { en: "Dripping water (15° tilt)", fa: "چکه آب با زاویه 15°" },
    description: {
      en: "Protected against dripping water when tilted up to 15°",
      fa: "حفاظت در برابر چکه آب در شیب تا 15 درجه",
    },
  },
  {
    code: "3",
    title: { en: "Spraying water (60°)", fa: "پاشش آب (60°)" },
    description: {
      en: "Protected against water sprayed up to 60° from vertical",
      fa: "حفاظت در برابر اسپری آب تا زاویه 60° از عمود",
    },
  },
  {
    code: "4",
    title: { en: "Splashing water", fa: "ترشح آب از همه جهات" },
    description: {
      en: "Protected against water splashed from any direction",
      fa: "حفاظت در برابر ترشح آب از هر جهت",
    },
  },
  {
    code: "5",
    title: { en: "Water jets (6.3 mm)", fa: "جت آب کم‌فشار (6.3 mm)" },
    description: {
      en: "Protected against low-pressure water jets (12.5 L/min)",
      fa: "حفاظت در برابر جت آب کم‌فشار از هر جهت (12.5 L/min)",
    },
  },
  {
    code: "6",
    title: { en: "Powerful water jets (12.5 mm)", fa: "جت آب پرقدرت (12.5 mm)" },
    description: {
      en: "Protected against powerful water jets (100 L/min) / heavy seas",
      fa: "حفاظت در برابر جت آب پرقدرت (100 L/min) و امواج دریا",
    },
  },
  {
    code: "7",
    title: { en: "Temporary immersion (1 m)", fa: "غوطه‌وری موقت (1 m)" },
    description: {
      en: "Immersion at 1 m depth for 30 minutes",
      fa: "غوطه‌وری تا عمق 1 m به مدت 30 دقیقه",
    },
  },
  {
    code: "8",
    title: { en: "Continuous immersion (> 1 m)", fa: "غوطه‌وری دائم (> 1 m)" },
    description: {
      en: "Continuous immersion under manufacturer-specified depth & duration",
      fa: "غوطه‌وری پیوسته در عمق و زمان تعیین‌شده توسط سازنده",
    },
  },
  {
    code: "9",
    title: { en: "High-temp / high-pressure jet", fa: "واترجت داغ پرفشار" },
    description: {
      en: "IEC 60529 high-pressure, high-temperature washdown (80 °C, 80–100 bar)",
      fa: "شستشو با فشار بالا و دمای بالا مطابق IEC 60529 (80 °C، 80–100 bar)",
    },
  },
  {
    code: "9K",
    title: { en: "Steam-jet / washdown (ISO 20653)", fa: "بخار و واترجت صنعتی (IP69K)" },
    description: {
      en: "Close-range 80 °C, 80–100 bar spray (hygienic, mining & vehicle duty)",
      fa: "پاشش نزدیک 80 °C و فشار 80–100 bar (صنایع غذایی، معدن و خودرویی)",
    },
  },
  {
    code: "X",
    title: { en: "Not tested / unspecified", fa: "نامشخص / بدون تست" },
    description: {
      en: "Liquid ingress protection not evaluated or specified",
      fa: "حفاظت در برابر آب مشخص یا آزمایش نشده است",
    },
  },
];

export const IP_ADDITIONAL_LETTERS: readonly IpDigitSpec[] = [
  {
    code: "A",
    title: { en: "Back of hand (50 mm)", fa: "پشت دست (50 mm)" },
    description: {
      en: "Access to hazardous parts blocked",
      fa: "جلوگیری از دسترسی پشت دست به بخش برق‌دار",
    },
  },
  {
    code: "B",
    title: { en: "Finger (12 mm)", fa: "انگشت (12 mm)" },
    description: {
      en: "Access with jointed test finger blocked",
      fa: "جلوگیری از دسترسی انگشت به بخش خطرناک",
    },
  },
  {
    code: "C",
    title: { en: "Tool (2.5 mm)", fa: "ابزار (2.5 mm)" },
    description: {
      en: "Access with 2.5 mm rod/tool blocked",
      fa: "جلوگیری از دسترسی ابزار 2.5 mm",
    },
  },
  {
    code: "D",
    title: { en: "Wire (1.0 mm)", fa: "سیم (1.0 mm)" },
    description: { en: "Access with 1.0 mm wire blocked", fa: "جلوگیری از دسترسی سیم 1.0 mm" },
  },
];

export const IP_SUPPLEMENTARY_LETTERS: readonly IpDigitSpec[] = [
  {
    code: "H",
    title: { en: "High-voltage apparatus", fa: "تجهیز فشارقوی" },
    description: { en: "High-voltage equipment test condition", fa: "مخصوص تجهیزات ولتاژ بالا" },
  },
  {
    code: "M",
    title: { en: "Motion during water test", fa: "در حال حرکت هنگام تست آب" },
    description: { en: "Tested with moving parts running", fa: "آزمایش آب در حین حرکت قطعات" },
  },
  {
    code: "S",
    title: { en: "Stationary during water test", fa: "ثابت هنگام تست آب" },
    description: { en: "Tested with moving parts stopped", fa: "آزمایش آب در حالت توقف قطعات" },
  },
  {
    code: "W",
    title: { en: "Weather conditions", fa: "شرایط جوی مشخص" },
    description: { en: "Suitable for specified weather", fa: "مناسب شرایط آب‌وهوایی مشخص‌شده" },
  },
];

export const IK_RATINGS: readonly IkRatingSpec[] = [
  {
    code: "IK00",
    energyJ: "0",
    strikerMassKg: "0",
    dropHeightMm: "0",
    description: { en: "No impact protection", fa: "بدون حفاظت در برابر ضربه" },
  },
  {
    code: "IK01",
    energyJ: "0.14",
    strikerMassKg: "0.25",
    dropHeightMm: "56",
    description: { en: "Very light impact", fa: "ضربه بسیار خفیف" },
  },
  {
    code: "IK02",
    energyJ: "0.20",
    strikerMassKg: "0.25",
    dropHeightMm: "80",
    description: { en: "Light indoor impact", fa: "ضربه خفیف داخلی" },
  },
  {
    code: "IK03",
    energyJ: "0.35",
    strikerMassKg: "0.25",
    dropHeightMm: "140",
    description: { en: "Light impact", fa: "ضربه سبک" },
  },
  {
    code: "IK04",
    energyJ: "0.50",
    strikerMassKg: "0.25",
    dropHeightMm: "200",
    description: { en: "Light-moderate impact", fa: "ضربه سبک تا متوسط" },
  },
  {
    code: "IK05",
    energyJ: "0.70",
    strikerMassKg: "0.25",
    dropHeightMm: "280",
    description: { en: "Moderate impact", fa: "ضربه متوسط" },
  },
  {
    code: "IK06",
    energyJ: "1",
    strikerMassKg: "0.5",
    dropHeightMm: "200",
    description: {
      en: "Standard industrial control panels",
      fa: "تابلوهای کنترل صنعتی استاندارد",
    },
  },
  {
    code: "IK07",
    energyJ: "2",
    strikerMassKg: "0.5",
    dropHeightMm: "400",
    description: {
      en: "Outdoor lighting & junction boxes",
      fa: "چراغ‌های محوطه و جعبه‌تقسیم",
    },
  },
  {
    code: "IK08",
    energyJ: "5",
    strikerMassKg: "1.7",
    dropHeightMm: "300",
    description: {
      en: "Heavy industrial / public areas",
      fa: "مناطق صنعتی سنگین و عمومی",
    },
  },
  {
    code: "IK09",
    energyJ: "10",
    strikerMassKg: "5.0",
    dropHeightMm: "200",
    description: {
      en: "Vandal-resistant heavy duty",
      fa: "مقاوم در برابر ضربه شدید و خرابکاری",
    },
  },
  {
    code: "IK10",
    energyJ: "20",
    strikerMassKg: "5.0",
    dropHeightMm: "400",
    description: {
      en: "Maximum IEC 62262 protection",
      fa: "حداکثر حفاظت مکانیکی IEC 62262",
    },
  },
];

export const NEMA_IP_CROSS_REF: readonly NemaIpCrossRef[] = [
  {
    nemaType: "1",
    approxIp: "IP20",
    environment: { en: "Indoor", fa: "داخلی" },
    protectionSummary: {
      en: "Incidental contact & falling dirt",
      fa: "تماس اتفاقی و گردوغبار سبک",
    },
  },
  {
    nemaType: "2",
    approxIp: "IP22",
    environment: { en: "Indoor", fa: "داخلی" },
    protectionSummary: {
      en: "Dripping water & light splashing",
      fa: "چکه و ترشح خفیف آب",
    },
  },
  {
    nemaType: "3",
    approxIp: "IP54 / IP55",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Rain, sleet, windblown dust & external ice",
      fa: "باران، گردوغبار و یخ‌زدگی خارجی",
    },
  },
  {
    nemaType: "3R",
    approxIp: "IP24",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Rain, sleet, snow & external ice",
      fa: "باران، برف و یخ‌زدگی خارجی",
    },
  },
  {
    nemaType: "3S",
    approxIp: "IP54",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Mechanisms operable when ice-laden",
      fa: "کارکرد مکانیزم حتی در حالت یخ‌زده",
    },
  },
  {
    nemaType: "4",
    approxIp: "IP66",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Windblown dust, rain & hose-directed water",
      fa: "گردوغبار کامل، باران و شلنگ آب پرفشار",
    },
  },
  {
    nemaType: "4X",
    approxIp: "IP66",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Type 4 + corrosion resistance (SS316/GRP)",
      fa: "معادل تایپ 4 + مقاومت در برابر خوردگی",
    },
  },
  {
    nemaType: "5",
    approxIp: "IP53",
    environment: { en: "Indoor", fa: "داخلی" },
    protectionSummary: {
      en: "Settling dust, lint & dripping liquids",
      fa: "گردوغبار معلق، پرز و چکه مایعات",
    },
  },
  {
    nemaType: "6",
    approxIp: "IP67",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Occasional temporary submersion",
      fa: "غوطه‌وری موقت اتفاقی",
    },
  },
  {
    nemaType: "6P",
    approxIp: "IP68",
    environment: { en: "Indoor / Outdoor", fa: "داخلی / فضای باز" },
    protectionSummary: {
      en: "Prolonged submersion + corrosion resistance",
      fa: "غوطه‌وری طولانی‌مدت + ضدخوردگی",
    },
  },
  {
    nemaType: "12",
    approxIp: "IP54",
    environment: { en: "Indoor", fa: "داخلی" },
    protectionSummary: {
      en: "Circulating dust, fibers & oil/coolant drips",
      fa: "گردوغبار و چکه روغن/خنک‌کننده",
    },
  },
  {
    nemaType: "12K",
    approxIp: "IP54",
    environment: { en: "Indoor", fa: "داخلی" },
    protectionSummary: {
      en: "Type 12 with conduit knockouts",
      fa: "تایپ 12 با محل ناک‌اوت کابل",
    },
  },
  {
    nemaType: "13",
    approxIp: "IP54",
    environment: { en: "Indoor", fa: "داخلی" },
    protectionSummary: {
      en: "Oil/coolant spraying & splashing",
      fa: "پاشش و ترشح روغن و مایع خنک‌کننده",
    },
  },
];
