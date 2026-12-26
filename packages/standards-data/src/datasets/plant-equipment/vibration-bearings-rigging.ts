import { defineStandardRef } from "@metra/engineering-core";
import type {
  AsmeB309SlingAngleEntry,
  Iso15BearingSeriesEntry,
  Iso20816ProfileEntry,
} from "@metra/engineering-core/plant-equipment";

export const ISO_20816_REF = defineStandardRef({
  standard: "ISO 20816-3",
  edition: "2022",
  publisher: "ISO",
  clause: "Tables 3 & 4 — Industrial Machines > 15 kW",
  notes:
    "Mechanical vibration RMS velocity zone boundaries (mm/s, 120–30000 rpm; 2–1000 Hz below 600 rpm, 10–1000 Hz at ≥ 600 rpm). Steam/gas turbines & generators > 50 MW are governed by ISO 20816-2.",
  verifiedByTest: true,
});

export const ISO_15_REF = defineStandardRef({
  standard: "ISO 15",
  edition: "2017",
  publisher: "ISO",
  clause: "Radial Rolling Bearings — Boundary Dimensions & Series",
  notes:
    "Common rolling bearing series, prefixes, load capabilities, and typical rotating equipment uses.",
  verifiedByTest: true,
});

export const ASME_B309_REF = defineStandardRef({
  standard: "ASME B30.9",
  edition: "2021",
  publisher: "ASME",
  clause: "Slings — Rated Load Angle Factors & Rigid-Load Rule",
  notes:
    "Sling tension multipliers (1/sin θ from horizontal) and prohibition on lift angles below 30° from horizontal.",
  verifiedByTest: true,
});

export const STANDARD_REF = ISO_20816_REF;

export const ISO_20816_PROFILES: readonly Iso20816ProfileEntry[] = [
  {
    id: "vib-g1-rigid",
    group: "group1",
    foundation: "rigid",
    title: { fa: "گروه ۱ (> 300 kW) — فونداسیون صلب", en: "Group 1 (> 300 kW) — Rigid Support" },
    abLimitMmS: "2.3",
    bcLimitMmS: "4.5",
    cdLimitMmS: "7.1",
    notes: {
      fa: "ماشین‌های بزرگ با سرعت نامی 120–30000 rpm (باند 2–1000 Hz زیر 600 rpm و 10–1000 Hz در ≥ 600 rpm)؛ توربین‌های > 50 MW تحت ISO 20816-2 هستند.",
      en: "Large industrial machines (120–30000 rpm; 2–1000 Hz < 600 rpm, 10–1000 Hz ≥ 600 rpm); turbines/generators > 50 MW follow ISO 20816-2.",
    },
  },
  {
    id: "vib-g1-flex",
    group: "group1",
    foundation: "flexible",
    title: {
      fa: "گروه ۱ (> 300 kW) — فونداسیون انعطاف‌پذیر",
      en: "Group 1 (> 300 kW) — Flexible Support",
    },
    abLimitMmS: "3.5",
    bcLimitMmS: "7.1",
    cdLimitMmS: "11.0",
    notes: {
      fa: "ماشین‌های بزرگ نصب‌شده روی استراکچر فولادی یا اسکیت انعطاف‌پذیر.",
      en: "Large machines mounted on flexible steel decks or elevated skids.",
    },
  },
  {
    id: "vib-g2-rigid",
    group: "group2",
    foundation: "rigid",
    title: { fa: "گروه ۲ (15–300 kW) — فونداسیون صلب", en: "Group 2 (15–300 kW) — Rigid Support" },
    abLimitMmS: "1.4",
    bcLimitMmS: "2.8",
    cdLimitMmS: "4.5",
    notes: {
      fa: "پمپ‌ها، فن‌ها و الکتروموتورهای متوسط صنعتی روی فونداسیون صلب.",
      en: "Medium pumps, fans, and electric motors on rigid baseplates.",
    },
  },
  {
    id: "vib-g2-flex",
    group: "group2",
    foundation: "flexible",
    title: {
      fa: "گروه ۲ (15–300 kW) — فونداسیون انعطاف‌پذیر",
      en: "Group 2 (15–300 kW) — Flexible Support",
    },
    abLimitMmS: "2.3",
    bcLimitMmS: "4.5",
    cdLimitMmS: "7.1",
    notes: {
      fa: "ماشین‌های متوسط نصب‌شده روی لرزه‌گیر یا استراکچر انعطاف‌پذیر.",
      en: "Medium machines on spring isolators or flexible frames.",
    },
  },
];

