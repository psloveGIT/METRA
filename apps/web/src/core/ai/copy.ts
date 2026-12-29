import type { BilingualText } from "@metra/engineering-core";

export const AI_COPY = {
  drawerTitle: {
    fa: "دستیار مهندسی هوشمند METRA",
    en: "METRA Engineering AI Copilot",
  },
  drawerSubtitle: {
    fa: "معماری GapGPT · پلاک‌خوان · تبدیل صوت · نگارش گزارش",
    en: "GapGPT Architecture · Nameplate Vision · Voice STT · Report Writer",
  },
  deterministicNotice: {
    fa: "محاسبات نهایی همواره توسط موتور قطعی Decimal.js در ماژول‌های METRA انجام می‌شود؛ هوش مصنوعی صرفاً نقش دستیار، استخراج JSON و نگارش متن فنی دارد.",
    en: "Final numerical math stays strictly inside METRA's deterministic Decimal.js calculators. AI assists with standards guidance, JSON extraction, and formal prose.",
  },
  tabs: {
    chat: { fa: "دستیار مهندسی", en: "Engineering Copilot" },
    nameplate: { fa: "پلاک‌خوان هوشمند", en: "Nameplate Scanner" },
    settings: { fa: "تنظیمات و تست اتصال", en: "Settings & Ping" },
  },
  status: {
    offline: { fa: "آفلاین — ۱۰ ماژول فعال است", en: "Offline — 10 modules active" },
    noKey: { fa: "نیاز به تنظیم کلید API", en: "API key required" },
    ready: { fa: "آماده اتصال", en: "Ready" },
  },
  modes: {
    fast: { fa: "سریع (gpt-6-luna)", en: "Fast (gpt-6-luna)" },
    iran: { fa: "ایران (Gemma 26B)", en: "Iran (Gemma 26B)" },
    deep: { fa: "استدلال عمیق", en: "Deep Reason" },
  },
  chat: {
    placeholder: {
      fa: "سؤال استاندارد، مقایسه متریال یا مشخصات تجهیز را بنویسید...",
      en: "Ask about a standard, compare materials, or describe equipment specs...",
    },
    send: { fa: "ارسال", en: "Send" },
    clear: { fa: "پاک کردن گفتگو", en: "Clear Chat" },
    emptyTitle: {
      fa: "آماده پاسخ‌گویی به سؤالات مهندسی شما",
      en: "Ready to assist with engineering standards & workflows",
    },
    emptyHint: {
      fa: "از میان پرسش‌های سریع بالا انتخاب کنید، سؤال را تایپ کنید یا از دیکته صوتی استفاده نمایید.",
      en: "Pick a quick prompt above, type a question, or use voice dictation.",
    },
    voiceStart: { fa: "دیکته صوتی", en: "Voice Input" },
    voiceStop: { fa: "توقف ضبط", en: "Stop Recording" },
    voiceTranscribing: { fa: "در حال تبدیل صوت...", en: "Transcribing..." },
    voiceUnsupported: {
      fa: "مرورگر از ضبط صوت یا Web Speech API پشتیبانی نمی‌کند.",
      en: "Browser does not support audio recording or Web Speech API.",
    },
    openSettingsBtn: { fa: "تنظیم کلید API", en: "Open AI Settings" },
    fallbackBadge: { fa: "مسیر پشتیبان", en: "Fallback" },
  },
  nameplate: {
    uploadLabel: {
      fa: "انتخاب یا عکاسی از پلاک تجهیز",
      en: "Capture or Upload Nameplate Photo",
    },
    uploadHint: {
      fa: "تغییر اندازه خودکار در مرورگر تا سقف 1600px JPEG برای کاهش مصرف توکن",
      en: "Auto-resized client-side to max 1600px JPEG to save tokens and bandwidth",
    },
    visionFast: { fa: "سریع (gemini-2.5-flash)", en: "Fast (gemini-2.5-flash)" },
    visionHeavy: { fa: "OCR سنگین (gemini-3.8-flash)", en: "Heavy OCR (gemini-3.8-flash)" },
    scanBtn: { fa: "اسکن و استخراج مشخصات", en: "Scan Nameplate" },
    scanning: { fa: "در حال تحلیل تصویر پلاک...", en: "Analyzing nameplate image..." },
    resultTitle: {
      fa: "نتیجه استخراج‌شده (قابل ویرایش قبل از ارسال)",
      en: "Extracted Specs (Verify & Edit Before Handoff)",
    },
    handoffTitle: {
      fa: "ارسال با یک کلیک به محاسبه‌گر قطعی METRA",
      en: "1-Click Send to Deterministic Calculator",
    },
    saveProjectBtn: {
      fa: "ذخیره در پروژه فعال (MOD-08)",
      en: "Save Equipment Sheet to Active Project",
    },
    savedMsg: {
      fa: "شناسنامه تجهیز در پروژه فعال ذخیره شد.",
      en: "Equipment sheet saved to the active project.",
    },
    openWorkbench: { fa: "باز کردن میزکار", en: "Open Workbench" },
  },
  settings: {
    endpointTitle: { fa: "نشانی سرویس OpenAI-Compatible", en: "OpenAI-Compatible Endpoints" },
    primaryUrl: { fa: "نشانی اصلی (Base URL)", en: "Primary Base URL" },
    fallbackUrl: { fa: "نشانی پشتیبان داخل ایران", en: "Iran Fallback Base URL" },
    enableFallback: {
      fa: "تغییر مسیر خودکار به سرور ایران هنگام خطای شبکه یا timeout",
      en: "Auto-failover to Iran endpoint on network/timeout/5xx errors",
    },
    iranResilience: {
      fa: "حالت پایداری داخل ایران (مسیریابی پیش‌فرض به gapgpt-gemma-26b-a4b)",
      en: "Iran Resilience Mode (route default chat to gapgpt-gemma-26b-a4b)",
    },
    apiKeyLabel: { fa: "کلید API شخصی (BYOK)", en: "Personal API Key (BYOK)" },
    apiKeyHint: {
      fa: "به‌طور پیش‌فرض فقط در sessionStorage ذخیره می‌شود و هرگز داخل فایل پشتیبان JSON پروژه قرار نمی‌گیرد.",
      en: "Stored in sessionStorage by default and NEVER exported inside MOD-08 JSON backups.",
    },
    rememberKey: {
      fa: "به خاطر سپردن روی این دستگاه (localStorage)",
      en: "Remember on this device (localStorage)",
    },
    clearKey: { fa: "حذف کلید API", en: "Clear API Key" },
    pingBtn: { fa: "تست اتصال (OK_IRAN_READY)", en: "Test Connection (OK_IRAN_READY)" },
    pinging: { fa: "در حال تست اتصال...", en: "Pinging endpoint..." },
    lockedRoutesTitle: {
      fa: "جدول قفل‌شده مسیریابی مدل‌ها (GapGPT Locked Map)",
      en: "Locked Model Route Table (GapGPT Architecture)",
    },
    bannedTitle: {
      fa: "مدل‌های ممنوعه (Banned-Model Guard)",
      en: "Blocked Models Policy (Banned-Model Guard)",
    },
    bannedExplanation: {
      fa: "این مدل‌ها به‌دلیل خطای استدلال، خروجی ناقص JSON یا ناسازگاری با وظایف مهندسی در کلاینت و تنظیمات مسدود شده‌اند.",
      en: "These models are rejected at runtime and in Settings due to reasoning truncation, unreliable JSON, or poor engineering fidelity.",
    },
  },
} as const;

