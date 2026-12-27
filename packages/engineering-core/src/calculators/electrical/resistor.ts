import {
  type Decimal,
  type DecimalInput,
  dec,
  formatEngineering,
  tryDec,
} from "../../math/decimal.js";
import { defineStandardRef } from "../../standards.js";
import type { Eia96Entry, ResistorBandColor, ResistorColorId } from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60062",
  edition: "2016",
  publisher: "IEC",
  clause: "4/5-Band Color Codes & 3/4-Digit / R-Notation SMD Markings",
  clauseFa: "کد رنگی ۴ و ۵ نواره و نشانه‌گذاری ۳ و ۴ رقمی SMD",
  notes:
    "Exact resistance color-band decoding, reverse value-to-band encoding, and SMD 3-digit, 4-digit, and R/K/M-notation decoding.",
  notesFa:
    "رمزگشایی دقیق نوارهای رنگی مقاومت، کدگذاری معکوس مقدار به رنگ و رمزگشایی کدهای ۳ رقمی، ۴ رقمی و R/K/M قطعات SMD.",
  verifiedByTest: true,
});

export const EIA96_STANDARD_REF = defineStandardRef({
  standard: "EIA-96",
  edition: "1998",
  publisher: "EIA",
  clause: "1% Precision E96 SMD Resistor 2-Digit + Letter Marking Code",
  clauseFa: "کدگذاری مقاومت‌های دقیق ۱٪ SMD سری E96 (دو رقم + حرف ضریب)",
  notes:
    "Three-character EIA-96 precision SMD resistor code mapping 01–96 base values with Z/Y/R/X/S/A–F decade multipliers.",
  notesFa:
    "سامانه سه‌کاراکتری EIA-96 برای مقاومت‌های دقیق ۱٪ SMD شامل مقادیر پایه 01 تا 96 و حروف ضریب Z تا F.",
  verifiedByTest: true,
});

const FA_AR_DIGITS: Readonly<Record<string, string>> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "٫": ".",
};

function normDigits(raw: string): string {
  return raw.replace(/[۰-۹٠-٩٫]/g, (ch) => FA_AR_DIGITS[ch] ?? ch).trim();
}

export function formatResistanceOhms(ohms: Decimal): string {
  const abs = ohms.abs();
  if (abs.gte("1e9")) {
    return `${formatEngineering(ohms.div("1e9"), { sigFigs: 4, trimTrailingZeros: true })} GΩ`;
  }
  if (abs.gte("1e6")) {
    return `${formatEngineering(ohms.div("1e6"), { sigFigs: 4, trimTrailingZeros: true })} MΩ`;
  }
  if (abs.gte("1e3")) {
    return `${formatEngineering(ohms.div("1e3"), { sigFigs: 4, trimTrailingZeros: true })} kΩ`;
  }
  return `${formatEngineering(ohms, { sigFigs: 4, trimTrailingZeros: true })} Ω`;
}

export interface DecodedColorResistor {
  readonly ok: true;
  readonly ohms: Decimal;
  readonly formatted: string;
  readonly tolerancePct: Decimal;
  readonly minOhms: Decimal;
  readonly maxOhms: Decimal;
  readonly minFormatted: string;
  readonly maxFormatted: string;
}