export const ISO_15_BEARING_SERIES: readonly Iso15BearingSeriesEntry[] = [
  {
    id: "br-60",
    prefix: "60xx",
    bearingType: { fa: "شیار عمیق سری خیلی سبک", en: "Extra-Light Deep Groove Ball" },
    radialLoad: { fa: "متوسط", en: "Moderate" },
    axialLoad: { fa: "متوسط دوطرفه", en: "Moderate (2-way)" },
    misalignment: { fa: "کم", en: "Low" },
    typicalUse: { fa: "الکتروموتورهای کوچک و ابزار دقیق", en: "Small motors, instrumentation" },
    notes: { fa: "دور بسیار بالا با اصطکاک کم.", en: "High speed, low friction." },
  },
  {
    id: "br-62",
    prefix: "62xx",
    bearingType: { fa: "شیار عمیق سری سبک", en: "Light Deep Groove Ball" },
    radialLoad: { fa: "متوسط تا خوب", en: "Good" },
    axialLoad: { fa: "متوسط دوطرفه", en: "Moderate (2-way)" },
    misalignment: { fa: "کم", en: "Low" },
    typicalUse: { fa: "الکتروموتورها و پمپ‌های عمومی", en: "General motors and light pumps" },
    notes: { fa: "رایج‌ترین سری بلبرینگ در صنعت.", en: "Most widely used industrial ball bearing." },
  },
  {
    id: "br-63",
    prefix: "63xx",
    bearingType: { fa: "شیار عمیق سری متوسط", en: "Medium Deep Groove Ball" },
    radialLoad: { fa: "زیاد", en: "High" },
    axialLoad: { fa: "متوسط دوطرفه", en: "Moderate (2-way)" },
    misalignment: { fa: "کم", en: "Low" },
    typicalUse: {
      fa: "پمپ‌های API 610، موتورهای سنگین و فن‌ها",
      en: "Heavy motors, fans, centrifugal pumps",
    },
    notes: {
      fa: "ساچمه‌های بزرگ‌تر و عمر بالاتر نسبت به 62xx.",
      en: "Larger balls and higher load rating than 62xx.",
    },
  },
  {
    id: "br-64",
    prefix: "64xx",
    bearingType: { fa: "شیار عمیق سری سنگین", en: "Heavy Deep Groove Ball" },
    radialLoad: { fa: "بسیار زیاد", en: "Very High" },
    axialLoad: { fa: "متوسط دوطرفه", en: "Moderate (2-way)" },
    misalignment: { fa: "کم", en: "Low" },
    typicalUse: { fa: "گیربکس‌ها و ماشین‌آلات سنگین", en: "Heavy gearboxes and industrial drives" },
    notes: {
      fa: "ابعاد خارجی بزرگ‌تر در همان قطر شفت.",
      en: "Larger OD for heavy radial shock loads.",
    },
  },
  {
    id: "br-72",
    prefix: "72xx",
    bearingType: { fa: "تماس زاویه‌ای سری سبک", en: "Light Angular Contact Ball" },
    radialLoad: { fa: "خوب", en: "Good" },
    axialLoad: { fa: "زیاد یک‌طرفه", en: "High (1-way)" },
    misalignment: { fa: "خیلی کم", en: "Very Low" },
    typicalUse: { fa: "اسپیندل و پمپ‌های چندمرحله‌ای", en: "Spindles and light pump thrust" },
    notes: {
      fa: "معمولاً به‌صورت جفت (Back-to-Back) نصب می‌شود.",
      en: "Typically mounted in matched pairs (DB/DF).",
    },
  },
  {
    id: "br-73",
    prefix: "73xx",
    bearingType: { fa: "تماس زاویه‌ای سری متوسط", en: "Medium Angular Contact Ball" },
    radialLoad: { fa: "زیاد", en: "High" },
    axialLoad: { fa: "بسیار زیاد (زاویه 40°)", en: "Very High (40°)" },
    misalignment: { fa: "خیلی کم", en: "Very Low" },
    typicalUse: {
      fa: "بیرینگ محوری پمپ‌های API 610 (73xxBECBM)",
      en: "API 610 pump thrust (73xxBECBM)",
    },
    notes: {
      fa: "استاندارد طلایی کنترل بار محوری در پمپ‌های پالایشگاه.",
      en: "Industry standard for refinery pump thrust.",
    },
  },
  {
    id: "br-12",
    prefix: "12xx",
    bearingType: { fa: "ساچمه‌ای خودتنظیم", en: "Self-Aligning Ball" },
    radialLoad: { fa: "متوسط", en: "Moderate" },
    axialLoad: { fa: "کم", en: "Low" },
    misalignment: { fa: "عالی (تا 2.5°)", en: "High (up to 2.5°)" },
    typicalUse: { fa: "شفت‌های بلند، فن‌های تهویه", en: "Long shafts, HVAC pillow blocks" },
    notes: {
      fa: "جبران انحراف و عدم هم‌محوری شفت.",
      en: "Tolerates shaft deflection and misalignment.",
    },
  },
  {
    id: "br-222",
    prefix: "222xx",
    bearingType: { fa: "بشکه‌ای خودتنظیم (Spherical)", en: "Spherical Roller Bearing" },
    radialLoad: { fa: "فوق‌العاده زیاد", en: "Very High" },
    axialLoad: { fa: "متوسط دوطرفه", en: "Moderate (2-way)" },
    misalignment: { fa: "عالی (تا 2°)", en: "High (up to 2°)" },
    typicalUse: {
      fa: "گیربکس‌های سنگین، سرند و کانوایر",
      en: "Heavy gearboxes, crushers, conveyors",
    },
    notes: {
      fa: "در نسخه K دارای رینگ داخلی مخروطی است.",
      en: "K suffix denotes tapered bore for adapter sleeve.",
    },
  },
  {
    id: "br-223",
    prefix: "223xx",
    bearingType: { fa: "بشکه‌ای سنگین (Heavy Spherical)", en: "Heavy Spherical Roller" },
    radialLoad: { fa: "بسیار سنگین", en: "Extreme" },
    axialLoad: { fa: "زیاد دوطرفه", en: "High (2-way)" },
    misalignment: { fa: "عالی", en: "High" },
    typicalUse: { fa: "سنگ‌شکن، آسیاب و تجهیزات معدن", en: "Mining mills, vibrating screens" },
    notes: { fa: "مناسب ضربه و ارتعاش شدید.", en: "Built for severe shock and vibration." },
  },
  {
    id: "br-nu",
    prefix: "NU2xx / NU3xx",
    bearingType: { fa: "غلتکی استوانه‌ای (بدون لبه داخلی)", en: "Cylindrical Roller (Floating)" },
    radialLoad: { fa: "بسیار زیاد", en: "Very High" },
    axialLoad: { fa: "صفر (آزاد)", en: "None (floating)" },
    misalignment: { fa: "خیلی کم", en: "Very Low" },
    typicalUse: {
      fa: "انتهای غیرمحوری موتورهای بزرگ (DE)",
      en: "Large motor DE radial load support",
    },
    notes: {
      fa: "اجازه جابه‌جایی محوری شفت بر اثر انبساط حرارتی را می‌دهد.",
      en: "Permits axial thermal shaft growth freely.",
    },
  },
  {
    id: "br-nj",
    prefix: "NJ2xx / NJ3xx",
    bearingType: { fa: "غلتکی استوانه‌ای یک‌لبه", en: "Cylindrical Roller (1-Way Locate)" },
    radialLoad: { fa: "بسیار زیاد", en: "Very High" },
    axialLoad: { fa: "کم یک‌طرفه", en: "Light (1-way)" },
    misalignment: { fa: "خیلی کم", en: "Very Low" },
    typicalUse: { fa: "گیربکس‌ها و محورهای چرخ‌دنده", en: "Gearboxes and helical shafts" },
    notes: {
      fa: "همراه رینگ HJ بار محوری دوطرفه می‌گیرد.",
      en: "Locates axially in one direction; pair with HJ ring.",
    },
  },
  {
    id: "br-nup",
    prefix: "NUP2xx / NUP3xx",
    bearingType: { fa: "غلتکی استوانه‌ای دوطرفه", en: "Cylindrical Roller (Locating)" },
    radialLoad: { fa: "بسیار زیاد", en: "Very High" },
    axialLoad: { fa: "کم دوطرفه", en: "Light (2-way)" },
    misalignment: { fa: "خیلی کم", en: "Very Low" },
    typicalUse: {
      fa: "تکیه‌گاه ثابت در محورهای بار سنگین",
      en: "Locating side on heavy radial shafts",
    },
    notes: {
      fa: "دارای واشر لبه جداشونده برای تثبیت دوطرفه شفت.",
      en: "Separate thrust collar locates shaft in both directions.",
    },
  },
  {
    id: "br-302",
    prefix: "302xx / 322xx",
    bearingType: { fa: "غلتکی مخروطی (Tapered)", en: "Tapered Roller Bearing" },
    radialLoad: { fa: "زیاد", en: "High" },
    axialLoad: { fa: "زیاد یک‌طرفه", en: "High (1-way)" },
    misalignment: { fa: "خیلی کم", en: "Very Low" },
    typicalUse: {
      fa: "هاب چرخ، گیربکس‌های صنعتی و کمپرسور",
      en: "Wheel hubs, heavy gearboxes, pinions",
    },
    notes: {
      fa: "لقی محوری در زمان نصب باید تنظیم شود.",
      en: "Requires axial preload/clearance setting at assembly.",
    },
  },
  {
    id: "br-511",
    prefix: "511xx / 512xx",
    bearingType: { fa: "کف‌گرد ساچمه‌ای (Thrust Ball)", en: "Thrust Ball Bearing" },
    radialLoad: { fa: "صفر", en: "None" },
    axialLoad: { fa: "زیاد یک‌طرفه", en: "High (1-way)" },
    misalignment: { fa: "صفر", en: "None" },
    typicalUse: {
      fa: "میزهای گردان و بارهای صرفاً محوری کم‌دور",
      en: "Low-speed pure axial thrust tables",
    },
    notes: { fa: "هرگز نباید بار شعاعی به آن اعمال شود.", en: "Must never carry radial load." },
  },
];

