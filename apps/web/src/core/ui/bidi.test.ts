import { describe, expect, it } from "vitest";
import { splitBidiSegments } from "./bidi";

function ltrTokens(text: string): string[] {
  return splitBidiSegments(text)
    .filter((seg) => seg.isLtr)
    .map((seg) => seg.text);
}

describe("splitBidiSegments BiDi grouping", () => {
  it("groups slash-separated standard chains and parenthetical codes into single LTR runs", () => {
    const cases: readonly [string, readonly string[]][] = [
      [
        "نمونه داده‌های مرجع BIPM / CODATA / NIST دارای شناسه استاندارد، جستجوی دوزبانه و مقایسه جانبی",
        ["BIPM / CODATA / NIST"],
      ],
      [
        "تبدیل دوطرفه سختی ASTM E140 (HRC / HRB / HBW / HV / UTS)",
        ["ASTM E140 (HRC / HRB / HBW / HV / UTS)"],
      ],
      [
        "محاسبه‌گر دقیق RTD (PT100/PT1000) و ترموکوپل (K/J/T/E/N/R/S/B) همراه با جبران CJC",
        ["RTD (PT100/PT1000)", "(K/J/T/E/N/R/S/B)", "CJC"],
      ],
      ["تضمین اصالت منابع استاندارد با guard:sources", ["guard:sources"]],
      ["آزمایشگر ریاضی دقیق Decimal.js (دقت ۴۰ رقم)", ["Decimal.js"]],
      ["محاسبه‌گر انطباقات و تلرانس‌های ISO 286-1/2 (مانند H7/g6)", ["ISO 286-1/2", "H7/g6"]],
      ["مقیاس‌دهنده دوطرفه 4–20 mA و 0–10 V", ["4–20 mA", "0–10 V"]],
      [
        "ماتریس مقایسه روش‌های آزمون غیرمخرب NDT (VT, PT, MT, UT, RT, ET)",
        ["NDT (VT, PT, MT, UT, RT, ET)"],
      ],
      ["تبدیل دقیق دماهای آفست‌دار (°C / °F / K / °R)", ["(°C / °F / K / °R)"]],
      ["فاز ۲ • ASTM / EN / DIN / JIS", ["ASTM / EN / DIN / JIS"]],
      ["استانداردهای NFPA 70 (NEC) / IEC 60364 و ATEX.", ["NFPA 70 (NEC) / IEC 60364", "ATEX"]],
    ];

    for (const [input, expectedLtr] of cases) {
      const segments = splitBidiSegments(input);
      expect(segments.map((s) => s.text).join("")).toBe(input);
      expect(ltrTokens(input)).toEqual(expectedLtr);
    }
  });

  it("preserves pure Persian prose as a single non-LTR segment", () => {
    expect(splitBidiSegments("فقط متن فارسی")).toEqual([{ text: "فقط متن فارسی", isLtr: false }]);
  });
});
