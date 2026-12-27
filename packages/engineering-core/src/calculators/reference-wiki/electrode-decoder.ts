import { dec, formatEngineering } from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import { toLatinDigits } from "../../text/normalize.js";
import type { BilingualText } from "../../types.js";

export const STANDARD_REF = defineStandardRef({
  standard: "AWS A5.1 / A5.5",
  edition: "2012 / 2014",
  publisher: "AWS",
  clause: "Carbon & Low-Alloy Steel Covered Electrodes for SMAW",
  clauseFa: "الکترودهای روکش‌دار فولاد کربنی و کم‌آلیاژ برای جوشکاری SMAW",
  notes:
    "Deterministic parser for covered SMAW electrode classifications (E60xx–E120xx) with exact ksi-to-MPa conversion (6.894757293168361 MPa/ksi).",
  notesFa: "رمزگشای قطعی کد الکترودهای SMAW (E60xx تا E120xx) با تبدیل دقیق ksi به MPa.",
  verifiedByTest: true,
});

const AWS_A55_DCEP_ONLY_SUFFIXES: ReadonlySet<string> = new Set([
  "B2",
  "B2L",
  "B3",
  "B3L",
  "B6",
  "B8",
  "B9",
  "B91",
]);

const KSI_TO_MPA = dec("6.894757293168361");

const ELECTRODE_RE =
  /^E(60|70|80|90|100|110|120)([124])([0-8])((?:-[A-Z0-9]+|H(?:4|8|16)R?|R|M)*)$/;

const VALID_POSITION_COATINGS: Readonly<Record<string, ReadonlySet<string>>> = {
  "1": new Set(["0", "1", "2", "3", "4", "5", "6", "8"]),
  "2": new Set(["0", "2", "4", "7", "8"]),
  "4": new Set(["8"]),
};

const COMPACT_SUFFIX_RE = /^([A-Z0-9]*?)(H(?:4|8|16)R?|R|M)$/;

const POSITION_MAP: Readonly<Record<string, BilingualText>> = {
  "1": {
    en: "All positions (Flat, Horizontal, Vertical, Overhead)",
    fa: "همه‌وضعیت (تخت، افقی، عمودی، سقفی)",
  },
  "2": {
    en: "Flat & Horizontal fillets only",
    fa: "فقط وضعیت تخت و گوشه افقی",
  },
  "4": {
    en: "All positions (recommended vertical-down)",
    fa: "همه‌وضعیت (مناسب جوشکاری عمودی رو به پایین)",
  },
};

const COATING_MAP: Readonly<Record<string, { coating: BilingualText; current: string }>> = {
  "0": {
    coating: {
      en: "High-cellulose sodium (deep penetration)",
      fa: "سلولزی سدیم (نفوذ عمیق)",
    },
    current: "DCEP",
  },
  "1": {
    coating: {
      en: "High-cellulose potassium",
      fa: "سلولزی پتاسیم",
    },
    current: "AC / DCEP",
  },
  "2": {
    coating: {
      en: "High-titania sodium (rutile)",
      fa: "تیتانیوم سدیم (روتیلی)",
    },
    current: "AC / DCEN",
  },
  "3": {
    coating: {
      en: "High-titania potassium (light penetration, smooth bead)",
      fa: "تیتانیوم پتاسیم (روتیلی، قوس نرم)",
    },
    current: "AC / DCEP / DCEN",
  },
  "4": {
    coating: {
      en: "Iron powder titania (higher deposition)",
      fa: "پودر آهن تیتانیوم (رسوب بالا)",
    },
    current: "AC / DCEP / DCEN",
  },
  "5": {
    coating: {
      en: "Low-hydrogen sodium",
      fa: "کم‌هیدروژن سدیم (قلیایی)",
    },
    current: "DCEP",
  },
  "6": {
    coating: {
      en: "Low-hydrogen potassium",
      fa: "کم‌هیدروژن پتاسیم (قلیایی)",
    },
    current: "AC / DCEP",
  },
  "7": {
    coating: {
      en: "High iron oxide / iron powder (flat/horizontal)",
      fa: "اکسید آهن / پودر آهن بالا",
    },
    current: "AC / DCEP / DCEN",
  },
  "8": {
    coating: {
      en: "Low-hydrogen potassium with iron powder",
      fa: "کم‌هیدروژن پتاسیم با پودر آهن (قلیایی)",
    },
    current: "AC / DCEP",
  },
};

