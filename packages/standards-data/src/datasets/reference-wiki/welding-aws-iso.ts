import { defineStandardRef } from "@metra/engineering-core";
import type { FillerMetalEntry, WeldSymbolEntry } from "@metra/engineering-core/reference-wiki";

export const STANDARD_REF = defineStandardRef({
  standard: "AWS D1.1 / A2.4 / ISO 2553 / AWS A5.1 / A5.5 / A5.9 / A5.14 / A5.18",
  edition: "2020 / 2020 / 2019 / 2012 / 2014 / 2022 / 2018 / 2022",
  publisher: "AWS",
  clause: "Welding Symbols, Arrow-Side Rules & Filler Metal Classifications",
  clauseFa: "علائم جوشکاری، قواعد سمت پیکان و رده‌بندی فیلرها و الکترودها",
  notes:
    "Authoritative weld symbol reference contrasting AWS A2.4 and ISO 2553 System A, plus common SMAW/GTAW/GMAW filler classifications. AWS A5.9 and A5.14 classify bare solid wires by chemistry; listed tensile strengths are typical all-weld-metal values.",
  notesFa:
    "مرجع مقایسه علائم جوشکاری AWS A2.4 در برابر ISO 2553 (سیستم A) و کاتالوگ فیلرها و الکترودهای پرکاربرد SMAW/GTAW/GMAW.",
  verifiedByTest: true,
});

export const WELD_SYMBOLS_AWS_REF = defineStandardRef({
  standard: "AWS A2.4",
  edition: "2020",
  publisher: "AWS",
  clause: "Standard Symbols for Welding, Brazing & NDE",
  clauseFa: "علائم استاندارد جوشکاری، لحیم‌کاری و بازرسی غیرمخرب",
  notes:
    "Governs arrow-side below / other-side above placement rules for structural and piping welds.",
  notesFa: "تعیین قواعد جایگذاری نماد سمت پیکان در پایین خط مرجع و سمت مقابل در بالا.",
  verifiedByTest: true,
});

export const WELD_SYMBOLS_ISO_REF = defineStandardRef({
  standard: "ISO 2553",
  edition: "2019",
  publisher: "ISO",
  clause: "Symbolic Representation on Drawings (System A)",
  clauseFa: "نمایش نمادین جوشکاری روی نقشه‌های فنی (سیستم A)",
  notes:
    "International System A places a dashed identification line alongside the solid reference line.",
  notesFa: "در سیستم A استاندارد ISO خط‌چین مرجع برای مشخص‌کردن سمت مقابل استفاده می‌شود.",
  verifiedByTest: true,
});

export const FILLER_METALS_REF = defineStandardRef({
  standard: "AWS A5.1 / A5.5 / A5.9 / A5.14 / A5.18",
  edition: "2012–2022",
  publisher: "AWS",
  clause: "Carbon, Low-Alloy, Stainless & Nickel-Alloy Filler Metals",
  clauseFa: "فیلرها و الکترودهای فولاد کربنی، کم‌آلیاژ، استنلس و آلیاژ نیکل",
  notes:
    "AWS A5.1/A5.5 cover SMAW electrodes; A5.9/A5.14 classify bare wires by chemistry with typical tensile values.",
  notesFa:
    "استانداردهای A5.1/A5.5 مربوط به الکترودهای روکش‌دار و A5.9/A5.14 مربوط به سیم‌های لخت با استحکام کششی نوعی است.",
  verifiedByTest: true,
});

