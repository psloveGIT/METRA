import { describe, expect, it } from "vitest";
import { splitBidiSegments } from "./bidi";
import { renderScientificSymbol } from "./symbolFormat";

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
      ["حاوی گاز H₂S", ["H₂S"]],
      [
        "چگالی جیوه 13595.1 kg/m³ و g_n = 9.80665 m/s² (NIST SP 811: 1.333224×10² Pa)",
        ["13595.1 kg/m³", "g_n = 9.80665 m/s² (NIST SP 811: 1.333224×10² Pa)"],
      ],
      ["دما (تفاوت دما ΔT)", ["ΔT"]],
      ["تفاوت دما (ΔT)", ["(ΔT)"]],
      ["مثلاً 100 °C در 0.101325 MPa", ["100 °C", "0.101325 MPa"]],
      ["تا ولتاژ نامی 450/750 V", ["450/750 V"]],
      ["-40 °C", ["-40 °C"]],
      ["خلوص 99.5% و 1.5×10⁻³ m/s", ["99.5%", "1.5×10⁻³ m/s"]],
      [
        "مقدار قراردادی در 0 °C با چگالی جیوه 13595.1 kg/m³ و gₙ = 9.80665 m/s² (معادل 1.333224×10² Pa مطابق NIST SP 811)",
        ["0 °C", "13595.1 kg/m³", "gₙ = 9.80665 m/s²", "1.333224×10² Pa", "NIST SP 811"],
      ],
      [
        "مقدار قراردادی در 0 °C برابر 25.4 × mmHg (معادل 3.386389×10³ Pa مطابق NIST SP 811)",
        ["0 °C", "25.4 × mmHg", "3.386389×10³ Pa", "NIST SP 811"],
      ],
      [
        "مقدار قراردادی دقیق در 4 °C با چگالی آب 1000 kg/m³ و gₙ = 9.80665 m/s²",
        ["4 °C", "1000 kg/m³", "gₙ = 9.80665 m/s²"],
      ],
      [
        "مقدار قراردادی در 4 °C برابر 25.4 × mmH₂O (معادل 2.490889×10² Pa مطابق NIST SP 811)",
        ["4 °C", "25.4 × mmH₂O", "2.490889×10² Pa", "NIST SP 811"],
      ],
      ["NIST SP 811: 3.386389×10³ Pa", ["NIST SP 811: 3.386389×10³ Pa"]],
      [
        "سری SP (Special Publication) شامل راهنماهای کاربردی اندازه‌گیری و سری Monograph شامل...",
        ["SP (Special Publication)", "Monograph"],
      ],
      [
        "مرجع دقیق ضرایب تبدیل واحد (NIST SP 811) و چندجمله‌ای‌های مرجع ترموکوپل (ITS-90 Monograph 175) که...",
        ["(NIST SP 811)", "(ITS-90 Monograph 175)"],
      ],
      [
        "چندجمله‌ای‌های رسمی تبدیل میلی‌ولت به دما برای ترموکوپل‌های نوع K, J, T, E, N, R, S و B",
        ["K, J, T, E, N, R, S", "B"],
      ],
      [
        "بروشور رسمی SI ویرایش نهم (۲۰۱۹) مرجع قطعی نمادها، حروف بزرگ و کوچک یکاها (مثل Pa، kW و m/s) و تعریف دقیق کمیت‌های فیزیکی است.",
        ["SI", "Pa", "kW", "m/s"],
      ],
      ["دقیقاً برابر 1/760 اتمسفر استاندارد", ["1/760"]],
      ["مطابق NIST SP 811 دقیقاً برابر 1.054804×10⁸ ژول", ["NIST SP 811", "1.054804×10⁸"]],
      ["نواحی خطرناک گازی Class I, Division 1 در استاندارد آمریکا", ["Class I, Division 1"]],
      ["خارج از محدوده مجاز (20–68 HRC)", ["(20–68 HRC)"]],
      ["مجموع نباید از 100% بیشتر شود.", ["100%"]],
      ["ASTM A335 P91 — ASTM A335 / A213 (T91)", ["ASTM A335 P91", "ASTM A335 / A213 (T91)"]],
      ["بودجه مقاومت حلقه ۲ سیمه (2-Wire Loop Budget)", ["(2-Wire Loop Budget)"]],
      ["بودجه 2-Wire Loop Budget", ["2-Wire Loop Budget"]],
      ["جدول مرجع دما–مقاومت (α = 0.00385)", ["(α = 0.00385)"]],
      ["ضریب α = 0.00385 و η = 93%", ["α = 0.00385", "η = 93%"]],
      ["رمزگشای کد IP / IK", ["IP / IK"]],
      ["مقایسه IP – NEMA 250", ["IP – NEMA 250"]],
      ["مقایسه IP - NEMA 250", ["IP - NEMA 250"]],
      ["پلاتین-30%Rh / پلاتین-6%Rh", ["30%Rh", "6%Rh"]],
      ["Cu R₂₀ (Ω/km)", ["Cu R₂₀ (Ω/km)"]],
      ["R₂₀ (Ω/km)", ["R₂₀ (Ω/km)"]],
      ["11h (330° تأخر / +30° تقدم)", ["11h", "330°", "+30°"]],
      ["0h (0° هم‌فاز)", ["0h", "0°"]],
      ["کشش (ksi / MPa)", ["(ksi / MPa)"]],
      ["ضریب R_f (m²·K/W)", ["R_f (m²·K/W)"]],
      ["ضریب R_f (h·ft²·°F/BTU)", ["R_f (h·ft²·°F/BTU)"]],
      ["آب دریا (< 50 °C)", ["(< 50 °C)"]],
      ["آب دریا (> 50 °C)", ["(> 50 °C)"]],
      ["گروه ۱ (> 300 kW)", ["(> 300 kW)"]],
      ["حداکثر ≤ 2.3 mm/s", ["≤ 2.3 mm/s"]],
      ["انطباق نشیمنگاه بیرینگ Ø50 H7/g6", ["Ø50 H7/g6"]],
      ["حداقل ضخامت ورق (mm)", ["(mm)"]],
      ["نسخه فاز1", []],
      ["در NPS 12، ضخامت SCH 40S حدود 9.53 mm است.", ["NPS 12", "SCH 40S", "9.53 mm"]],
      ["جریان تقریبی از رابطه I = P / (√3 × V × cosφ) به دست می‌آید.", ["I = P / (√3 × V × cosφ)"]],
      ["راهنمای ارتینگ IEC 60364-5-54", ["IEC 60364-5-54"]],
      [
        "فرمول S = I × √t / k و S = √(I² · t) / k در استاندارد IEC 60364-5-54",
        ["S = I × √t / k", "S = √(I² · t) / k", "IEC 60364-5-54"],
      ],
      ['قطر داخلی از NPS 2-1/2" Sch 40 بارگذاری شد.', ['NPS 2-1/2" Sch 40']],
      ["افت موضعی (ΣK، اختیاری)", ["ΣK"]],
      ["1xxx زرد (۳۰)", ["1xxx"]],
      ["چندرشته‌ای · Rev. 0 · IFA", ["Rev. 0 · IFA"]],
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

  it("renders PREN_W with a true W subscript without raw underscore", () => {
    const rendered = renderScientificSymbol("PREN_W (با تنگستن)");
    expect(Array.isArray(rendered)).toBe(true);
    const json = JSON.stringify(rendered);
    expect(json).toContain('"PREN"');
    expect(json).toContain('"type":"sub"');
    expect(json).toContain('"children":"W"');
  });
});