const SUFFIX_DICT: Readonly<Record<string, BilingualText>> = {
  "1": {
    en: "Improved Charpy impact toughness (-46 °C) & ductility",
    fa: "چقرمگی ضربه شارپی بهبودیافته (-46 °C) و شکل‌پذیری بیشتر",
  },
  A1: {
    en: "0.5% Mo carbon-molybdenum steel (high-temp creep)",
    fa: "فولاد کربن-مولیبدن (0.5% Mo) برای سرویس دمای بالا",
  },
  B2: {
    en: "1.25% Cr – 0.5% Mo creep-resistant alloy (e.g. A335 P11)",
    fa: "آلیاژ مقاوم به خزش 1.25Cr-0.5Mo (مانند A335 P11)",
  },
  B2L: {
    en: "Low-carbon 1.25% Cr – 0.5% Mo (reduced cracking)",
    fa: "نسخه کم‌کربن 1.25Cr-0.5Mo",
  },
  B3: {
    en: "2.25% Cr – 1% Mo creep-resistant alloy (e.g. A335 P22)",
    fa: "آلیاژ مقاوم به خزش 2.25Cr-1Mo (مانند A335 P22)",
  },
  B3L: {
    en: "Low-carbon 2.25% Cr – 1% Mo",
    fa: "نسخه کم‌کربن 2.25Cr-1Mo",
  },
  B9: {
    en: "9% Cr – 1% Mo modified (renamed B91 in AWS A5.5:2014; Grade 91 / A335 P91)",
    fa: "آلیاژ اصلاح‌شده 9Cr-1Mo (در AWS A5.5:2014 به B91 تغییر نام یافت؛ Grade 91 / A335 P91)",
  },
  B91: {
    en: "9% Cr – 1% Mo modified (Grade 91 / A335 P91)",
    fa: "آلیاژ اصلاح‌شده 9Cr-1Mo (مناسب Grade 91 / A335 P91)",
  },
  C1: {
    en: "2.5% Ni low-temperature steel",
    fa: "فولاد نیکل‌دار (2.5% Ni) برای دمای پایین",
  },
  C2: {
    en: "3.25% Ni cryogenic toughness steel",
    fa: "فولاد نیکل‌دار (3.25% Ni) برای دمای برودتی",
  },
  C3: {
    en: "1% Ni general low-temp steel",
    fa: "فولاد نیکل‌دار (1% Ni) دمای پایین",
  },
  M: {
    en: "Moisture-resistant military/high-strength low-hydrogen grade",
    fa: "گرید کم‌هیدروژن مقاوم به رطوبت با استحکام بالا",
  },
  W2: {
    en: "Weathering steel weld metal (Cr-Ni-Cu)",
    fa: "فولاد مقاوم به هوازدگی (Cr-Ni-Cu)",
  },
  H4: {
    en: "Diffusible hydrogen ≤ 4 mL/100 g",
    fa: "هیدروژن قابل نفوذ ≤ 4 mL/100 g",
  },
  H4R: {
    en: "Diffusible hydrogen ≤ 4 mL/100 g + moisture-resistant (R)",
    fa: "هیدروژن قابل نفوذ ≤ 4 mL/100 g و مقاوم به رطوبت (R)",
  },
  H8: {
    en: "Diffusible hydrogen ≤ 8 mL/100 g",
    fa: "هیدروژن قابل نفوذ ≤ 8 mL/100 g",
  },
  H16: {
    en: "Diffusible hydrogen ≤ 16 mL/100 g",
    fa: "هیدروژن قابل نفوذ ≤ 16 mL/100 g",
  },
  R: {
    en: "Moisture-resistant coating designation",
    fa: "پوشش مقاوم به جذب رطوبت",
  },
  G: {
    en: "General alloy composition (per manufacturer datasheet)",
    fa: "ترکیب آلیاژی عمومی (طبق دیتاشیت سازنده)",
  },
};

