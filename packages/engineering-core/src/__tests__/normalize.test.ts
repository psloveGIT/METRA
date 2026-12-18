import { describe, expect, it } from "vitest";
import {
  compactForSearch,
  hasPersianOrArabic,
  normalizeForSearch,
  normalizeNumericInput,
  normalizePersian,
  toLatinDigits,
  toPersianDigits,
} from "../text/normalize.js";

describe("Persian/Arabic normalization and digit helpers", () => {
  it("converts Persian and Arabic-Indic digits bidirectionally", () => {
    expect(toLatinDigits("۰۱۲۳۴۵۶۷۸۹ ٠١٢٣٤٥٦٧٨٩ ٫")).toBe("0123456789 0123456789 .");
    expect(toPersianDigits("316L - 25.4")).toBe("۳۱۶L - ۲۵.۴");
    expect(normalizeNumericInput(" ۱٬۲۵۰٫۷۵ ")).toBe("1250.75");
  });

  it("handles decimal commas vs thousands grouping without silently dropping decimals", () => {
    expect(normalizeNumericInput("0,5")).toBe("0.5");
    expect(normalizeNumericInput("0,123")).toBe("0.123");
    expect(normalizeNumericInput("1,250.75")).toBe("1250.75");
    expect(normalizeNumericInput("12٬345٫67")).toBe("12345.67");
    expect(normalizeNumericInput("1,23,4")).toBe("1,23,4");
    expect(normalizeNumericInput("1,2.3")).toBe("1,2.3");
  });

  it("normalizes Arabic kaf/yeh/teh-marbuta and strips diacritics and tatweel", () => {
    expect(normalizePersian("فوـــــلاد زنگ‌نزن كربني و درجة")).toBe("فولاد زنگ‌نزن کربنی و درجه");
    expect(normalizePersian("مُهَندِسِي")).toBe("مهندسی");
  });

  it("folds ZWNJ, separators, and Alef variants for search indexing", () => {
    expect(normalizeForSearch("آهن‌کاری ASTM-A312/TP316L")).toBe("اهن کاری astm a312 tp316l");
    expect(compactForSearch("می‌تواند")).toBe("میتواند");
    expect(compactForSearch("میتواند")).toBe("میتواند");
  });

  it("detects Persian and Arabic script characters reliably", () => {
    expect(hasPersianOrArabic("تنش تسلیم")).toBe(true);
    expect(hasPersianOrArabic("۱۲۳")).toBe(true);
    expect(hasPersianOrArabic("ASME B16.5 Class 300")).toBe(false);
  });
});