export function decodeColorResistor(
  bands: readonly ResistorColorId[],
  colorTable: readonly ResistorBandColor[],
): DecodedColorResistor | { readonly ok: false; readonly error: "invalid-band" } {
  const byId = new Map(colorTable.map((c) => [c.id, c]));
  const is5Band = bands.length === 5;
  if (bands.length !== 4 && bands.length !== 5) {
    return { ok: false, error: "invalid-band" };
  }

  const d1 = byId.get(bands[0] ?? "brown")?.digit;
  const d2 = byId.get(bands[1] ?? "black")?.digit;
  const d3 = is5Band ? byId.get(bands[2] ?? "black")?.digit : 0;
  const multStr = byId.get(bands[is5Band ? 3 : 2] ?? "red")?.multiplier;
  const tolStr = byId.get(bands[is5Band ? 4 : 3] ?? "gold")?.tolerancePct;

  if (
    d1 === null ||
    d1 === undefined ||
    d2 === null ||
    d2 === undefined ||
    d3 === null ||
    d3 === undefined ||
    !multStr ||
    !tolStr
  ) {
    return { ok: false, error: "invalid-band" };
  }

  const sig = is5Band ? d1 * 100 + d2 * 10 + d3 : d1 * 10 + d2;
  const ohms = dec(sig).times(dec(multStr));
  const tolPct = dec(tolStr);
  const delta = ohms.times(tolPct.div("100"));
  const minOhms = ohms.minus(delta);
  const maxOhms = ohms.plus(delta);

  return {
    ok: true,
    ohms,
    formatted: formatResistanceOhms(ohms),
    tolerancePct: tolPct,
    minOhms,
    maxOhms,
    minFormatted: formatResistanceOhms(minOhms),
    maxFormatted: formatResistanceOhms(maxOhms),
  };
}

function parseResistanceInput(raw: string): Decimal | null {
  const clean = normDigits(raw)
    .replace(/ω|ohm|ohms/gi, "")
    .replace(/\s+/g, "");
  // Shorthand like 4R7, 2K2, 1M5
  const rkm = /^(\d+)([rRkKmMgG])(\d+)$/.exec(clean);
  if (rkm) {
    const unit = (rkm[2] ?? "R").toUpperCase();
    const mult = unit === "G" ? "1e9" : unit === "M" ? "1e6" : unit === "K" ? "1e3" : "1";
    const num = tryDec(`${rkm[1]}.${rkm[3]}`);
    return num ? num.times(mult) : null;
  }
  const std = /^(\d+(?:\.\d+)?)([rRkKmMgG])?$/.exec(clean);
  if (!std) return null;
  const num = tryDec(std[1] ?? "");
  if (!num) return null;
  const suffix = (std[2] ?? "").toUpperCase();
  const mult = suffix === "G" ? "1e9" : suffix === "M" ? "1e6" : suffix === "K" ? "1e3" : "1";
  return num.times(mult);
}

export function encodeValueToColorBands(
  rawInput: DecimalInput,
  bandCount: 4 | 5,
  colorTable: readonly ResistorBandColor[],
):
  | {
      readonly ok: true;
      readonly bands: readonly ResistorColorId[];
      readonly targetOhms: Decimal;
      readonly encodedFormatted: string;
    }
  | { readonly ok: false; readonly error: "invalid-number" | "out-of-range" } {
  const ohms = parseResistanceInput(String(rawInput));
  if (!ohms || ohms.lte(0)) return { ok: false, error: "invalid-number" };

  const digitCount = bandCount === 5 ? 3 : 2;
  const exp = ohms.e;
  let multPower = exp - (digitCount - 1);
  let scaled = ohms.div(dec(10).pow(multPower)).round();
  if (scaled.gte(dec(10).pow(digitCount))) {
    scaled = scaled.div(10);
    multPower += 1;
  }
  if (multPower < -2 || multPower > 9) {
    return { ok: false, error: "out-of-range" };
  }

  const strDigits = scaled.toFixed(0).padStart(digitCount, "0");
  const digitColor = (d: number): ResistorColorId =>
    colorTable.find((c) => c.digit === d)?.id ?? "black";
  const multTarget = dec(10).pow(multPower);
  const multColor =
    colorTable.find((c) => c.multiplier && dec(c.multiplier).eq(multTarget))?.id ?? "black";

  const bands: ResistorColorId[] =
    bandCount === 5
      ? [
          digitColor(Number(strDigits[0])),
          digitColor(Number(strDigits[1])),
          digitColor(Number(strDigits[2])),
          multColor,
          "brown",
        ]
      : [digitColor(Number(strDigits[0])), digitColor(Number(strDigits[1])), multColor, "gold"];

  const encoded = scaled.times(multTarget);
  return {
    ok: true,
    bands,
    targetOhms: encoded,
    encodedFormatted: formatResistanceOhms(encoded),
  };
}