export interface DecodedElectrodeResult {
  readonly ok: true;
  readonly normalizedCode: string;
  readonly tensileKsi: string;
  readonly tensileMpaFormatted: string;
  readonly positionDigit: string;
  readonly position: BilingualText;
  readonly coatingDigit: string;
  readonly coating: BilingualText;
  readonly currentPolarity: string;
  readonly suffixes: readonly { readonly token: string; readonly meaning: BilingualText }[];
}

export interface DecodedElectrodeFailure {
  readonly ok: false;
  readonly error: "invalid-electrode-code";
}

function parseSuffixTokens(rawSuffix: string): string[] {
  const tokens: string[] = [];
  const normalized = rawSuffix.startsWith("-") ? rawSuffix.slice(1) : rawSuffix;
  if (!normalized) return tokens;

  for (const rawSeg of normalized.split("-")) {
    const seg = rawSeg.trim();
    if (!seg) continue;
    if (SUFFIX_DICT[seg]) {
      tokens.push(seg);
      continue;
    }
    const compact = COMPACT_SUFFIX_RE.exec(seg);
    if (compact) {
      const prefix = compact[1] ?? "";
      const tail = compact[2] ?? "";
      if (prefix.length > 0) {
        tokens.push(prefix);
      }
      if (tail.length > 0) {
        tokens.push(tail);
      }
      continue;
    }
    tokens.push(seg);
  }
  return tokens;
}

export function decodeAwsElectrode(
  rawCode: string,
): DecodedElectrodeResult | DecodedElectrodeFailure {
  const cleaned = toLatinDigits(rawCode).trim().toUpperCase().replace(/\s+/g, "");
  const match = ELECTRODE_RE.exec(cleaned);
  if (!match) {
    return { ok: false, error: "invalid-electrode-code" };
  }

  const ksi = match[1] ?? "70";
  const posDigit = match[2] ?? "1";
  const coatDigit = match[3] ?? "8";
  const rawSuffix = match[4] ?? "";

  if (!VALID_POSITION_COATINGS[posDigit]?.has(coatDigit)) {
    return { ok: false, error: "invalid-electrode-code" };
  }

  const mpa = dec(ksi).times(KSI_TO_MPA);
  const position = POSITION_MAP[posDigit] ?? { en: "Special position", fa: "وضعیت خاص" };

  let coatingInfo = COATING_MAP[coatDigit] ?? {
    coating: { en: "Low-hydrogen / special", fa: "کم‌هیدروژن / خاص" },
    current: "DCEP",
  };
  if (posDigit === "2" && coatDigit === "0") {
    coatingInfo = {
      coating: {
        en: "High iron oxide (flat/horizontal fillets & grooves)",
        fa: "اکسید آهن بالا (مناسب جوش تخت و افقی)",
      },
      current: "AC / DCEP / DCEN",
    };
  } else if (posDigit === "2" && coatDigit === "2") {
    coatingInfo = {
      coating: {
        en: "High iron oxide — single-pass flat/horizontal fillet",
        fa: "اکسید آهن بالا — تک‌پاس تخت و گوشه افقی",
      },
      current: "AC / DCEN",
    };
  }

  const suffixTokens = parseSuffixTokens(rawSuffix);
  const currentPolarity =
    coatDigit === "8" && suffixTokens.some((tok) => AWS_A55_DCEP_ONLY_SUFFIXES.has(tok))
      ? "DCEP"
      : coatingInfo.current;
  const suffixes = suffixTokens.map((token) => ({
    token,
    meaning: SUFFIX_DICT[token] ?? {
      en: `AWS A5.5 supplementary / alloy designator (${token})`,
      fa: `پسوند تکمیلی یا آلیاژی AWS A5.5 (${token})`,
    },
  }));

  return {
    ok: true,
    normalizedCode: cleaned,
    tensileKsi: ksi,
    tensileMpaFormatted: formatEngineering(mpa, { decimalPlaces: 1, trimTrailingZeros: false }),
    positionDigit: posDigit,
    position,
    coatingDigit: coatDigit,
    coating: coatingInfo.coating,
    currentPolarity,
    suffixes,
  };
}
