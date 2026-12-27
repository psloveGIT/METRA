import { defineStandardRef } from "@metra/engineering-core";
import type {
  TemaClassEntry,
  TemaFoulingEntry,
  TemaPartEntry,
  TemaPresetEntry,
} from "@metra/engineering-core/plant-equipment";

export const TEMA_EXCHANGER_REF = defineStandardRef({
  standard: "TEMA Standards",
  edition: "10th Ed. (2019)",
  publisher: "TEMA",
  clause: "Section 1 (Nomenclature, Fig. N-1.2) & RGP-T-2.4 (Fouling Resistances)",
  clauseFa: "بخش ۱ (نام‌گذاری و شکل N-1.2) و راهنمای RGP-T-2.4 (ضرایب رسوب)",
  notes:
    "Authoritative TEMA 3-letter shell-and-tube heat exchanger designation codes (5 front heads, 7 shell types, 8 rear heads), common industrial presets, and design fouling resistances.",
  notesFa:
    "مرجع کدهای سه‌حرفی مبدل‌های حرارتی پوسته و لوله (۵ هد جلو، ۷ نوع پوسته، ۸ هد عقب)، چیدمان‌های متداول و ضرایب رسوب طراحی.",
  verifiedByTest: true,
});

export const STANDARD_REF = TEMA_EXCHANGER_REF;

export const TEMA_FRONT_HEADS: readonly TemaPartEntry[] = [
  {
    code: "A",
    category: "front",
    title: { fa: "چنل و درپوش قابل باز شدن", en: "Channel & Removable Cover" },
    removable: true,
    notes: {
      fa: "دسترسی سریع به داخل تیوب‌ها برای تمیزکاری مکانیکی بدون جدا کردن لوله‌کشی سمت تیوب.",
      en: "Allows mechanical tube-side cleaning without disconnecting tube-side piping.",
    },
  },
  {
    code: "B",
    category: "front",
    title: { fa: "بونت با درپوش یکپارچه", en: "Bonnet (Integral Cover)" },
    removable: true,
    notes: {
      fa: "اقتصادی‌تر با آب‌بندی کمتر؛ برای سرویس‌های تمیز و فشار متوسط مناسب است.",
      en: "Lower cost with fewer gasketed joints; suited for clean tube-side fluids.",
    },
  },
  {
    code: "C",
    category: "front",
    title: {
      fa: "چنل یکپارچه با تیوب‌شیت (باندل متحرک)",
      en: "Channel Integral with Tubesheet & Removable Cover",
    },
    removable: true,
    notes: {
      fa: "مخصوص سرویس‌های فشار بالا و سیالات سمی/خطرناک با باندل قابل بیرون کشیدن.",
      en: "Used for high-pressure or hazardous tube-side fluids requiring a removable bundle.",
    },
  },
  {
    code: "N",
    category: "front",
    title: {
      fa: "چنل یکپارچه با تیوب‌شیت (ثابت)",
      en: "Channel Integral with Tubesheet (Fixed Tubesheet)",
    },
    removable: false,
    notes: {
      fa: "طراحی تیوب‌شیت ثابت؛ تیوب‌ها بدون درپوش ثابت قابل بیرون کشیدن نیستند.",
      en: "Fixed-tubesheet channel; bundle cannot be withdrawn from the shell.",
    },
  },
  {
    code: "D",
    category: "front",
    title: { fa: "درپوش ویژه فشار بسیار بالا", en: "Special High-Pressure Closure" },
    removable: true,
    notes: {
      fa: "مخصوص فشارهای بسیار بالا (معمولاً > 150 bar) با درپوش رزوه‌ای یا رینگ قفل‌کننده.",
      en: "Designed for very high pressures (> 150 bar) with threaded or breech-lock closures.",
    },
  },
];

