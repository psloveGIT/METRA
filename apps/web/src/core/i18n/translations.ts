import type { BilingualText } from "@metra/engineering-core";

export interface TranslationDictionary {
  readonly appName: string;
  readonly appTagline: BilingualText;
  readonly nav: {
    readonly dashboard: BilingualText;
    readonly modules: BilingualText;
    readonly categories: {
      readonly all: BilingualText;
      readonly core: BilingualText;
      readonly discipline: BilingualText;
      readonly reference: BilingualText;
    };
    readonly openMenu: BilingualText;
    readonly closeMenu: BilingualText;
    readonly backToDashboard: BilingualText;
  };
  readonly topbar: {
    readonly searchPlaceholder: BilingualText;
    readonly searchShortcut: string;
    readonly displayControls: BilingualText;
    readonly comparisonTray: BilingualText;
    readonly aiCopilot: BilingualText;
    readonly offlineReadyBadge: BilingualText;
    readonly switchToEn: string;
    readonly switchToFa: string;
  };
  readonly display: {
    readonly title: BilingualText;
    readonly subtitle: BilingualText;
    readonly signatureStyle: BilingualText;
    readonly colorMode: BilingualText;
    readonly dark: BilingualText;
    readonly light: BilingualText;
    readonly glassControls: BilingualText;
    readonly glassEnabled: BilingualText;
    readonly glassIntensity: BilingualText;
    readonly accessibility: BilingualText;
    readonly outdoorContrast: BilingualText;
    readonly outdoorHint: BilingualText;
    readonly disabledByOutdoor: BilingualText;
    readonly eyeCareFilter: BilingualText;
    readonly eyeCareAuto: BilingualText;
    readonly eyeCareAutoHint: BilingualText;
    readonly language: BilingualText;
    readonly langFaLabel: BilingualText;
    readonly langEnLabel: BilingualText;
    readonly unitProfile: BilingualText;
    readonly resetDefaults: BilingualText;
  };
  readonly dashboard: {
    readonly heroEyebrow: BilingualText;
    readonly heroTitle: BilingualText;
    readonly heroDescription: BilingualText;
    readonly quickStyleSwitch: BilingualText;
    readonly kpiModules: BilingualText;
    readonly kpiDatasets: BilingualText;
    readonly kpiProjectSheets: BilingualText;
    readonly kpiStyles: BilingualText;
    readonly kpiExternal: BilingualText;
    readonly moduleGridTitle: BilingualText;
    readonly moduleGridSubtitle: BilingualText;
    readonly standardsShowcaseTitle: BilingualText;
    readonly standardsShowcaseSubtitle: BilingualText;
    readonly datasetTabs: {
      readonly constants: BilingualText;
      readonly baseUnits: BilingualText;
      readonly factors: BilingualText;
    };
    readonly arithmeticTitle: BilingualText;
    readonly arithmeticSubtitle: BilingualText;
    readonly operandA: BilingualText;
    readonly operandB: BilingualText;
    readonly operatorLabel: BilingualText;
    readonly exactResult: BilingualText;
    readonly arithmeticNote: BilingualText;
    readonly phaseBadgeActive: BilingualText;
    readonly phaseBadgeReady: BilingualText;
    readonly phaseBadgeScheduled: BilingualText;
    readonly openModule: BilingualText;
    readonly openActiveModule: BilingualText;
  };
  readonly table: {
    readonly searchPlaceholder: BilingualText;
    readonly emptyTitle: BilingualText;
    readonly emptySubtitle: BilingualText;
    readonly compareColumn: BilingualText;
    readonly selectForCompare: BilingualText;
    readonly removeFromCompare: BilingualText;
    readonly maxCompareReached: BilingualText;
    readonly recordsCount: BilingualText;
    readonly swipeHint: BilingualText;
  };
  readonly standardModal: {
    readonly title: BilingualText;
    readonly standard: BilingualText;
    readonly publisher: BilingualText;
    readonly edition: BilingualText;
    readonly clause: BilingualText;
    readonly notes: BilingualText;
    readonly status: BilingualText;
    readonly verifiedText: BilingualText;
    readonly plannedText: BilingualText;
    readonly aboutTitle: BilingualText;
    readonly fullName: BilingualText;
    readonly region: BilingualText;
    readonly whatIsIt: BilingualText;
    readonly howToRead: BilingualText;
    readonly examples: BilingualText;
    readonly loadingGuide: BilingualText;
    readonly close: BilingualText;
  };
  readonly commandPalette: {
    readonly title: BilingualText;
    readonly inputPlaceholder: BilingualText;
    readonly inputPlaceholderShort: BilingualText;
    readonly noResults: BilingualText;
    readonly noResultsHint: BilingualText;
    readonly kinds: {
      readonly module: BilingualText;
      readonly tool: BilingualText;
      readonly standard: BilingualText;
      readonly constant: BilingualText;
      readonly dataset: BilingualText;
      readonly action: BilingualText;
    };
    readonly hints: BilingualText;
  };
  readonly comparison: {
    readonly title: BilingualText;
    readonly subtitle: BilingualText;
    readonly emptyTitle: BilingualText;
    readonly emptyHint: BilingualText;
    readonly diffOnly: BilingualText;
    readonly propertyColumn: BilingualText;
    readonly clearAll: BilingualText;
    readonly removeItem: BilingualText;
    readonly itemsSelected: BilingualText;
  };
  readonly blueprint: {
    readonly statusLabel: BilingualText;
    readonly scheduledFor: BilingualText;
    readonly zeroCouplingNote: BilingualText;
    readonly plannedCapabilities: BilingualText;
    readonly governingStandards: BilingualText;
  };
  readonly notFound: {
    readonly title: BilingualText;
    readonly description: BilingualText;
    readonly back: BilingualText;
  };
  readonly pwa: {
    readonly updateTitle: BilingualText;
    readonly updateMessage: BilingualText;
    readonly reload: BilingualText;
    readonly offlineTitle: BilingualText;
    readonly offlineMessage: BilingualText;
    readonly dismiss: BilingualText;
  };
  readonly errorBoundary: {
    readonly chunkTitle: BilingualText;
    readonly chunkDescription: BilingualText;
    readonly runtimeTitle: BilingualText;
    readonly runtimeDescription: BilingualText;
    readonly reload: BilingualText;
    readonly resetCache: BilingualText;
    readonly resettingCache: BilingualText;
    readonly dismiss: BilingualText;
    readonly detailsLabel: BilingualText;
  };
  readonly footer: {
    readonly architecture: BilingualText;
    readonly zeroWiki: BilingualText;
  };
}