export interface QuickPromptChip {
  readonly id: string;
  readonly label: BilingualText;
  readonly prompt: BilingualText;
}

export function getRouteQuickPrompts(route: string): readonly QuickPromptChip[] {
  if (route.startsWith("/electrical")) {
    return [
      {
        id: "el-motor",
        label: { fa: "موتور 45 kW / 400 V", en: "45 kW / 400 V Motor" },
        prompt: {
          fa: "یک الکتروموتور سه فاز 45 kW با ولتاژ 400 V و cosφ = 0.88 داریم؛ چه پارامترهایی را بر اساس IEC 60364-5-52 بررسی کنم و لینک محاسبه‌گر برق را بده.",
          en: "I have a 3-phase 45 kW, 400 V, PF 0.88 motor. Which IEC 60364-5-52 checks apply and link the electrical power calculator.",
        },
      },
      {
        id: "el-pe",
        label: { fa: "راهنمای ارتینگ IEC 60364-5-54", en: "Earthing Guide" },
        prompt: {
          fa: "تفاوت روش جدولی و معادله آدیاباتیک برای سایزینگ هادی حفاظتی PE در IEC 60364-5-54 را توضیح بده.",
          en: "Summarize Table 54.2 vs adiabatic sizing for protective earth conductors per IEC 60364-5-54.",
        },
      },
    ];
  }
  if (route.startsWith("/instrumentation")) {
    return [
      {
        id: "in-atex",
        label: { fa: "تفسیر Ex db IIC T4 Gb", en: "Explain Ex db IIC T4 Gb" },
        prompt: {
          fa: "کد ضدانفجار II 2G Ex db IIC T4 Gb را بر اساس IEC 60079 بخش‌به‌بخش توضیح بده.",
          en: "Explain ATEX/IECEx marking II 2G Ex db IIC T4 Gb token by token per IEC 60079.",
        },
      },
      {
        id: "in-rtd",
        label: { fa: "مقایسه PT100 و ترموکوپل K", en: "PT100 vs Type K" },
        prompt: {
          fa: "در بازه 0 تا 400 °C، انتخاب PT100 کلاس A در برابر ترموکوپل تیپ K چه مزایا و محدودیت‌هایی دارد؟",
          en: "Compare Class A PT100 RTD vs Type K thermocouple between 0 and 400 °C.",
        },
      },
    ];
  }
  if (route.startsWith("/materials")) {
    return [
      {
        id: "mat-316",
        label: { fa: "مقایسه 316L و Duplex 2205", en: "316L vs Duplex 2205" },
        prompt: {
          fa: "تفاوت کلیدی فولاد 316L و Duplex 2205 از نظر مقاومت به خوردگی حفره‌ای (PREN) و سرویس ترش NACE MR0175 چیست؟",
          en: "Compare ASTM 316L vs Duplex 2205 regarding PREN pitting resistance and NACE MR0175 sour service.",
        },
      },
      {
        id: "mat-e140",
        label: { fa: "محدوده تبدیل ASTM E140", en: "ASTM E140 Scope" },
        prompt: {
          fa: "چرا در ASTM E140 نمی‌توان سختی فولاد آستنیتی را با جدول 1 فولاد کربنی تبدیل کرد؟",
          en: "Why must austenitic stainless steels use ASTM E140 Table 2/3 instead of Table 1?",
        },
      },
    ];
  }
  if (route.startsWith("/process-piping")) {
    return [
      {
        id: "pp-test",
        label: {
          fa: "مقایسه تست هیدرواستاتیک و پنوماتیک B31.3",
          en: "B31.3 Hydro vs Pneumatic Test",
        },
        prompt: {
          fa: "تفاوت فشار تست، ضریب S_T/S، حد تنش 0.90×S_y و الزامات ایمنی بین آزمون هیدرواستاتیک و پنوماتیک در ASME B31.3 §345 چیست؟",
          en: "Compare ASME B31.3 §345 hydrostatic (1.5×P×S_T/S) vs pneumatic (1.1×P) test requirements, 0.90×S_y yield limit, and stored-energy hazards.",
        },
      },
      {
        id: "pp-ins",
        label: {
          fa: "انتخاب ضخامت عایق ایمنی ۶۰ درجه ASTM C680",
          en: "ASTM C680 60 °C Burn Protection",
        },
        prompt: {
          fa: "چگونه بر اساس ASTM C680 و ASTM C1055 حداقل ضخامت عایق را طوری انتخاب کنیم که دمای سطح جکت از 60 °C بیشتر نشود؟",
          en: "Explain how ASTM C680 & ASTM C1055 determine minimum insulation thickness to keep outer jacket temperature ≤ 60 °C.",
        },
      },
    ];
  }
  return [
    {
      id: "gen-calc",
      label: { fa: "ارسال پمپ به محاسبه‌گر", en: "Send Motor to Calculator" },
      prompt: {
        fa: "مشخصات یک موتور سه فاز 45 kW با ولتاژ 400 V و ضریب قدرت 0.88 را خلاصه کن و لینک محاسبه‌گر MOD-05 را بده.",
        en: "Summarize requirements for a 45 kW, 400 V, PF 0.88 3-phase motor and suggest a MOD-05 calculator link.",
      },
    },
    {
      id: "gen-std",
      label: { fa: "معرفی استانداردهای ماژول", en: "Explain Current Standards" },
      prompt: {
        fa: "استانداردهای اصلی مرجع برای محاسبات پایپینگ، برق و ابزار دقیق در METRA چه هستند؟",
        en: "List the primary governing standards used across METRA's piping, electrical, and instrumentation modules.",
      },
    },
  ];
}
