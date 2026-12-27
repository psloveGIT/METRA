import type { BilingualText } from "@metra/engineering-core";

export type InstrumentationTabId = "signal" | "rtd" | "tc" | "enclosure" | "tags";

export const INSTRUMENTATION_COPY = {
  header: {
    title: {
      fa: "ابزار دقیق، کنترل و اتوماسیون صنعتی",
      en: "Instrumentation, Control & Automation",
    },
    subtitle: {
      fa: "کالیبراسیون 4–20 mA، محاسبات دقیق RTD و ترموکوپل ITS-90، رمزگشای IP/IK/ATEX و تگ‌های ISA-5.1 / KKS",
      en: "4–20 mA loop scaling, exact RTD & ITS-90 thermocouples, IP/IK/ATEX decoders, and ISA-5.1 / KKS tags",
    },
  },
  tabs: {
    signal: { fa: "سیگنال 4–20 mA", en: "4–20 mA Loop" } satisfies BilingualText,
    rtd: { fa: "مبدل RTD", en: "RTD Solver" } satisfies BilingualText,
    tc: { fa: "ترموکوپل ITS-90", en: "Thermocouples" } satisfies BilingualText,
    enclosure: { fa: "IP / IK / ATEX", en: "IP / IK / ATEX" } satisfies BilingualText,
    tags: { fa: "تگ ISA / KKS / SIL", en: "Tags & SIL" } satisfies BilingualText,
  },
  errors: {
    invalidNumber: {
      fa: "مقدار عددی نامعتبر است.",
      en: "Enter a valid numeric value.",
    },
    zeroSpan: {
      fa: "مقدار URV نباید برابر با LRV باشد.",
      en: "URV must differ from LRV (non-zero span).",
    },
    negativeSqrt: {
      fa: "در حالت جذرگیری، درصد سیگنال نمی‌تواند منفی باشد.",
      en: "Signal percentage cannot be negative in square-root mode.",
    },
    outOfRange: {
      fa: "مقدار خارج از بازه مجاز استاندارد است:",
      en: "Value is outside the valid standard range:",
    },
    cjcOutOfRange: {
      fa: "دمای اتصال سرد (CJC) خارج از بازه معتبر است.",
      en: "Cold-junction temperature (CJC) is out of range.",
    },
    typeBLowTemp: {
      fa: "ولتاژ ترموکوپل تیپ B در دمای پایین تک‌مقداری نیست (معتبر ≥ 50 °C؛ حساسیت بسیار کم زیر 250 °C مطابق IEC 60584-1).",
      en: "Type B voltage is double-valued at low temperatures (valid inversion ≥ 50 °C; very low sensitivity below 250 °C per IEC 60584-1).",
    },
    insufficientSupply: {
      fa: "ولتاژ تغذیه کمتر از حداقل ولتاژ کاری ترانسمیتر است.",
      en: "Supply voltage is below the transmitter minimum voltage.",
    },
    supplyMustBePositive: {
      fa: "مقدار باید بزرگ‌تر از صفر باشد.",
      en: "Value must be greater than zero.",
    },
    mustBeNonNegative: {
      fa: "مقدار نمی‌تواند منفی باشد.",
      en: "Value must be non-negative.",
    },
  },
  signal: {
    title: { fa: "مقیاس‌بندی سیگنال آنالوگ", en: "Analog Signal Scaling" },
    subtitle: {
      fa: "تبدیل دوطرفه جریان/ولتاژ به مقدار مهندسی (PV) با تشخیص خطای NAMUR NE 43",
      en: "Bidirectional signal ↔ process value scaling with NAMUR NE 43 diagnostics",
    },
    signalType: { fa: "نوع سیگنال", en: "Signal Range" },
    scalingMode: { fa: "منحنی تبدیل", en: "Transfer Function" },
    linear: { fa: "خطی (Linear)", en: "Linear" },
    sqrt: { fa: "جذرگیری (DP Flow)", en: "Square-Root (DP Flow)" },
    direction: { fa: "جهت محاسبه", en: "Direction" },
    sigToPv: { fa: "سیگنال ← PV", en: "Signal → PV" },
    pvToSig: { fa: "PV ← سیگنال", en: "PV → Signal" },
    lrv: { fa: "حد پایین (LRV)", en: "LRV (0%)" },
    urv: { fa: "حد بالا (URV)", en: "URV (100%)" },
    signalInput: { fa: "مقدار سیگنال", en: "Signal Value" },
    pvInput: { fa: "مقدار فرآیند (PV)", en: "Process Value (PV)" },
    readoutPv: { fa: "مقدار مهندسی (PV)", en: "Process Value (PV)" },
    readoutSigInput: { fa: "سیگنال ورودی", en: "Input Signal" },
    readoutSigOutput: { fa: "سیگنال خروجی", en: "Output Signal" },
    readoutPctSpan: { fa: "درصد بازه فرآیند", en: "% of Span" },
    readoutPctSig: { fa: "درصد سیگنال", en: "% of Signal" },
    oorTitle: { fa: "وضعیت بازه سیگنال", en: "Signal Range Status" },
    underRange: {
      fa: "خارج از بازه سیگنال (زیر بازه — Under-range)",
      en: "Signal Out of Range (Under-range)",
    },
    overRange: {
      fa: "خارج از بازه سیگنال (بالای بازه — Over-range)",
      en: "Signal Out of Range (Over-range)",
    },
    namurTitle: { fa: "تشخیص خطای NAMUR NE 43", en: "NAMUR NE 43 Diagnostic Band" },
    namurBands: {
      "under-fault": {
        fa: "خطای پایین (≤ 3.6 mA — قطع کابل یا خرابی سنسور)",
        en: "Under-range fault (≤ 3.6 mA — open wire / sensor failure)",
      },
      "low-warning": {
        fa: "هشدار زیر بازه (3.6–3.8 mA)",
        en: "Low-range warning (3.6–3.8 mA)",
      },
      normal: {
        fa: "محدوده اندازه‌گیری عادی (3.8–20.5 mA)",
        en: "Normal measuring range (3.8–20.5 mA)",
      },
      "high-warning": {
        fa: "هشدار بالای بازه (20.5–21.0 mA)",
        en: "High-range warning (20.5–21.0 mA)",
      },
      "over-fault": {
        fa: "خطای بالا (≥ 21.0 mA — اشباع یا خرابی)",
        en: "Over-range fault (≥ 21.0 mA — saturation / fault)",
      },
    },
    calTitle: { fa: "جدول کالیبراسیون ۵ نقطه‌ای", en: "5-Point Calibration Check Table" },
    budgetTitle: {
      fa: "بودجه مقاومت حلقه ۲ سیمه (2-Wire Loop Budget)",
      en: "2-Wire Loop Load Resistance Budget",
    },
    budgetSubtitle: {
      fa: "محاسبه R_max = (V_s − V_min) / 0.020 A و بررسی مقاومت کل حلقه",
      en: "Calculates R_max = (V_s − V_min) / 0.020 A and checks total loop load",
    },
    vSupply: { fa: "ولتاژ تغذیه (V_s)", en: "Supply Voltage (V_s)" },
    vMin: { fa: "حداقل ولتاژ ترانسمیتر (V_min)", en: "Min Transmitter Voltage (V_min)" },
    rCable: { fa: "مقاومت کل کابل (Ω)", en: "Loop Cable Resistance (Ω)" },
    rLoad: { fa: "مقاومت بار / کارت AI (Ω)", en: "Receiver / HART Load (Ω)" },
    rMaxReadout: { fa: "حداکثر مقاومت مجاز (R_max)", en: "Max Allowable Load (R_max)" },
    rMaxFaultReadout: {
      fa: "حداکثر مقاومت در خطای 21.5 mA",
      en: "Max Load @ 21.5 mA Fault",
    },
    rTotalReadout: { fa: "مقاومت کل حلقه (R_tot)", en: "Total Loop Load (R_tot)" },
    headroomReadout: { fa: "حاشیه ولتاژ (Voltage Headroom)", en: "Voltage Headroom" },
    vTermReadout: { fa: "ولتاژ ترمینال در 20 mA", en: "Terminal Voltage @ 20 mA" },
  },
  rtd: {
    title: { fa: "مبدل دقیق سنسور RTD", en: "Precision RTD Solver" },
    subtitle: {
      fa: "معادلات دقیق Callendar–Van Dusen مطابق IEC 60751:2022 برای PT100، PT500 و PT1000",
      en: "Exact Callendar–Van Dusen equations per IEC 60751:2022 for PT100, PT500 & PT1000",
    },
    sensorType: { fa: "نوع سنسور", en: "Sensor Type" },
    direction: { fa: "جهت تبدیل", en: "Mode" },
    tToR: { fa: "دما (°C) ← مقاومت (Ω)", en: "Temp (°C) → Resistance (Ω)" },
    rToT: { fa: "مقاومت (Ω) ← دما (°C)", en: "Resistance (Ω) → Temp (°C)" },
    tempLabel: { fa: "دمای سنسور (°C)", en: "Temperature (°C)" },
    resLabel: { fa: "مقاومت اندازه‌گیری (Ω)", en: "Resistance (Ω)" },
    wireNote: {
      fa: "مقاومت معمول هر رشته کابل مسی تقریباً 0.05–0.5 Ω است. در آرایش ۲ سیمه، خطای مقاومت کابل مستقیم اضافه می‌شود؛ از آرایش ۳ یا ۴ سیمه استفاده کنید.",
      en: "Lead resistance causes direct offset in 2-wire circuits; use 3-wire or 4-wire compensation for process accuracy.",
    },
    classesTitle: {
      fa: "کلاس‌های تلرانس IEC 60751",
      en: "IEC 60751 Tolerance Classes",
    },
    refTableTitle: {
      fa: "جدول مرجع دما–مقاومت (α = 0.00385)",
      en: "Reference Temperature–Resistance Table (α = 0.00385)",
    },
  },
  tc: {
    title: { fa: "مبدل ترموکوپل NIST ITS-90", en: "NIST ITS-90 Thermocouple Solver" },
    subtitle: {
      fa: "محاسبه دقیق ۸ تیپ ترموکوپل صنعتی (K, J, T, E, N, S, R, B) با جبران‌سازی اتصال سرد (CJC)",
      en: "Exact polynomials for all 8 industrial types (K, J, T, E, N, S, R, B) with Cold-Junction Compensation",
    },
    tcType: { fa: "تیپ ترموکوپل", en: "Thermocouple Type" },
    direction: { fa: "جهت تبدیل", en: "Mode" },
    tToMv: { fa: "دما (°C) ← ولتاژ (mV)", en: "Temp (°C) → EMF (mV)" },
    mvToT: { fa: "ولتاژ (mV) ← دما (°C)", en: "EMF (mV) → Temp (°C)" },
    hotLabel: { fa: "دمای اتصال گرم (°C)", en: "Hot Junction Temp (°C)" },
    mvLabel: { fa: "ولتاژ ترمینال (mV)", en: "Measured Terminal EMF (mV)" },
    cjcLabel: { fa: "دمای اتصال سرد / CJC (°C)", en: "Cold Junction / CJC (°C)" },
    colorTitle: {
      fa: "کد رنگی سیم و روکش (IEC 60584-3 / ANSI)",
      en: "Wire & Jacket Color Codes (IEC 60584-3 / ANSI)",
    },
    catalogTitle: {
      fa: "جدول مقایسه ترموکوپل‌های صنعتی",
      en: "Industrial Thermocouple Reference Matrix",
    },
  },
  enclosure: {
    ipTitle: { fa: "رمزگشای کد IP / IK", en: "IP / IK Code Decoder" },
    ipInput: { fa: "کد IP (مثال: IP67 یا IP69K)", en: "IP Code (e.g. IP67, IP69K)" },
    ikInput: { fa: "کد IK (مثال: IK08)", en: "IK Code (e.g. IK08)" },
    nemaTitle: { fa: "مقایسه تقریبی NEMA 250 ↔ IP", en: "NEMA 250 ↔ IP Cross-Reference" },
    atexTitle: { fa: "رمزگشای مناطق ضدانفجار ATEX / IECEx", en: "ATEX / IECEx Marking Decoder" },
    atexInput: {
      fa: "کد ضدانفجار (مثال: II 2G Ex db IIC T4 Gb)",
      en: "Marking (e.g. II 2G Ex db IIC T4 Gb)",
    },
    protTitle: { fa: "روش‌های حفاظت IEC 60079", en: "IEC 60079 Protection Concepts" },
    tempTitle: { fa: "کلاس دمایی و گروه‌های گاز/غبار", en: "Temperature Classes & Gas/Dust Groups" },
  },
  tags: {
    isaTitle: { fa: "رمزگشای تگ ابزار دقیق ISA-5.1", en: "ISA-5.1 Loop Tag Decoder" },
    isaInput: { fa: "تگ لوپ (مثال: PT-101A یا FIC-204)", en: "Loop Tag (e.g. PT-101A, FIC-204)" },
    kksTitle: { fa: "رمزگشای کد نیروگاهی VGB KKS", en: "VGB KKS Power-Plant Code Decoder" },
    kksInput: {
      fa: "کد KKS (مثال: 10LBA10AA001 یا 10LAC20CP001)",
      en: "KKS Code (e.g. 10LBA10AA001)",
    },
    silTitle: {
      fa: "سطوح یکپارچگی ایمنی SIL (IEC 61508 / 61511)",
      en: "Safety Integrity Levels (IEC 61508 / 61511)",
    },
    isaTableTitle: { fa: "جدول حروف شناسایی ISA-5.1", en: "ISA-5.1 Identification Letters" },
  },
} as const;