export const ASME_B309_SLING_ANGLES: readonly AsmeB309SlingAngleEntry[] = [
  {
    id: "sl-90",
    angleDeg: "90",
    multiplier: "1.000",
    capacityPct: "100.0",
    tensionFactorLabel: "1.000×",
    status: "safe",
    notes: {
      fa: "کشش مستقیم عمودی؛ حداکثر ظرفیت اسمی.",
      en: "Vertical hitch; 100% rated capacity utilized.",
    },
  },
  {
    id: "sl-75",
    angleDeg: "75",
    multiplier: "1.035",
    capacityPct: "96.6",
    tensionFactorLabel: "1.035×",
    status: "safe",
    notes: {
      fa: "کشش هر رشته تنها 3.5% بیش از سهم عمودی است.",
      en: "Only 3.5% increase above vertical share per leg.",
    },
  },
  {
    id: "sl-60",
    angleDeg: "60",
    multiplier: "1.155",
    capacityPct: "86.6",
    tensionFactorLabel: "1.155×",
    status: "safe",
    notes: {
      fa: "زاویه پیشنهادی استاندارد برای اکثر عملیات لیفتینگ.",
      en: "Preferred standard rigging angle for plant lifts.",
    },
  },
  {
    id: "sl-45",
    angleDeg: "45",
    multiplier: "1.414",
    capacityPct: "70.7",
    tensionFactorLabel: "1.414×",
    status: "safe",
    notes: {
      fa: "حداقل زاویه راحت؛ نیروی فشاری افقی برابر بار عمودی.",
      en: "Practical lower bound; inward force equals vertical share.",
    },
  },
  {
    id: "sl-30",
    angleDeg: "30",
    multiplier: "2.000",
    capacityPct: "50.0",
    tensionFactorLabel: "2.000×",
    status: "caution",
    notes: {
      fa: "کشش دو برابر می‌شود! زوایای کمتر از 30° طبق ASME B30.9 ممنوع است.",
      en: "Tension doubles! Angles below 30° are prohibited by ASME B30.9.",
    },
  },
];
