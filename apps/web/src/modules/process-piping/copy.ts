import type { BilingualText } from "@metra/engineering-core";

export type ProcessPipingTabId = "thickness" | "hydrotest" | "insulation";

export const PROCESS_PIPING_COPY = {
  header: {
    title: {
      fa: "لوله‌کشی فرآیندی، آزمون فشار و عایق حرارتی",
      en: "Process Piping, Pressure Testing & Insulation",
    },
    subtitle: {
      fa: "محاسبات ضخامت جداره ASME B31.3، هیدروتست و پنوماتیک (§345) و انتقال حرارت عایق ASTM C680 با گاردهای ایمنی کد.",
      en: "ASME B31.3 Eq. 3a wall thickness, §345 hydrostatic/pneumatic testing, and ASTM C680 insulation with code safety guardrails.",
    },
  },
  tabs: {
    thickness: { fa: "ضخامت جداره B31.3", en: "B31.3 Thickness" },
    hydrotest: { fa: "تست هیدرو/پنوماتیک", en: "Hydro / Pneumatic" },
    insulation: { fa: "عایق حرارتی C680", en: "C680 Insulation" },
  } as Record<ProcessPipingTabId, BilingualText>,
  common: {
    emptyHint: {
      fa: "برای محاسبه، تمام ورودی‌های الزامی را وارد کنید.",
      en: "Enter all required inputs to compute.",
    },
    invalidNumber: {
      fa: "عدد معتبر وارد کنید.",
      en: "Enter a valid number.",
    },
    mustBePositive: {
      fa: "مقدار باید بزرگ‌تر از صفر باشد.",
      en: "Value must be greater than zero.",
    },
    outOfRange: {
      fa: "مقدار خارج از بازه مجاز است",
      en: "Value is outside the valid range",
    },
    material: { fa: "گرید متریال لوله (جدول A-1)", en: "Pipe Material Grade (Table A-1)" },
    nps: { fa: "سایز نامی لوله (NPS)", en: "Nominal Pipe Size (NPS)" },
    customOd: { fa: "قطر خارجی دلخواه (D)", en: "Custom OD (D)" },
    loadingPipes: { fa: "در حال بارگذاری جدول ASME B36...", en: "Loading ASME B36 pipe table..." },
  },
  thickness: {
    title: {
      fa: "محاسبه ضخامت جداره لوله تحت فشار داخلی (رابطه 3a)",
      en: "Internal-Pressure Wall Thickness (ASME B31.3 Eq. 3a)",
    },
    subtitle: {
      fa: "t = (P·D) / [2·(S·E·W + P·Y)] • انتخاب خودکار سبک‌ترین اسکژول تجاری و ارسال مستقیم به هیدروتست و MOD-03.",
      en: "t = (P·D) / [2·(S·E·W + P·Y)] • Auto-selects the lightest commercial schedule with 1-click handoff to Hydrotest & MOD-03.",
    },
    designPressure: { fa: "فشار طراحی (P)", en: "Design Pressure (P)" },
    designTemp: { fa: "دمای طراحی (T)", en: "Design Temperature (T)" },
    qualityFactor: {
      fa: "ضریب کیفیت جوش (E — جدول A-1B)",
      en: "Weld Quality Factor (E — Table A-1B)",
    },
    weldFactor: { fa: "ضریب استحکام جوش (W)", en: "Weld Strength Factor (W)" },
    weldFactorHint: {
      fa: "جدول 302.3.5؛ در سرویس جوش‌خورده > 510 °C کمتر از 1.0",
      en: "Table 302.3.5; < 1.0 for welded creep-range > 510 °C",
    },
    corrosionAllowance: { fa: "خوردگی مجاز (c)", en: "Corrosion Allowance (c)" },
    millTolerance: { fa: "تلرانس منفی نورد", en: "Mill Tolerance" },
    thickWallWarn: {
      fa: "هشدار جداره ضخیم (ASME B31.3 §304.1.2(b)): نسبت t ≥ D/6 یا P/(S·E) > 0.385 برقرار است؛ بررسی دقیق‌تر با روش‌های لوله ضخیم الزامی است.",
      en: "Thick-wall limit triggered (ASME B31.3 §304.1.2(b)): t ≥ D/6 or P/(S·E) > 0.385. Detailed thick-wall evaluation required.",
    },
    noScheduleWarn: {
      fa: "هیچ اسکژول تجاری در جدول ASME B36 برای این سایز پاسخگوی ضخامت مورد نیاز نیست.",
      en: "No commercial ASME B36 schedule meets the required nominal thickness for this NPS.",
    },
    sendHydrotest: {
      fa: "ارسال به تست هیدرواستاتیک",
      en: "Send to Hydrostatic Test",
    },
    sendMod03: {
      fa: "ارسال قطر داخلی به هیدرولیک (MOD-03) ←",
      en: "Send ID to Hydraulics (MOD-03) →",
    },
  },
  hydrotest: {
    title: {
      fa: "آزمون نشتی هیدرواستاتیک و پنوماتیک (ASME B31.3 §345)",
      en: "Hydrostatic & Pneumatic Leak Testing (ASME B31.3 §345)",
    },
    subtitle: {
      fa: "محاسبه فشار تست با نسبت تنش دمای تست به طراحی (Sₜ / S)، هد استاتیک آب و کنترل درصد تنش تسلیم SMYS.",
      en: "Computes test pressure with Sₜ / S temperature ratio, water static head, and % SMYS hoop-stress yield guardrails.",
    },
    modeHydro: { fa: "هیدرواستاتیک (1.5×P)", en: "Hydrostatic (1.5×P)" },
    modePneumatic: { fa: "پنوماتیک (1.1×P)", en: "Pneumatic (1.1×P)" },
    designTemp: { fa: "دمای طراحی (Td)", en: "Design Temp (Td)" },
    testTemp: { fa: "دمای تست (Tt)", en: "Test Temp (Tt)" },
    od: { fa: "قطر خارجی لوله (D)", en: "Pipe OD (D)" },
    wall: { fa: "ضخامت جداره مبنا (t)", en: "Evaluation Wall (t)" },
    wallHint: {
      fa: "ضخامت نامی یا حداقل پس از کسر تلرانس نورد",
      en: "Nominal or min net wall for SMYS check",
    },
    staticHead: { fa: "اختلاف ارتفاع ستون آب (Δz)", en: "Static Head Elevation (Δz)" },
    pneumaticWarning: {
      fa: "هشدار ایمنی حیاتی (ASME B31.3 §345.5.1): تست پنوماتیک دارای انرژی ذخیره‌شده انفجاری بسیار بالا است و فقط در صورت عدم امکان هیدروتست با تایید مهندس و رعایت حریم ایمنی مجاز است.",
      en: "CRITICAL SAFETY HAZARD (ASME B31.3 §345.5.1): Pneumatic testing carries extreme stored-energy hazard. Use only when hydrostatic testing is impracticable with engineered exclusion zones.",
    },
    ratioCapNotice: {
      fa: "نسبت Sₜ / S بیش از حد مجاز 6.5 بود و مطابق §345.4.2 روی 6.5 محدود شد.",
      en: "Sₜ / S exceeded 6.5 and was capped at 6.5 per ASME B31.3 §345.4.2.",
    },
    yieldCaution90: {
      fa: "احتیاط تسلیم: تنش حلقوی تست از 90% SMYS فراتر رفته است. کنترل دقیق کرنش و فشار الزامی است.",
      en: "Yield Caution: Test hoop stress exceeds 90% of SMYS. Verify pipe restraints and pressure relief.",
    },
    yieldExceeded100: {
      fa: "خطر تسلیم (ASME B31.3 §345.2.1(a)): تنش حلقوی به ≥ 100% SMYS رسیده است؛ فشار تست باید کاهش یابد.",
      en: "YIELD LIMIT EXCEEDED (§345.2.1(a)): Test hoop stress ≥ 100% SMYS. Reduce test pressure immediately.",
    },
  },
  insulation: {
    title: {
      fa: "عایق حرارتی، تلفات انرژی و ایمنی تماس (ASTM C680 / C1055)",
      en: "Thermal Insulation, Heat Loss & Burn Guard (ASTM C680 / C1055)",
    },
    subtitle: {
      fa: "حلگر تکرارشونده انتقال حرارت استوانه‌ای، کنترل سوختگی سطح داغ (60 °C) و خطر میعان نقطه شبنم برای خطوط سرد.",
      en: "Iterative cylindrical heat-transfer solver with 60 °C personnel burn protection, cold-line condensation guard, and CAD cross-section.",
    },
    processTemp: { fa: "دمای سیال (Tₚ)", en: "Process Temp (Tₚ)" },
    ambientTemp: { fa: "دمای محیط (Tₐ)", en: "Ambient Temp (Tₐ)" },
    windSpeed: { fa: "سرعت باد (v)", en: "Wind Speed (v)" },
    rh: { fa: "رطوبت نسبی (RH)", en: "Relative Humidity (RH)" },
    material: { fa: "نوع عایق (ASTM)", en: "Insulation Material (ASTM)" },
    thickness: { fa: "ضخامت عایق (tᵢₙₛ)", en: "Insulation Thickness (tᵢₙₛ)" },
    jacketing: { fa: "نوع جکت و گسیل (ε)", en: "Jacketing Surface (ε)" },
    pipeLength: { fa: "طول خط لوله (L)", en: "Pipe Length (L)" },
    burnGuardrail: {
      fa: "خطر سوختگی (ASTM C1055): دمای سطح خارجی جکت بالای 60 °C است؛ ضخامت عایق را افزایش دهید یا از شیلد محافظ استفاده کنید.",
      en: "BURN HAZARD (ASTM C1055): Outer jacketing temperature exceeds 60 °C (140 °F). Increase insulation thickness or add personnel shielding.",
    },
    condensationGuardrail: {
      fa: "خطر میعان سطحی: دمای سطح خارجی به نقطه شبنم محیط (Td) نزدیک یا پایین‌تر از آن است؛ ضخامت عایق سرد و مانع بخار را افزایش دهید.",
      en: "CONDENSATION RISK: Outer surface temperature is at or below ambient dew point (Td). Increase cold-insulation thickness and verify vapor barrier.",
    },
    tempOorGuardrail: {
      fa: "هشدار محدوده دمایی عایق: دمای سیال خارج از بازه مجاز عایق انتخاب‌شده است.",
      en: "TEMPERATURE ENVELOPE WARNING: Process temperature is outside this insulation material's rated range.",
    },
  },
} as const;