export const WELD_SYMBOLS: readonly WeldSymbolEntry[] = [
  {
    id: "ws-fillet",
    symbolKey: "fillet",
    category: "elementary",
    name: { en: "Fillet Weld", fa: "جوش گوشه (فیلت)" },
    awsNote: { en: "Vertical leg always on the LEFT", fa: "ضلع عمودی همیشه در سمت چپ" },
    isoNote: { en: "Vertical leg on the LEFT (ISO 2553)", fa: "ضلع عمودی در سمت چپ (ISO 2553)" },
    typicalUse: {
      en: "T-joints, lap joints, corner fillets",
      fa: "اتصال سپری، لب‌به‌لب همپوشان و گوشه",
    },
  },
  {
    id: "ws-square",
    symbolKey: "square",
    category: "elementary",
    name: { en: "Square-Groove Weld", fa: "جوش شیاری مربعی (صاف)" },
    awsNote: {
      en: "Parallel vertical lines; root gap optional",
      fa: "دو خط عمودی موازی؛ گپ ریشه اختیاری",
    },
    isoNote: {
      en: "Same geometry; dashed line = other side",
      fa: "شکل یکسان؛ خط‌چین = سمت مقابل",
    },
    typicalUse: { en: "Thin plate butt joints (≤ 6 mm)", fa: "ورق‌های نازک لب‌به‌لب (≤ 6 mm)" },
  },
  {
    id: "ws-v-groove",
    symbolKey: "v-groove",
    category: "elementary",
    name: { en: "Single-V Groove Weld", fa: "جوش شیاری V شکل" },
    awsNote: {
      en: "Angle shown above V; root opening inside",
      fa: "زاویه بالای V و گپ ریشه داخل آن",
    },
    isoNote: { en: "Depth S shown to the LEFT of V symbol", fa: "عمق نفوذ S سمت چپ نماد" },
    typicalUse: {
      en: "Pipe butt welds & medium-thick plate",
      fa: "جوش لب‌به‌لب لوله و ورق‌های متوسط",
    },
  },
  {
    id: "ws-bevel",
    symbolKey: "bevel",
    category: "elementary",
    name: { en: "Single-Bevel Groove Weld", fa: "جوش شیاری اریب (یک‌پخ)" },
    awsNote: {
      en: "Arrow points/breaks toward prepared member",
      fa: "پیکان به سمت قطعه پخ‌خورده می‌شکند",
    },
    isoNote: {
      en: "Vertical leg always on LEFT; arrow breaks",
      fa: "ضلع عمودی سمت چپ با شکست پیکان",
    },
    typicalUse: { en: "Full-penetration T-joints & nozzle welds", fa: "جوش نفوذ کامل سپری و نازل" },
  },
  {
    id: "ws-u-groove",
    symbolKey: "u-groove",
    category: "elementary",
    name: { en: "Single-U Groove Weld", fa: "جوش شیاری U شکل" },
    awsNote: {
      en: "Lower weld volume than V on thick wall",
      fa: "حجم فلز جوش کمتر از V در ضخامت بالا",
    },
    isoNote: { en: "Same U-shape; System A dashed reference line", fa: "شکل U با خط‌چین مرجع ISO" },
    typicalUse: { en: "Heavy-wall power-plant steam piping", fa: "لوله‌های بخار ضخیم نیروگاهی" },
  },
  {
    id: "ws-j-groove",
    symbolKey: "j-groove",
    category: "elementary",
    name: { en: "Single-J Groove Weld", fa: "جوش شیاری J شکل" },
    awsNote: { en: "Arrow breaks toward J-prepared member", fa: "شکست پیکان به سمت قطعه Jدار" },
    isoNote: {
      en: "One-sided thick T-joint full penetration",
      fa: "جوش نفوذ کامل سپری یک‌طرفه ضخیم",
    },
    typicalUse: {
      en: "Thick flange/nozzle-to-shell joints",
      fa: "اتصال نازل و فلنج سنگین به پوسته",
    },
  },
  {
    id: "ws-plug",
    symbolKey: "plug",
    category: "elementary",
    name: { en: "Plug or Slot Weld", fa: "جوش درپوش / شکافی (Plug/Slot)" },
    awsNote: {
      en: "Dia/width LEFT, pitch RIGHT, fill depth inside",
      fa: "قطر چپ، گام راست، عمق داخل",
    },
    isoNote: { en: "Same rectangular symbol on reference line", fa: "نماد مستطیلی روی خط مرجع" },
    typicalUse: {
      en: "Overlapping steel plates, stiffening pads",
      fa: "ورق‌های همپوشان و تقویت‌کننده",
    },
  },
  {
    id: "ws-seam",
    symbolKey: "seam",
    category: "elementary",
    name: { en: "Seam Weld", fa: "جوش درز پیوسته (Seam)" },
    awsNote: { en: "Centered circle with 2 horizontal lines", fa: "دایره با دو خط افقی" },
    isoNote: {
      en: "Same symbol; specify resistance/continuous",
      fa: "یکسان؛ قید پیوسته یا مقاومتی",
    },
    typicalUse: {
      en: "Leak-tight sheet metal tanks & ducts",
      fa: "مخازن ورق نازک آب‌بند و کانال‌ها",
    },
  },
  {
    id: "ws-spot",
    symbolKey: "spot",
    category: "elementary",
    name: { en: "Spot / Projection Weld", fa: "جوش نقطه‌ای (Spot)" },
    awsNote: {
      en: "Single circle straddling line for resistance",
      fa: "دایره مرکزی برای جوش مقاومتی",
    },
    isoNote: {
      en: "Circle on arrow/other side or straddling",
      fa: "دایره روی خط جهت یا خط‌چین",
    },
    typicalUse: { en: "Sheet-metal enclosures & panels", fa: "بدنه تابلوها و ورق‌های نازک" },
  },
  {
    id: "ws-surfacing",
    symbolKey: "surfacing",
    category: "elementary",
    name: { en: "Surfacing / Overlay (Cladding)", fa: "روکش‌کاری / هاردفیسینگ" },
    awsNote: { en: "Double arc below line; height LEFT", fa: "دو کمان زیر خط؛ ضخامت سمت چپ" },
    isoNote: { en: "Double arc on arrow side", fa: "دو کمان در سمت پیکان" },
    typicalUse: {
      en: "Weld overlay corrosion/wear protection",
      fa: "لایه مقاوم به خوردگی یا سایش",
    },
  },
  {
    id: "ws-backing",
    symbolKey: "backing",
    category: "elementary",
    name: { en: "Backing / Back Weld", fa: "جوش پشت‌بند / بکینگ" },
    awsNote: { en: "Semicircle on opposite side of groove", fa: "نیم‌دایره در طرف مقابل شیار" },
    isoNote: {
      en: "Semicircle (back run) or rectangle (strip)",
      fa: "نیم‌دایره برای بک‌ران یا مستطیل",
    },
    typicalUse: { en: "Double-sided pressure vessel seams", fa: "درزهای دوطرفه مخازن تحت فشار" },
  },
  {
    id: "ws-field",
    symbolKey: "field",
    category: "supplementary",
    name: { en: "Field / Site Weld Flag", fa: "پرچم جوشکاری در محل (سایت)" },
    awsNote: {
      en: "Filled triangular flag at arrow/line junction",
      fa: "پرچم مثلثی توپر محل تلاقی خط و پیکان",
    },
    isoNote: {
      en: "Same filled flag for erection/site welds",
      fa: "یکسان برای جوش‌های نصبی در سایت",
    },
    typicalUse: {
      en: "Piping spools & structural erection joints",
      fa: "اسپول‌های لوله و مونتاژ سازه در سایت",
    },
  },
  {
    id: "ws-all-around",
    symbolKey: "all-around",
    category: "supplementary",
    name: { en: "Weld All-Around", fa: "جوش دورتادور (پیرامونی)" },
    awsNote: {
      en: "Open circle at arrow/reference junction",
      fa: "دایره توخالی در محل تلاقی خط و پیکان",
    },
    isoNote: {
      en: "Open circle = continuous perimeter weld",
      fa: "دایره توخالی = جوش پیوسته پیرامونی",
    },
    typicalUse: { en: "Pipe-to-plate, nozzle & collar fillets", fa: "اتصال لوله به پلیت و فلنج" },
  },
  {
    id: "ws-flush",
    symbolKey: "flush",
    category: "supplementary",
    name: { en: "Flush / Flat Contour", fa: "کانتور تخت / سنگ‌زده (Flush)" },
    awsNote: {
      en: "Straight line cap over weld symbol (+ G/M)",
      fa: "خط صاف بالای نماد (با G برای سنگ‌زنی)",
    },
    isoNote: { en: "Same flat contour line per ISO 2553", fa: "یکسان مطابق ISO 2553" },
    typicalUse: {
      en: "RT-ready butt welds & machined faces",
      fa: "جوش‌های آماده رادیوگرافی و ماشین‌کاری",
    },
  },
];