export const TEMA_SHELL_TYPES: readonly TemaPartEntry[] = [
  {
    code: "E",
    category: "shell",
    title: { fa: "شل تک‌پاس", en: "One-Pass Shell" },
    removable: true,
    notes: {
      fa: "رایج‌ترین و اقتصادی‌ترین نوع شل با عملکرد حرارتی استاندارد.",
      en: "Most common and economical shell configuration with standard thermal efficiency.",
    },
  },
  {
    code: "F",
    category: "shell",
    title: { fa: "شل دوپاس با بافل طولی", en: "Two-Pass Shell with Longitudinal Baffle" },
    removable: true,
    notes: {
      fa: "امکان همپوشانی دما (Temperature Cross) را فراهم می‌کند؛ نیازمند دقت در آب‌بندی بافل طولی.",
      en: "Handles temperature cross conditions; longitudinal baffle sealing is critical.",
    },
  },
  {
    code: "G",
    category: "shell",
    title: { fa: "جریان دوشاخه (Split Flow)", en: "Split Flow" },
    removable: true,
    notes: {
      fa: "مناسب افت فشار پایین سمت شل و جوشاندن افقی ترموسیفونی.",
      en: "Reduces shell-side pressure drop; common in horizontal thermosyphon reboilers.",
    },
  },
  {
    code: "H",
    category: "shell",
    title: { fa: "جریان دوشاخه مضاعف", en: "Double Split Flow" },
    removable: true,
    notes: {
      fa: "برای دبی‌های زیاد و افت فشار بسیار کم سمت شل در طول‌های بالا.",
      en: "Provides very low shell-side pressure drop for high flow rates and long shells.",
    },
  },
  {
    code: "J",
    category: "shell",
    title: { fa: "جریان تقسیم‌شده (Divided Flow)", en: "Divided Flow" },
    removable: true,
    notes: {
      fa: "افت فشار بسیار کمتر از نوع E؛ پرکاربرد در کندانسورهای بخار.",
      en: "Substantially lower pressure drop than E-shell; widely used in condensers.",
    },
  },
  {
    code: "K",
    category: "shell",
    title: { fa: "ریبویلر کتری (Kettle)", en: "Kettle-Type Reboiler" },
    removable: true,
    notes: {
      fa: "فضای بزرگ بالای باندل برای جدایش بخار از مایع در سرویس جوشش.",
      en: "Enlarged vapor-disengagement section above the tube bundle for boiling service.",
    },
  },
  {
    code: "X",
    category: "shell",
    title: { fa: "جریان متقاطع (Cross Flow)", en: "Cross Flow" },
    removable: true,
    notes: {
      fa: "حداقل افت فشار سمت شل؛ مناسب کندانسورهای خلأ و خنک‌کن گازها.",
      en: "Lowest shell-side pressure drop; suited for vacuum condensers and gas coolers.",
    },
  },
];

export const TEMA_REAR_HEADS: readonly TemaPartEntry[] = [
  {
    code: "L",
    category: "rear",
    title: { fa: "تیوب‌شیت ثابت مشابه A", en: "Fixed Tubesheet Like A Stationary Head" },
    removable: false,
    notes: {
      fa: "با درپوش قابل باز شدن برای دسترسی و تمیزکاری مکانیکی تیوب‌ها.",
      en: "Removable cover allows mechanical tube-side cleaning; fixed shell bundle.",
    },
  },
  {
    code: "M",
    category: "rear",
    title: { fa: "تیوب‌شیت ثابت مشابه B", en: "Fixed Tubesheet Like B Stationary Head" },
    removable: false,
    notes: {
      fa: "ساختار اقتصادی با بونت یکپارچه در سرویس‌های تمیز تیوب‌شیت ثابت.",
      en: "Economical integral bonnet rear head for clean fixed-tubesheet duties.",
    },
  },
  {
    code: "N",
    category: "rear",
    title: { fa: "تیوب‌شیت ثابت مشابه N", en: "Fixed Tubesheet Like N Stationary Head" },
    removable: false,
    notes: {
      fa: "چنل یکپارچه جوش‌شده به تیوب‌شیت برای آب‌بندی کامل سمت شل.",
      en: "Integral channel welded to tubesheet maximizing shell-side containment.",
    },
  },
  {
    code: "P",
    category: "rear",
    title: { fa: "هد شناور با پکینگ بیرونی", en: "Outside-Packed Floating Head" },
    removable: true,
    notes: {
      fa: "باندل متحرک با آب‌بندی خارجی؛ برای فشار و خطر سیال محدودتر.",
      en: "Removable bundle with external packing gland; limited to non-hazardous low/medium pressure.",
    },
  },
  {
    code: "S",
    category: "rear",
    title: {
      fa: "هد شناور با رینگ نگهدارنده (Backing Device)",
      en: "Floating Head with Backing Device",
    },
    removable: true,
    notes: {
      fa: "پراستفاده‌ترین هد شناور در پالایشگاه؛ باز شدن نیاز به برداشتن کاور شل دارد.",
      en: "Most popular refinery floating head; split backing ring maximizes tube count.",
    },
  },
  {
    code: "T",
    category: "rear",
    title: { fa: "هد شناور کشیدنی (Pull-Through)", en: "Pull-Through Floating Head" },
    removable: true,
    notes: {
      fa: "خارج شدن باندل بدون باز کردن کاور عقبی؛ فضای تیوب کمتر از نوع S.",
      en: "Bundle withdraws directly without removing shell cover; fewer tubes than S-type.",
    },
  },
  {
    code: "U",
    category: "rear",
    title: { fa: "باندل U-Tube", en: "U-Tube Bundle" },
    removable: true,
    notes: {
      fa: "تحمل عالی انبساط حرارتی بدون نیاز به اکسپنشن جوینت؛ تمیزکاری داخل خم‌ها دشوار است.",
      en: "Freely accommodates thermal expansion; interior bends are harder to clean mechanically.",
    },
  },
  {
    code: "W",
    category: "rear",
    title: {
      fa: "تیوب‌شیت شناور با آب‌بند خارجی",
      en: "Externally Sealed Floating Tubesheet",
    },
    removable: true,
    notes: {
      fa: "استفاده از رینگ فانوس و دو آب‌بند؛ مناسب سیالات غیرخطرناک و فشار پایین.",
      en: "Uses lantern ring and packing; restricted to low-pressure non-hazardous service.",
    },
  },
];

