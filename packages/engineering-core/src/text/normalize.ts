const PERSIAN_DIGIT_BASE = 0x06f0;
const ARABIC_DIGIT_BASE = 0x0660;
const ASCII_ZERO_CODE = 0x30;

const DIACRITICS_AND_TATWEEL_RE = /[\u0640\u064B-\u065F\u0670]/g;
const PERSIAN_OR_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const SEARCH_SEPARATORS_RE = /[\u200C\-/_.,:;()[\]]+/g;
const THOUSANDS_GROUPED_RE = /^[+-]?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const DECIMAL_COMMA_RE = /^[+-]?\d*,\d+(?:[eE][+-]?\d+)?$/;

export function toLatinDigits(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i] ?? "";
    const code = input.charCodeAt(i);
    if (code >= PERSIAN_DIGIT_BASE && code <= PERSIAN_DIGIT_BASE + 9) {
      out += String.fromCharCode(ASCII_ZERO_CODE + (code - PERSIAN_DIGIT_BASE));
    } else if (code >= ARABIC_DIGIT_BASE && code <= ARABIC_DIGIT_BASE + 9) {
      out += String.fromCharCode(ASCII_ZERO_CODE + (code - ARABIC_DIGIT_BASE));
    } else if (ch === "٫") {
      out += ".";
    } else {
      out += ch;
    }
  }
  return out;
}

export function toPersianDigits(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i] ?? "";
    const code = input.charCodeAt(i);
    if (code >= ASCII_ZERO_CODE && code <= ASCII_ZERO_CODE + 9) {
      out += String.fromCharCode(PERSIAN_DIGIT_BASE + (code - ASCII_ZERO_CODE));
    } else {
      out += ch;
    }
  }
  return out;
}

export function normalizeNumericInput(input: string): string {
  const base = toLatinDigits(input)
    .replace(/٬/g, ",")
    .replace(/[_\s]/g, "")
    .replace(/[−–—]/g, "-")
    .trim();

  if (!base.includes(",")) {
    return base;
  }

  if (THOUSANDS_GROUPED_RE.test(base)) {
    return base.replace(/,/g, "");
  }

  if (DECIMAL_COMMA_RE.test(base)) {
    return base.replace(",", ".");
  }

  return base;
}

export function normalizePersian(input: string): string {
  return input
    .replace(/ك/g, "ک")
    .replace(/[يىۍ]/g, "ی")
    .replace(/[ةۀ]/g, "ه")
    .replace(DIACRITICS_AND_TATWEEL_RE, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeForSearch(input: string): string {
  return toLatinDigits(normalizePersian(input))
    .replace(/[آأإ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ی")
    .replace(SEARCH_SEPARATORS_RE, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function compactForSearch(input: string): string {
  return normalizeForSearch(input).replace(/\s+/g, "");
}

export function hasPersianOrArabic(input: string): boolean {
  return PERSIAN_OR_ARABIC_RE.test(input);
}