export const FILLER_METALS: readonly FillerMetalEntry[] = [
  {
    id: "fm-e6010",
    code: "E6010",
    spec: "AWS A5.1",
    process: "SMAW",
    tensileKsi: "60",
    tensileMpa: "413.7",
    positions: "All (F/H/V/OH)",
    coatingOrShield: { en: "Cellulosic sodium", fa: "سلولزی سدیم" },
    polarity: "DCEP",
    hydrogenNote: {
      en: "High H₂ — root pass / fast-freeze",
      fa: "هیدروژن بالا — پاس ریشه خطوط لوله",
    },
    baseMetals: { en: "Carbon steel pipe (API 5L, A106)", fa: "لوله فولاد کربنی (API 5L, A106)" },
  },
  {
    id: "fm-e6011",
    code: "E6011",
    spec: "AWS A5.1",
    process: "SMAW",
    tensileKsi: "60",
    tensileMpa: "413.7",
    positions: "All (F/H/V/OH)",
    coatingOrShield: { en: "Cellulosic potassium", fa: "سلولزی پتاسیم" },
    polarity: "AC / DCEP",
    hydrogenNote: {
      en: "High H₂ — AC-capable alternative to E6010",
      fa: "هیدروژن بالا — مشابه E6010 با AC",
    },
    baseMetals: { en: "General carbon steel & rusty repair", fa: "فولاد کربنی عمومی و تعمیرات" },
  },
  {
    id: "fm-e6013",
    code: "E6013",
    spec: "AWS A5.1",
    process: "SMAW",
    tensileKsi: "60",
    tensileMpa: "413.7",
    positions: "All (F/H/V/OH)",
    coatingOrShield: { en: "Rutile / titania potassium", fa: "روتیلی (تیتانیوم پتاسیم)" },
    polarity: "AC / DCEN / DCEP",
    hydrogenNote: {
      en: "General purpose, smooth bead, easy slag",
      fa: "مصرف عمومی، قوس نرم و گل آسان",
    },
    baseMetals: {
      en: "Sheet metal, light structural A36/S235",
      fa: "ورق نازک و سازه سبک A36/S235",
    },
  },
  {
    id: "fm-e7018",
    code: "E7018",
    spec: "AWS A5.1",
    process: "SMAW",
    tensileKsi: "70",
    tensileMpa: "482.6",
    positions: "All (F/H/V/OH)",
    coatingOrShield: { en: "Low-H iron powder (basic)", fa: "قلیایی کم‌هیدروژن با پودر آهن" },
    polarity: "AC / DCEP",
    hydrogenNote: {
      en: "Low H₂ — bake/store in holding oven",
      fa: "کم‌هیدروژن — نگهداری در آون گرم",
    },
    baseMetals: { en: "A36, S355, A106 Gr. B, A516 Gr. 70", fa: "فولاد ساختمانی و مخزن A516/A106" },
  },
  {
    id: "fm-e7018-1",
    code: "E7018-1",
    spec: "AWS A5.1",
    process: "SMAW",
    tensileKsi: "70",
    tensileMpa: "482.6",
    positions: "All (F/H/V/OH)",
    coatingOrShield: {
      en: "Low-H iron powder (high toughness)",
      fa: "قلیایی کم‌هیدروژن (چقرمگی بالا)",
    },
    polarity: "AC / DCEP",
    hydrogenNote: {
      en: "Charpy ≥ 27 J at −46 °C (H4R common)",
      fa: "چقرمگی ضربه ≥ 27 J در −46 °C",
    },
    baseMetals: {
      en: "Low-temp vessels & critical structural",
      fa: "مخازن دمای پایین و سازه‌های حساس",
    },
  },
  {
    id: "fm-e8018-b2",
    code: "E8018-B2",
    spec: "AWS A5.5",
    process: "SMAW",
    tensileKsi: "80",
    tensileMpa: "551.6",
    positions: "All (F/H/V/OH)",
    coatingOrShield: { en: "Low-H alloy (1.25Cr-0.5Mo)", fa: "قلیایی آلیاژی (1.25Cr-0.5Mo)" },
    polarity: "DCEP",
    hydrogenNote: {
      en: "Preheat & PWHT mandatory (creep steel)",
      fa: "پیش‌گرم و PWHT الزامی (ضدخزش)",
    },
    baseMetals: { en: "ASTM A335 P11 / A213 T11 / P12", fa: "لوله و تیوب بویلر A335 P11 / T11" },
  },
  {
    id: "fm-e9018-b3",
    code: "E9018-B3",
    spec: "AWS A5.5",
    process: "SMAW",
    tensileKsi: "90",
    tensileMpa: "620.5",
    positions: "All (F/H/V/OH)",
    coatingOrShield: { en: "Low-H alloy (2.25Cr-1Mo)", fa: "قلیایی آلیاژی (2.25Cr-1Mo)" },
    polarity: "DCEP",
    hydrogenNote: { en: "Preheat ~200 °C & PWHT mandatory", fa: "پیش‌گرم ~200 °C و PWHT الزامی" },
    baseMetals: { en: "ASTM A335 P22 / A213 T22", fa: "لوله بخار داغ A335 P22 / T22" },
  },
  {
    id: "fm-e9018-b91",
    code: "E9018-B91",
    spec: "AWS A5.5",
    process: "SMAW",
    tensileKsi: "90",
    tensileMpa: "620.5",
    positions: "All (F/H/V/OH)",
    coatingOrShield: {
      en: "Low-H alloy (9Cr-1Mo mod.)",
      fa: "قلیایی آلیاژی اصلاح‌شده (9Cr-1Mo)",
    },
    polarity: "DCEP",
    hydrogenNote: {
      en: "(formerly E9018-B9 pre-2014) — strict preheat/interpass & 760 °C PWHT",
      fa: "(نام پیشین E9018-B9) — کنترل دقیق دما و PWHT در 760 °C",
    },
    baseMetals: { en: "ASTM A335 P91 / A213 T91", fa: "فولاد خزشی نیروگاهی P91 / T91" },
  },
  {
    id: "fm-er70s-2",
    code: "ER70S-2",
    spec: "AWS A5.18",
    process: "GTAW",
    tensileKsi: "70",
    tensileMpa: "482.6",
    positions: "All (F/H/V/OH)",
    coatingOrShield: {
      en: "Triple-deoxidized solid rod (Ar)",
      fa: "فیلر سه‌اکسیدزدا (گاز محافظ آرگون)",
    },
    polarity: "DCEN",
    hydrogenNote: {
      en: "Ideal pipe TIG root pass over scale",
      fa: "مناسب‌ترین فیلر ریشه TIG لوله‌ها",
    },
    baseMetals: {
      en: "Carbon steel piping (A106 Gr. B, A516)",
      fa: "لوله‌کشی فولاد کربنی A106 / A516",
    },
  },
  {
    id: "fm-er70s-6",
    code: "ER70S-6",
    spec: "AWS A5.18",
    process: "GTAW/GMAW",
    tensileKsi: "70",
    tensileMpa: "482.6",
    positions: "All (pulse/short-arc)",
    coatingOrShield: {
      en: "High Si/Mn solid wire (CO₂ or Ar/CO₂)",
      fa: "سیم توپر با Si/Mn بالا (CO₂ / مخلوط)",
    },
    polarity: "DCEP (MIG) / DCEN (TIG)",
    hydrogenNote: { en: "Smooth wetting, high productivity", fa: "خیس‌شوندگی عالی و سرعت بالا" },
    baseMetals: { en: "Structural steels S235/S355/A36", fa: "فولادهای سازه‌ای S235/S355/A36" },
  },
  {
    id: "fm-er308l",
    code: "ER308L",
    spec: "AWS A5.9",
    process: "GTAW/GMAW",
    tensileKsi: "80",
    tensileMpa: "551.6",
    tensileIsTypical: true,
    positions: "All",
    coatingOrShield: {
      en: "Solid stainless wire (19Cr-9Ni low C)",
      fa: "سیم استنلس کم‌کربن (19Cr-9Ni)",
    },
    polarity: "DCEN (TIG) / DCEP (MIG)",
    hydrogenNote: {
      en: "Argon shield + purge gas on root (A5.9 chemistry class; UTS is typical)",
      fa: "گاز آرگون + پرج ریشه (رده‌بندی شیمیایی A5.9؛ کشش نوعی است)",
    },
    baseMetals: { en: "AISI 304 / 304L stainless steels", fa: "استنلس استیل 304 / 304L" },
  },
  {
    id: "fm-er309l",
    code: "ER309L",
    spec: "AWS A5.9",
    process: "GTAW/GMAW",
    tensileKsi: "75",
    tensileMpa: "517.1",
    tensileIsTypical: true,
    positions: "All",
    coatingOrShield: {
      en: "Dissimilar stainless wire (24Cr-13Ni)",
      fa: "سیم استنلس غیرهمجنس (24Cr-13Ni)",
    },
    polarity: "DCEN (TIG) / DCEP (MIG)",
    hydrogenNote: {
      en: "Prevents martensitic dilution cracking (A5.9 chemistry class; UTS is typical)",
      fa: "ممانعت از ترک در جوش غیرهمجنس (رده‌بندی شیمیایی A5.9؛ کشش نوعی است)",
    },
    baseMetals: {
      en: "Carbon steel ↔ 304/316L dissimilar",
      fa: "اتصال غیرهمجنس فولاد کربنی به استنلس",
    },
  },
  {
    id: "fm-er316l",
    code: "ER316L",
    spec: "AWS A5.9",
    process: "GTAW/GMAW",
    tensileKsi: "75",
    tensileMpa: "517.1",
    tensileIsTypical: true,
    positions: "All",
    coatingOrShield: {
      en: "Mo-bearing stainless (19Cr-12Ni-2.5Mo)",
      fa: "سیم استنلس مولیبدن‌دار (316L)",
    },
    polarity: "DCEN (TIG) / DCEP (MIG)",
    hydrogenNote: {
      en: "Corrosion-resistant (chloride pitting; A5.9 chemistry class; UTS is typical)",
      fa: "مقاوم به خوردگی حفره‌ای کلریدی (رده‌بندی شیمیایی A5.9؛ کشش نوعی است)",
    },
    baseMetals: { en: "AISI 316 / 316L piping & vessels", fa: "لوله‌کشی و مخازن 316 / 316L" },
  },
  {
    id: "fm-ernicrmo-3",
    code: "ERNiCrMo-3",
    spec: "AWS A5.14",
    process: "GTAW/GMAW",
    tensileKsi: "110",
    tensileMpa: "758.4",
    tensileIsTypical: true,
    positions: "All",
    coatingOrShield: { en: "Nickel alloy 625 solid wire (Ar)", fa: "سیم آلیاژ نیکل اینکونل 625" },
    polarity: "DCEN (TIG) / DCEP (MIG)",
    hydrogenNote: {
      en: "Ultra-high pitting & creep resistance (A5.14 chemistry class; UTS is typical)",
      fa: "مقاومت فوق‌العاده به خوردگی و خزش (رده‌بندی شیمیایی A5.14؛ کشش نوعی است)",
    },
    baseMetals: {
      en: "Inconel 625, Super Duplex & overlays",
      fa: "اینکونل 625، کلادینگ و آلیاژهای خاص",
    },
  },
];