export const TEMA_MECHANICAL_CLASSES: readonly TemaClassEntry[] = [
  {
    code: "R",
    title: { fa: "کلاس R — نفت و فرآیندهای سنگین", en: "Class R — Petroleum & Severe Processing" },
    scope: {
      fa: "سخت‌گیرانه‌ترین الزامات مکانیکی، خوردگی و خوردگی‌سنجی برای پالایشگاه و پتروشیمی",
      en: "Stringent mechanical, thickness, and durability rules for refinery/petrochemical service",
    },
    typicalUse: {
      fa: "واحدهای تقطیر، هیدروکراکینگ، مبدل‌های فشار بالا و سیالات هیدروکربنی",
      en: "Refinery processing, high-pressure hydrocarbon exchangers, severe cyclic duties",
    },
    notes: {
      fa: "حداقل ضخامت قطعات فشارپذیر، جوشکاری و بازرسی سخت‌گیرانه‌تر از کلاس C و B است.",
      en: "Enforces larger minimum wall thicknesses and corrosion allowances than C or B.",
    },
  },
  {
    code: "C",
    title: { fa: "کلاس C — تجاری و فرآیندهای عمومی", en: "Class C — Commercial & General Process" },
    scope: {
      fa: "اقتصادی‌ترین طراحی مکانیکی برای سرویس‌های متعادل، یوتیلیتی و عمومی کارخانجات",
      en: "Moderate-duty economical mechanical design for general commercial & utility service",
    },
    typicalUse: {
      fa: "آب خنک‌کن، هواساز، روغن روان‌کار و سرویس‌های غیرسمی یوتیلیتی",
      en: "Cooling water, lube oil coolers, HVAC, and non-hazardous utility exchangers",
    },
    notes: {
      fa: "پرکاربردترین انتخاب برای کاهش هزینه ساخت در سرویس‌های غیربحرانی.",
      en: "Most cost-effective standard option for non-severe industrial utilities.",
    },
  },
  {
    code: "B",
    title: { fa: "کلاس B — صنایع شیمیایی", en: "Class B — Chemical Process Service" },
    scope: {
      fa: "مقررات اختصاصی سرویس‌های شیمیایی و خورنده با تأکید بر آلیاژهای مقاوم به خوردگی",
      en: "Chemical process rules tailored for corrosive streams and stainless/alloy construction",
    },
    typicalUse: {
      fa: "اسیدها، قلیاها، حلال‌های شیمیایی و خطوط استنلس/تیتانیوم",
      en: "Corrosive chemical plants, acids/alkalis, and stainless/nickel-alloy bundles",
    },
    notes: {
      fa: "الزامات خوردگی‌سنجی سبک‌تر از R برای کاهش هزینه آلیاژهای گران‌قیمت.",
      en: "Balances corrosion integrity with alloy tube/tubesheet economy.",
    },
  },
];