export const TRANSLATIONS: TranslationDictionary = {
  appName: "METRA",
  appTagline: {
    fa: "مرجع و میزکار مهندسی آفلاین",
    en: "Offline Engineering Reference & Workbench",
  },
  nav: {
    dashboard: { fa: "نمای کلی سیستم", en: "System Overview" },
    modules: { fa: "ماژول‌های مهندسی", en: "Engineering Modules" },
    categories: {
      all: { fa: "همه", en: "All" },
      core: { fa: "هسته و میزکار", en: "Core" },
      discipline: { fa: "رشته‌های مهندسی", en: "Disciplines" },
      reference: { fa: "مرجع فنی", en: "Reference" },
    },
    openMenu: { fa: "باز کردن فهرست", en: "Open navigation" },
    closeMenu: { fa: "بستن", en: "Close" },
    backToDashboard: { fa: "بازگشت به داشبورد", en: "Back to Dashboard" },
  },
  topbar: {
    searchPlaceholder: {
      fa: "جستجوی سریع دستور، استاندارد یا ثابت...",
      en: "Quick search commands, standards, constants...",
    },
    searchShortcut: "Ctrl+K",
    displayControls: { fa: "تنظیمات نمایش", en: "Display Controls" },
    comparisonTray: { fa: "سینی مقایسه", en: "Compare" },
    aiCopilot: { fa: "دستیار AI", en: "AI Copilot" },
    offlineReadyBadge: { fa: "آفلاین PWA", en: "Offline PWA" },
    switchToEn: "EN",
    switchToFa: "FA",
  },
  display: {
    title: { fa: "تنظیمات نمایش و سبک بصری", en: "Display & Visual System" },
    subtitle: {
      fa: "تغییر آنی ۴ سبک بصری اختصاصی مهندسی و حالت‌های کارگاهی بدون پرش چیدمان",
      en: "Switch between 4 signature instrument aesthetics and field modes cleanly",
    },
    signatureStyle: { fa: "سبک بصری اختصاصی", en: "Signature Visual Style" },
    colorMode: { fa: "حالت روشنایی", en: "Color Mode" },
    dark: { fa: "تاریک", en: "Dark" },
    light: { fa: "روشن", en: "Light" },
    glassControls: {
      fa: "کنترل شیشه اپتیکال (Prism Glass)",
      en: "Optical Glass Controls (Prism Glass)",
    },
    glassEnabled: { fa: "جلوه شیشه‌ای", en: "Glass Effect" },
    glassIntensity: { fa: "شدت ماتی و شفافیت شیشه", en: "Glass Blur & Translucency" },
    accessibility: { fa: "حالت‌های محیطی و کارگاهی", en: "Field & Eye-Care Overrides" },
    outdoorContrast: {
      fa: "کنتراست بالای نور مستقیم خورشید (WCAG AAA)",
      en: "Outdoor Sunlight High-Contrast (WCAG AAA)",
    },
    outdoorHint: {
      fa: "حذف محوشدگی و گرادیان، کادرهای ۲ پیکسلی توپر و خوانایی حداکثری",
      en: "Strips blur and gradients, enforces solid 2px borders and maximum legibility",
    },
    disabledByOutdoor: {
      fa: "غیرفعال‌شده توسط حالت کنتراست آفتاب",
      en: "Disabled while Outdoor High-Contrast is active",
    },
    eyeCareFilter: { fa: "فیلتر گرم محافظ چشم (نور آبی)", en: "Blue-Light Eye-Care Warm Filter" },
    eyeCareAuto: {
      fa: "زمان‌بندی خودکار شب (۱۹:۰۰ تا ۰۶:۰۰)",
      en: "Auto Night Schedule (19:00–06:00)",
    },
    eyeCareAutoHint: {
      fa: "در ساعات شب حداقل ۳۰٪ فیلتر گرم به‌صورت خودکار اعمال می‌شود",
      en: "Automatically applies at least 30% warm filter during night hours",
    },
    language: { fa: "زبان و جهت رابط کاربری", en: "Language & Direction" },
    langFaLabel: { fa: "فارسی (RTL)", en: "فارسی (RTL)" },
    langEnLabel: { fa: "English (LTR)", en: "English (LTR)" },
    unitProfile: { fa: "سیستم واحد پیش‌فرض", en: "Unit System Profile" },
    resetDefaults: { fa: "بازنشانی به پیش‌فرض کارخانه", en: "Reset to Defaults" },
  },
  dashboard: {
    heroEyebrow: {
      fa: "نسخه ۲.۰ · آماده آفلاین",
      en: "v2.0 · Offline-Ready",
    },
    heroTitle: {
      fa: "میزکار مهندسی تولیدی و مرجع استانداردهای معتبر",
      en: "Production Engineering Hub & Standards Workbench",
    },
    heroDescription: {
      fa: "۱۰ ماژول تخصصی مستقل، محاسبات دقیق ۴۰ رقمی Decimal.js، دستیار هوش مصنوعی دوزبانه و بایگانی پروژه ISO 7200 — ۱۰۰٪ آفلاین و بدون سرور.",
      en: "10 isolated discipline modules, 40-digit Decimal.js math, bilingual AI copilot, and ISO 7200 project archiving — 100% offline, zero server.",
    },
    quickStyleSwitch: { fa: "تغییر آنی سبک بصری", en: "Live Style Switcher" },
    kpiModules: { fa: "ماژول‌های فعال", en: "Active Modules" },
    kpiDatasets: { fa: "استاندارد تاییدشده", en: "Verified Standards" },
    kpiProjectSheets: { fa: "برگه‌های پروژه فعال", en: "Active Project Sheets" },
    kpiStyles: { fa: "سبک‌های بصری", en: "Signature Styles" },
    kpiExternal: { fa: "درخواست خارجی CDN", en: "External Requests" },
    moduleGridTitle: {
      fa: "دپارتمان‌های مهندسی (Zero-Coupling Registry)",
      en: "Engineering Discipline Modules",
    },
    moduleGridSubtitle: {
      fa: "هر ماژول به‌صورت ایزوله بارگذاری شده و از طریق رجیستری مرکزی به پوسته متصل می‌شود",
      en: "Each engineering department is isolated and wired declaratively via moduleRegistry",
    },
    standardsShowcaseTitle: {
      fa: "مرجع داده‌های استاندارد تاییدشده",
      en: "Verified Standards Reference Showcase",
    },
    standardsShowcaseSubtitle: {
      fa: "نمونه داده‌های مرجع BIPM / CODATA / NIST دارای شناسه استاندارد، جستجوی دوزبانه و مقایسه جانبی",
      en: "Authoritative BIPM, CODATA, and NIST reference entries with standard citations and side-by-side comparison",
    },
    datasetTabs: {
      constants: { fa: "ثوابت بنیادی SI", en: "SI Defining Constants" },
      baseUnits: { fa: "یکاهای پایه SI", en: "SI Base Units" },
      factors: { fa: "ضرایب تبدیل دقیق", en: "Exact Unit Factors" },
    },
    arithmeticTitle: {
      fa: "آزمایشگر ریاضی دقیق Decimal.js (دقت ۴۰ رقم)",
      en: "Decimal.js Exact Arithmetic Probe",
    },
    arithmeticSubtitle: {
      fa: "پشتیبانی از ارقام فارسی/عربی و جلوگیری از خطای ممیز شناور استاندارد IEEE 754",
      en: "Accepts Persian/Arabic or Latin numerals with zero floating-point drift",
    },
    operandA: { fa: "عملوند اول (A)", en: "Operand A" },
    operandB: { fa: "عملوند دوم (B)", en: "Operand B" },
    operatorLabel: { fa: "عملگر", en: "Operator" },
    exactResult: { fa: "خروجی دقیق", en: "Exact Output" },
    arithmeticNote: {
      fa: "برای مثال جمع ۰.۱ و ۰.۲ دقیقاً برابر ۰.۳ محاسبه می‌شود.",
      en: "Example: 0.1 + 0.2 evaluates cleanly to exact 0.3.",
    },
    phaseBadgeActive: { fa: "فعال", en: "Active" },
    phaseBadgeReady: { fa: "پوسته آماده", en: "Shell Ready" },
    phaseBadgeScheduled: { fa: "برنامه‌ریزی‌شده", en: "Scheduled" },
    openModule: { fa: "مشاهده مشخصات ماژول", en: "Inspect Module" },
    openActiveModule: { fa: "باز کردن ابزار", en: "Open Tool" },
  },
  table: {
    searchPlaceholder: {
      fa: "فیلتر در جدول (فارسی، انگلیسی یا کد)...",
      en: "Filter table (English, Persian, or symbol)...",
    },
    emptyTitle: { fa: "موردی یافت نشد", en: "No matching records" },
    emptySubtitle: {
      fa: "عبارت فیلتر را تغییر دهید تا ردیف‌ها نمایش داده شوند.",
      en: "Adjust the filter query to view matching entries.",
    },
    compareColumn: { fa: "مقایسه", en: "Compare" },
    selectForCompare: { fa: "افزودن به مقایسه", en: "Add to comparison" },
    removeFromCompare: { fa: "حذف از مقایسه", en: "Remove from comparison" },
    maxCompareReached: {
      fa: "حداکثر ۳ مورد برای مقایسه مجاز است",
      en: "Maximum 3 comparison items allowed",
    },
    recordsCount: { fa: "رکورد", en: "records" },
    swipeHint: {
      fa: "اسکرول افقی ←",
      en: "Swipe table →",
    },
  },
  standardModal: {
    title: { fa: "شناسنامه استاندارد مرجع", en: "Authoritative Standard Reference" },
    standard: { fa: "کد و عنوان استاندارد", en: "Standard" },
    publisher: { fa: "نهاد منتشرکننده", en: "Publisher" },
    edition: { fa: "ویرایش", en: "Edition" },
    clause: { fa: "بند / جدول مرجع", en: "Clause / Table" },
    notes: { fa: "توضیحات فنی", en: "Technical Notes" },
    status: { fa: "وضعیت راستی‌آزمایی", en: "Verification Status" },
    verifiedText: { fa: "راستی‌آزمایی‌شده با تست خودکار", en: "Verified by automated unit test" },
    plannedText: {
      fa: "برنامه‌ریزی‌شده — هنوز با تست واحد پشتیبانی نشده است",
      en: "Planned — not yet backed by unit tests",
    },
    aboutTitle: { fa: "راهنمای این استاندارد", en: "About this Standard" },
    fullName: { fa: "نام کامل نهاد / سامانه", en: "Full Name" },
    region: { fa: "کشور / حوزه", en: "Country / Region" },
    whatIsIt: { fa: "این استاندارد چیست؟", en: "What is this standard?" },
    howToRead: { fa: "نحوه خواندن کدها", en: "How to read its codes" },
    examples: {
      fa: "مثال‌های صنعتی و نیروگاهی",
      en: "Industrial & Power-Plant Examples",
    },
    loadingGuide: {
      fa: "در حال بارگذاری راهنمای استاندارد...",
      en: "Loading standard guide...",
    },
    close: { fa: "بستن", en: "Close" },
  },
  commandPalette: {
    title: { fa: "فرمان‌بر هوشمند METRA", en: "METRA Command Palette" },
    inputPlaceholder: {
      fa: "نام ماژول، استاندارد، ثابت فیزیکی یا تغییر سبک بصری را بنویسید...",
      en: "Type module, standard, constant, or style command...",
    },
    inputPlaceholderShort: {
      fa: "جستجوی ماژول، استاندارد یا دستور...",
      en: "Search modules, standards...",
    },
    noResults: { fa: "نتیجه‌ای یافت نشد", en: "No matching commands or entries" },
    noResultsHint: {
      fa: "عبارت دیگری امتحان کنید (مثلاً 25 bar to psi، NIST، کلوین یا CAD).",
      en: "Try another query such as 25 bar to psi, NIST, Kelvin, or CAD.",
    },
    kinds: {
      module: { fa: "ماژول", en: "Module" },
      tool: { fa: "ابزار", en: "Tool" },
      standard: { fa: "استاندارد", en: "Standard" },
      constant: { fa: "ثابت", en: "Constant" },
      dataset: { fa: "دیتاست", en: "Dataset" },
      action: { fa: "فرمان", en: "Action" },
    },
    hints: {
      fa: "کلیدهای ↑↓ برای انتخاب • Enter برای اجرا • Esc برای بستن",
      en: "Arrow keys to navigate • Enter to run • Esc to close",
    },
  },
  comparison: {
    title: { fa: "مقایسه جانبی (Diff Mode)", en: "Side-by-Side Comparison" },
    subtitle: {
      fa: "مقایسه هم‌زمان تا ۳ ردیف با برجسته‌سازی اختلاف‌ها",
      en: "Compare up to 3 items side by side with difference highlights",
    },
    emptyTitle: { fa: "سینی مقایسه خالی است", en: "Comparison tray is empty" },
    emptyHint: {
      fa: "از ستون مقایسه در جداول مهندسی تا ۳ ردیف انتخاب کنید.",
      en: "Select up to 3 rows from any engineering table to compare properties.",
    },
    diffOnly: { fa: "نمایش فقط تفاوت‌ها", en: "Show differences only" },
    propertyColumn: { fa: "مشخصه", en: "Property" },
    clearAll: { fa: "پاک کردن همه", en: "Clear All" },
    removeItem: { fa: "حذف مورد", en: "Remove item" },
    itemsSelected: { fa: "مورد انتخاب‌شده", en: "selected" },
  },
  blueprint: {
    statusLabel: { fa: "وضعیت پیاده‌سازی", en: "Implementation Status" },
    scheduledFor: { fa: "زمان‌بندی‌شده برای فاز", en: "Scheduled for Phase" },
    zeroCouplingNote: {
      fa: "این ماژول به‌صورت کامل در پوشه اختصاصی خود ایزوله شده و هیچ وابستگی مستقیم به سایر ماژول‌ها ندارد.",
      en: "This module is strictly isolated in its own directory with zero cross-module imports.",
    },
    plannedCapabilities: { fa: "قابلیت‌های طراحی‌شده در سند مشخصات", en: "Planned Capabilities" },
    governingStandards: { fa: "استانداردهای مرجع حاکم", en: "Governing Standards" },
  },
  notFound: {
    title: { fa: "مسیر مورد نظر یافت نشد", en: "Route not found" },
    description: {
      fa: "نشانی انتخاب‌شده با هیچ ماژول ثبت‌شده‌ای در رجیستری METRA مطابقت ندارد.",
      en: "The requested hash route does not match any module registered in METRA.",
    },
    back: { fa: "بازگشت به داشبورد", en: "Back to Dashboard" },
  },
  pwa: {
    updateTitle: { fa: "نسخه جدید METRA آماده است", en: "New METRA version ready" },
    updateMessage: {
      fa: "برای دریافت آخرین داده‌های استاندارد و بهبودها صفحه را بازنشانی کنید.",
      en: "Reload to activate the updated offline bundle without losing local projects.",
    },
    reload: { fa: "به‌روزرسانی", en: "Reload" },
    offlineTitle: { fa: "آماده کار تمام‌آفلاین", en: "Ready for offline use" },
    offlineMessage: {
      fa: "تمام فونت‌ها، منابع و پوسته ابزار دقیق در حافظه کش PWA ذخیره شد.",
      en: "All fonts, assets, and core modules are cached locally for offline field work.",
    },
    dismiss: { fa: "بستن", en: "Dismiss" },
  },
  errorBoundary: {
    chunkTitle: {
      fa: "نسخه جدید برنامه منتشر شده است",
      en: "App Update or Module Load Error",
    },
    chunkDescription: {
      fa: "بارگذاری این بخش با خطا مواجه شد (احتمالاً به‌دلیل انتشار نسخه جدید یا قطع موقت اینترنت). برنامه را دوباره بارگذاری کنید تا فایل‌های به‌روز دریافت شوند.",
      en: "This module could not be loaded, likely because a new version was deployed or your connection dropped. Reload the app to fetch the latest files.",
    },
    runtimeTitle: {
      fa: "خطای غیرمنتظره در نمایش برنامه",
      en: "Unexpected Application Error",
    },
    runtimeDescription: {
      fa: "هنگام اجرای این بخش خطایی رخ داد. داده‌های ذخیره‌شده محلی شما در حافظه مرورگر (Dexie) دست‌نخورده باقی مانده است.",
      en: "Something went wrong while rendering this view. Your locally saved data in Dexie remains intact.",
    },
    reload: {
      fa: "بارگذاری مجدد برنامه",
      en: "Reload App",
    },
    resetCache: {
      fa: "پاک‌سازی کش و بارگذاری مجدد",
      en: "Reset Cache & Reload",
    },
    resettingCache: {
      fa: "در حال پاک‌سازی کش...",
      en: "Resetting cache...",
    },
    dismiss: {
      fa: "بستن",
      en: "Dismiss",
    },
    detailsLabel: {
      fa: "جزئیات خطا",
      en: "Error Details",
    },
  },
  footer: {
    architecture: {
      fa: "PWA استاتیک ۱۰۰٪ آفلاین • حافظه محلی Dexie • بدون سرور",
      en: "100% Static Offline-First PWA • Local Dexie Storage • Zero Backend",
    },
    zeroWiki: {
      fa: "تضمین اصالت منابع استاندارد با guard:sources",
      en: "Standards-only data enforced by guard:sources",
    },
  },
};
