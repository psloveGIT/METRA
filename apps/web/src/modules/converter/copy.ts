import type { BilingualText } from "@metra/engineering-core";
import type { QuantityGroup } from "@metra/engineering-core/converters";

export type QuantityGroupFilter = "all" | QuantityGroup;

export const CONVERTER_COPY = {
  title: {
    fa: "مبدل جامع واحدها",
    en: "Universal Unit Converter",
  },
  subtitle: {
    fa: "تبدیل دقیق ۲۱ کمیت مهندسی با موتور Decimal.js (دقت ۴۰ رقم) و منابع معتبر BIPM SI / NIST SP 811 / CODATA 2022",
    en: "Exact 21-quantity engineering unit conversion powered by 40-digit Decimal.js and verified BIPM SI / NIST SP 811 / CODATA 2022 factors",
  },
  liveStatus: {
    fa: "موتور Decimal.js آماده",
    en: "Decimal.js Engine Active",
  },
  quantitySelectorTitle: {
    fa: "انتخاب کمیت مهندسی",
    en: "Engineering Quantities",
  },
  quantitySelectorSubtitle: {
    fa: "۲۱ کمیت در ۵ گروه تخصصی",
    en: "21 quantities across 5 groups",
  },
  quantityFilterPlaceholder: {
    fa: "جستجوی کمیت یا یکا (مثلاً bar، دما، flow)...",
    en: "Search quantity or unit (e.g. bar, temp, flow)...",
  },
  quantityQuickLabel: {
    fa: "کمیت مهندسی",
    en: "Quantity",
  },
  noQuantitiesFound: {
    fa: "کمیتی با این عبارت یافت نشد.",
    en: "No matching quantities found.",
  },
  unitsCountSuffix: {
    fa: "یکا",
    en: "units",
  },
  groups: {
    all: { fa: "همه", en: "All" },
    general: { fa: "عمومی", en: "General" },
    mechanical: { fa: "مکانیک", en: "Mechanical" },
    fluid: { fa: "سیالات", en: "Fluid" },
    thermal: { fa: "حرارت", en: "Thermal" },
    kinematics: { fa: "حرکت‌شناسی", en: "Kinematics" },
  } satisfies Record<QuantityGroupFilter, BilingualText>,
  inputLabel: {
    fa: "مقدار ورودی",
    en: "Input Value",
  },
  fromUnitAria: {
    fa: "یکای مبدأ",
    en: "Source Unit",
  },
  targetUnitLabel: {
    fa: "یکای مقصد",
    en: "Target Unit",
  },
  swapUnits: {
    fa: "جابه‌جایی یکاها",
    en: "Swap units",
  },
  resultLabel: {
    fa: "نتیجه تبدیل",
    en: "Converted Result",
  },
  formulaLabel: {
    fa: "رابطه دقیق",
    en: "Exact Formula",
  },
  sigFigsLabel: {
    fa: "ارقام بامعنی",
    en: "Significant Figures",
  },
  sigFigsFull: {
    fa: "کامل",
    en: "Full",
  },
  notationLabel: {
    fa: "قالب نمایش",
    en: "Notation",
  },
  notation: {
    auto: { fa: "خودکار", en: "Auto" },
    fixed: { fa: "ثابت", en: "Fixed" },
    scientific: { fa: "علمی", en: "Scientific" },
  },
  tempModeLabel: {
    fa: "نوع تبدیل دما",
    en: "Temperature Mode",
  },
  tempModeAbsolute: {
    fa: "دمای مطلق (T)",
    en: "Absolute (T)",
  },
  tempModeDelta: {
    fa: "تفاوت دما (ΔT)",
    en: "Difference (ΔT)",
  },
  invalidInputError: {
    fa: "لطفاً یک مقدار عددی معتبر وارد کنید (ارقام فارسی یا انگلیسی پذیرفته می‌شود).",
    en: "Enter a valid numeric value (Latin or Persian/Arabic digits accepted).",
  },
  belowAbsoluteZeroWarning: {
    fa: "هشدار: مقدار واردشده پایین‌تر از صفر مطلق (0 K) است.",
    en: "Warning: entered temperature is below absolute zero (0 K).",
  },
  copyResult: {
    fa: "کپی",
    en: "Copy",
  },
  copied: {
    fa: "کپی شد",
    en: "Copied",
  },
  saveToHistory: {
    fa: "ذخیره",
    en: "Save",
  },
  savedFeedback: {
    fa: "ذخیره شد",
    en: "Saved",
  },
  matrixTitle: {
    fa: "ماتریس تبدیل هم‌زمان یکاها",
    en: "Live Multi-Unit Conversion Matrix",
  },
  matrixSubtitle: {
    fa: "با تغییر مقدار ورودی، تمام یکاهای این کمیت به‌صورت آنی محاسبه می‌شوند",
    en: "Every unit in the active quantity updates simultaneously as you type",
  },
  matrixColumns: {
    pin: { fa: "سنجاق", en: "Pin" },
    unit: { fa: "نام یکا", en: "Unit" },
    symbol: { fa: "نماد", en: "Symbol" },
    value: { fa: "مقدار", en: "Value" },
    copy: { fa: "کپی", en: "Copy" },
  },
  sourceTag: {
    fa: "مبدأ",
    en: "SRC",
  },
  targetTag: {
    fa: "مقصد",
    en: "DST",
  },
  pinUnit: {
    fa: "سنجاق کردن یکا",
    en: "Pin unit",
  },
  unpinUnit: {
    fa: "برداشتن سنجاق",
    en: "Unpin unit",
  },
  setTargetUnit: {
    fa: "انتخاب به‌عنوان یکای مقصد",
    en: "Set as target unit",
  },
  historyTitle: {
    fa: "تاریخچه تبدیل‌ها (آفلاین)",
    en: "Offline Conversion History",
  },
  historySubtitle: {
    fa: "ذخیره‌شده در حافظه محلی Dexie",
    en: "Persisted locally in Dexie IndexedDB",
  },
  historyEmptyTitle: {
    fa: "هنوز تبدیلی ذخیره نشده است",
    en: "No saved conversions yet",
  },
  historyEmptyHint: {
    fa: "برای ثبت تبدیل فعلی دکمه ذخیره را بزنید یا کلید Enter را بفشارید.",
    en: "Click Save or press Enter to record the current conversion.",
  },
  clearHistory: {
    fa: "پاک‌سازی",
    en: "Clear All",
  },
  restoreHistoryItem: {
    fa: "بازیابی تبدیل",
    en: "Restore conversion",
  },
  deleteHistoryItem: {
    fa: "حذف مورد",
    en: "Delete item",
  },
  quickTip: {
    fa: "میانبر سریع: از Ctrl+K برای تبدیل مستقیم عباراتی مانند 25 bar to psi یا ۵۰ اینچ به میلی‌متر استفاده کنید.",
    en: "Quick tip: press Ctrl+K to evaluate expressions such as 25 bar to psi or 100 C to F instantly.",
  },
} as const;

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when Clipboard API is restricted
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