export const TEMA_PRESETS: readonly TemaPresetEntry[] = [
  {
    code: "AES",
    title: { fa: "استاندارد پالایشگاهی (AES)", en: "Refinery Workhorse (AES)" },
    application: {
      fa: "خنک‌کن روغن، فرآورده‌های نفتی و سرویس‌های کثیف",
      en: "Oil coolers, hydrocarbon exchangers, fouling services",
    },
    removableBundle: true,
    thermalExpansion: { fa: "عالی (هد شناور)", en: "Excellent (floating head)" },
    cleanability: {
      fa: "تیوب و شل قابل تمیزکاری مکانیکی",
      en: "Mechanical cleaning on both sides",
    },
    notes: {
      fa: "انتخاب پیش‌فرض صنایع نفت و گاز برای اختلاف دمای زیاد و سرویس‌های رسوب‌زا.",
      en: "Default oil & gas configuration for high ΔT and fouling services.",
    },
  },
  {
    code: "BEM",
    title: { fa: "تیوب‌شیت ثابت اقتصادی (BEM)", en: "Economical Fixed-Tubesheet (BEM)" },
    application: {
      fa: "سرویس‌های تمیز کم‌هزینه در آب و بخار",
      en: "Clean utility water and steam heaters/coolers",
    },
    removableBundle: false,
    thermalExpansion: {
      fa: "محدود (ممکن است اکسپنشن جوینت لازم شود)",
      en: "Limited (may need expansion joint)",
    },
    cleanability: {
      fa: "سمت تیوب مکانیکی، سمت شل شیمیایی",
      en: "Tube-side mechanical, shell-side chemical",
    },
    notes: {
      fa: "حداقل تعداد گسکت و هزینه ساخت پایین برای سیالات غیررسوب‌زا.",
      en: "Minimal gasket count and low capital cost for clean fluids.",
    },
  },
  {
    code: "BEU",
    title: { fa: "مبدل U-Tube اقتصادی (BEU)", en: "Economical U-Tube (BEU)" },
    application: {
      fa: "هیتر آب تغذیه، گرم‌کن‌های بخار و شوک حرارتی",
      en: "Steam heaters, feedwater preheaters, high ΔT",
    },
    removableBundle: true,
    thermalExpansion: { fa: "عالی (آزاد)", en: "Excellent (free expansion)" },
    cleanability: {
      fa: "سمت شل مکانیکی، داخل تیوب شیمیایی",
      en: "Shell-side mechanical, tube-side chemical",
    },
    notes: {
      fa: "بدون تیوب‌شیت عقبی؛ بسیار مقاوم در برابر شوک دمایی سمت تیوب.",
      en: "Eliminates rear tubesheet; excels under severe thermal cycling.",
    },
  },
  {
    code: "AKT",
    title: { fa: "ریبویلر کتری (AKT)", en: "Kettle Reboiler (AKT)" },
    application: {
      fa: "برج‌های تقطیر و تبخیرکننده‌های صنعتی",
      en: "Distillation reboilers and vaporizers",
    },
    removableBundle: true,
    thermalExpansion: { fa: "عالی (هد شناور کشیدنی)", en: "Excellent (pull-through floating)" },
    cleanability: { fa: "دسترسی کامل به باندل از جلو", en: "Full bundle access from front" },
    notes: {
      fa: "دارای سد سرریز (Weir) و فضای جدایش بخار در بخش بالایی شل K.",
      en: "Includes internal weir and vapor disengagement space in the K-shell.",
    },
  },
  {
    code: "NEN",
    title: { fa: "تیوب‌شیت ثابت سنگین (NEN)", en: "Integral Fixed-Tubesheet (NEN)" },
    application: {
      fa: "سیالات سمی، خطرناک یا بسیار تمیز با آب‌بندی کامل",
      en: "Hazardous, toxic, or ultra-clean contained duties",
    },
    removableBundle: false,
    thermalExpansion: { fa: "محدود", en: "Limited" },
    cleanability: {
      fa: "تنها تمیزکاری شیمیایی یا با دسترسی درپوش",
      en: "Chemical cleaning or cover access",
    },
    notes: {
      fa: "جلوگیری حداکثری از نشت خارجی به دلیل جوش یکپارچه چنل به تیوب‌شیت.",
      en: "Minimizes external leak paths via integral welded channel joints.",
    },
  },
  {
    code: "BKU",
    title: { fa: "ریبویلر کتری U-Tube (BKU)", en: "U-Tube Kettle Reboiler (BKU)" },
    application: {
      fa: "ریبویلر بخار با اختلاف دمای زیاد",
      en: "Steam-heated kettle reboilers with large ΔT",
    },
    removableBundle: true,
    thermalExpansion: { fa: "عالی (U-Tube)", en: "Excellent (U-Tube)" },
    cleanability: {
      fa: "سمت شل مکانیکی، تیوب تمیز",
      en: "Shell-side cleanable, clean tube-side steam",
    },
    notes: {
      fa: "انتخاب بسیار متداول برای تبخیر هیدروکربن توسط بخار آب تمیز.",
      en: "Common choice for vaporizing hydrocarbons with clean condensing steam.",
    },
  },
  {
    code: "AEP",
    title: { fa: "پکینگ بیرونی (AEP)", en: "Outside-Packed Floating (AEP)" },
    application: {
      fa: "خنک‌کن‌های آب‌سردکن غیرخطرناک کم‌فشار",
      en: "Low-pressure non-hazardous water coolers",
    },
    removableBundle: true,
    thermalExpansion: { fa: "خوب", en: "Good" },
    cleanability: { fa: "تمیزکاری مکانیکی آسان", en: "Easy mechanical cleaning" },
    notes: {
      fa: "نشت احتمالی از پکینگ بیرونی به بیرون قابل مشاهده است و سیالات را مخلوط نمی‌کند.",
      en: "Any gland leakage exits externally without intermixing process streams.",
    },
  },
  {
    code: "CFU",
    title: { fa: "چنل یکپارچه با شل دوپاس (CFU)", en: "Integral Channel 2-Pass Shell (CFU)" },
    application: {
      fa: "سیالات فشار بالای دارای همپوشانی دما",
      en: "High-pressure tube fluids with temperature cross",
    },
    removableBundle: true,
    thermalExpansion: { fa: "عالی (U-Tube)", en: "Excellent (U-Tube)" },
    cleanability: {
      fa: "سمت شل قابل بیرون کشیدن",
      en: "Removable bundle for shell-side inspection",
    },
    notes: {
      fa: "شل F جریان خالص متقابل را در دو پاس شل و تیوب بهبود می‌دهد.",
      en: "F-shell longitudinal baffle improves LMTD factor under temperature cross.",
    },
  },
];