export const EIA96_MULTIPLIERS: Readonly<Record<string, string>> = Object.freeze({
  Z: "0.001",
  Y: "0.01",
  R: "0.01",
  X: "0.1",
  S: "0.1",
  A: "1",
  B: "10",
  H: "10",
  C: "100",
  D: "1000",
  E: "10000",
  F: "100000",
});

export interface DecodedSmdResistor {
  readonly ok: true;
  readonly scheme: "3-digit" | "4-digit" | "R-notation" | "EIA-96" | "jumper";
  readonly ohms: Decimal;
  readonly formatted: string;
  readonly toleranceLabel: string;
}

export function decodeSmdResistor(
  rawCode: string,
  eia96Table: readonly Eia96Entry[],
): DecodedSmdResistor | { readonly ok: false; readonly error: "invalid-code" } {
  const code = normDigits(rawCode).toUpperCase().replace(/\s+/g, "");
  if (!code) return { ok: false, error: "invalid-code" };

  if (code === "0" || code === "00" || code === "000" || code === "0000") {
    return {
      ok: true,
      scheme: "jumper",
      ohms: dec("0"),
      formatted: "0 Ω (Jumper)",
      toleranceLabel: "Zero-Ohm Link",
    };
  }

  // R / K / M notation: e.g. 4R7, R47, 2K2, 1M5
  const rMatch = /^(\d*)([RKM])(\d+)$/.exec(code);
  if (rMatch) {
    const intPart = rMatch[1] || "0";
    const fracPart = rMatch[3] ?? "0";
    const sym = rMatch[2] ?? "R";
    const mult = sym === "M" ? "1e6" : sym === "K" ? "1e3" : "1";
    const ohms = dec(`${intPart}.${fracPart}`).times(mult);
    return {
      ok: true,
      scheme: "R-notation",
      ohms,
      formatted: formatResistanceOhms(ohms),
      toleranceLabel: "±1% / ±5%",
    };
  }

  // EIA-96: 2 digits (01..96) + multiplier letter (Z,Y,R,X,S,A,B,H,C,D,E,F)
  const eiaMatch = /^(\d{2})([ZYRXSABHCDEF])$/.exec(code);
  if (eiaMatch) {
    const entry = eia96Table.find((e) => e.code === eiaMatch[1]);
    const mult = EIA96_MULTIPLIERS[eiaMatch[2] ?? ""];
    if (!entry || !mult) return { ok: false, error: "invalid-code" };
    const ohms = dec(entry.value).times(mult);
    return {
      ok: true,
      scheme: "EIA-96",
      ohms,
      formatted: formatResistanceOhms(ohms),
      toleranceLabel: "±1%",
    };
  }

  // 3-digit standard: e.g. 472 -> 47 * 10^2 = 4.7 kΩ
  if (/^\d{3}$/.test(code)) {
    const sig = Number(code.slice(0, 2));
    const exp = Number(code[2]);
    const ohms = dec(sig).times(dec(10).pow(exp));
    return {
      ok: true,
      scheme: "3-digit",
      ohms,
      formatted: formatResistanceOhms(ohms),
      toleranceLabel: "±5%",
    };
  }

  // 4-digit precision: e.g. 4701 -> 470 * 10^1 = 4.7 kΩ
  if (/^\d{4}$/.test(code)) {
    const sig = Number(code.slice(0, 3));
    const exp = Number(code[3]);
    const ohms = dec(sig).times(dec(10).pow(exp));
    return {
      ok: true,
      scheme: "4-digit",
      ohms,
      formatted: formatResistanceOhms(ohms),
      toleranceLabel: "±1%",
    };
  }

  return { ok: false, error: "invalid-code" };
}