export const TEMA_FOULING_FACTORS: readonly TemaFoulingEntry[] = [
  {
    id: "rf-bfw",
    fluid: {
      fa: "آب تغذیه بویلر (تصفیه‌شده، بالای 50 °C)",
      en: "Boiler Feed Water (treated > 50 °C)",
    },
    category: "water",
    rfSi: "0.000088",
    rfImp: "0.0005",
    notes: {
      fa: "مقدار طراحی مرجع TEMA برای آب بدون سختی و اکسیژن.",
      en: "TEMA reference for deaerated treated BFW.",
    },
  },
  {
    id: "rf-ctw",
    fluid: { fa: "آب برج خنک‌کن (تصفیه‌شده)", en: "Cooling Tower Water (treated)" },
    category: "water",
    rfSi: "0.000176",
    rfImp: "0.001",
    notes: {
      fa: "پرکاربردترین ضریب رسوب در واحدهای فرآیندی و نیروگاهی.",
      en: "Standard design value for treated make-up tower water.",
    },
  },
  {
    id: "rf-sea-cold",
    fluid: { fa: "آب دریا (زیر 50 °C)", en: "Seawater (< 50 °C)" },
    category: "water",
    rfSi: "0.000088",
    rfImp: "0.0005",
    notes: {
      fa: "سرعت تیوب مناسب برای کاهش رسوب بیولوژیکی الزامی است.",
      en: "Maintain sufficient tube velocity to curb biofouling.",
    },
  },
  {
    id: "rf-sea-hot",
    fluid: { fa: "آب دریا (بالای 50 °C)", en: "Seawater (> 50 °C)" },
    category: "water",
    rfSi: "0.000176",
    rfImp: "0.001",
    notes: {
      fa: "دمای بالاتر نرخ تشکیل رسوب کربناتی را افزایش می‌دهد.",
      en: "Elevated temperature increases carbonate scaling.",
    },
  },
  {
    id: "rf-demin",
    fluid: { fa: "آب دمینرال (Demineralized)", en: "Demineralized Water" },
    category: "water",
    rfSi: "0.000088",
    rfImp: "0.0005",
    notes: {
      fa: "رسوب بسیار ناچیز در سرویس‌های چرخه بسته نیروگاهی.",
      en: "Very low fouling in closed-loop power-plant circuits.",
    },
  },
  {
    id: "rf-steam-clean",
    fluid: { fa: "بخار تمیز (بدون روغن)", en: "Clean Steam (oil-free)" },
    category: "steam",
    rfSi: "0.000088",
    rfImp: "0.0005",
    notes: {
      fa: "بخار زنده یا کندانسور توربین بخار.",
      en: "Live steam or turbine exhaust condensate service.",
    },
  },
  {
    id: "rf-steam-oil",
    fluid: { fa: "بخار خروجی دارای روغن", en: "Exhaust Steam (oil-bearing)" },
    category: "steam",
    rfSi: "0.000264",
    rfImp: "0.0015",
    notes: {
      fa: "محدوده 0.0015–0.002 در منابع TEMA بسته به میزان روغن.",
      en: "TEMA cites 0.0015–0.002 depending on oil carryover.",
    },
  },
  {
    id: "rf-fuel-gas",
    fluid: { fa: "گاز سوخت / گاز طبیعی", en: "Fuel Gas / Natural Gas" },
    category: "gas",
    rfSi: "0.000176",
    rfImp: "0.001",
    notes: {
      fa: "گاز خشک فرآیندی بدون میعانات سنگین.",
      en: "Dry sweet gas free of heavy condensates.",
    },
  },
  {
    id: "rf-comp-air",
    fluid: { fa: "هوای فشرده (Compressed Air)", en: "Compressed Air" },
    category: "gas",
    rfSi: "0.000352",
    rfImp: "0.002",
    notes: {
      fa: "افترکولرها و اینترکولرهای کمپرسور صنعتی.",
      en: "Compressor aftercoolers and intercoolers.",
    },
  },
  {
    id: "rf-flue-gas",
    fluid: { fa: "گاز دودکش (Flue Gas تمیز)", en: "Flue Gas (clean / gas-fired)" },
    category: "gas",
    rfSi: "0.000881",
    rfImp: "0.005",
    notes: {
      fa: "مخصوص گازسوز؛ برای مازوت یا زغال‌سنگ بیشتر است.",
      en: "Gas-fired boilers; oil/coal firing requires higher Rf.",
    },
  },
  {
    id: "rf-light-hc",
    fluid: { fa: "هیدروکربن سبک / دیزل / نفت‌گاز", en: "Light Hydrocarbon / Gas Oil" },
    category: "hydrocarbon",
    rfSi: "0.000176",
    rfImp: "0.001",
    notes: {
      fa: "نفتا و برش‌های سبک؛ برای دیزل سنگین‌تر مقدار 0.002 رایج است.",
      en: "Light fractions; heavier diesel often uses 0.002.",
    },
  },
  {
    id: "rf-hfo",
    fluid: { fa: "نفت کوره سنگین (HFO / مازوت)", en: "Heavy Fuel Oil (HFO)" },
    category: "hydrocarbon",
    rfSi: "0.000881",
    rfImp: "0.005",
    notes: {
      fa: "ویسکوزیته بالا و احتمال رسوب آسفالتین و کربن.",
      en: "High viscosity with asphaltene and coke deposition risk.",
    },
  },
  {
    id: "rf-lube-oil",
    fluid: { fa: "روغن روان‌کار توربین / موتور", en: "Engine / Turbine Lube Oil" },
    category: "hydrocarbon",
    rfSi: "0.000176",
    rfImp: "0.001",
    notes: {
      fa: "روغن‌های فیلترشده در مدار خنک‌کاری یاتاقان.",
      en: "Filtered bearing lubrication cooling loops.",
    },
  },
  {
    id: "rf-refrig",
    fluid: { fa: "بخار مبرد (بدون روغن)", en: "Refrigerant Vapor (oil-free)" },
    category: "chemical",
    rfSi: "0.000352",
    rfImp: "0.002",
    notes: {
      fa: "سیستم‌های چیلر و تبرید فرآیندی.",
      en: "Industrial chiller and refrigeration loops.",
    },
  },
  {
    id: "rf-solvents",
    fluid: { fa: "حلال‌های آلی (Organic Solvents)", en: "Organic Solvents" },
    category: "chemical",
    rfSi: "0.000176",
    rfImp: "0.001",
    notes: {
      fa: "سیالات شیمیایی تمیز با خلوص صنعتی.",
      en: "Clean industrial-grade organic solvent streams.",
    },
  },
];
