import { defineStandardRef } from "../../standards.js";

export const STANDARD_REF = defineStandardRef({
  standard: "IEC 60529 / IEC 62262 / IEC 60079 / ISA-5.1 / VGB-B 105",
  edition: "2013 / 2021 / 2020 / 2009 / 2009",
  publisher: "IEC",
  clause: "Deterministic Code Parsers & Token Decoders",
  notes:
    "Parses IP (up to IP69K), IK (IK00–IK10), ATEX/IECEx markings, ISA-5.1 instrument loop tags, and VGB KKS power-plant codes with Persian/Arabic numeral normalization.",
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
};

export function normalizeCodeDigits(raw: string): string {
  return raw.replace(/[۰-۹٠-٩]/g, (ch) => FA_AR_DIGITS[ch] ?? ch).trim();
}

export interface ParsedIpCode {
  readonly code: string;
  readonly solidDigit: string;
  readonly liquidDigit: string;
  readonly additionalLetter?: string;
  readonly supplementaryLetter?: string;
}

export function parseIpCode(raw: string): ParsedIpCode | null {
  const norm = normalizeCodeDigits(raw).toUpperCase().replace(/\s+/g, "");
  const match = /^IP([0-6X])([0-9X]K?)([A-D])?([HMSW])?$/.exec(norm);
  if (!match) return null;
  const solidDigit = match[1] ?? "X";
  const liquidDigit = match[2] ?? "X";
  if (!["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "9K", "X"].includes(liquidDigit)) {
    return null;
  }
  return {
    code: norm,
    solidDigit,
    liquidDigit,
    additionalLetter: match[3],
    supplementaryLetter: match[4],
  };
}

export interface ParsedIkCode {
  readonly code: string;
  readonly level: number;
}

export function parseIkCode(raw: string): ParsedIkCode | null {
  const norm = normalizeCodeDigits(raw).toUpperCase().replace(/\s+/g, "");
  const match = /^IK(0[0-9]|10)$/.exec(norm);
  if (!match) return null;
  return {
    code: `IK${match[1]}`,
    level: Number(match[1]),
  };
}

export interface AtexConflictWarning {
  readonly code: string;
  readonly message: { readonly en: string; readonly fa: string };
}

export interface ParsedAtexMarking {
  readonly raw: string;
  readonly equipmentGroup?: string;
  readonly category?: string;
  readonly protection?: string;
  readonly gasGroup?: string;
  readonly tempClass?: string;
  readonly dustTempC?: string;
  readonly epl?: string;
  readonly warnings: readonly AtexConflictWarning[];
}

export function parseAtexMarking(raw: string): ParsedAtexMarking | null {
  const norm = normalizeCodeDigits(raw).trim();
  if (!/(?:\bEx\b|\bII\s*[123][GD]\b|\bI\s*M[12]\b)/i.test(norm)) return null;

  const groupMatch = /\b(III|II|I)\b/.exec(norm);
  const catMatch = /\b([123][GD]|M[12])\b/i.exec(norm);
  const protMatch =
    /\bEx\s*(db|dc|de|eb|ec|ia|ib|ic|pxb?|pyb?|pzc?|nA|nC|nR|ma|mb|mc|ob|oc|qb|tb|ta|tc|d|e|m|o|p|q|t)\b/i.exec(
      norm,
    );
  const gasMatch = /\b(IIIC|IIIB|IIIA|IIC|IIB|IIA)\b/i.exec(norm);
  const dustTempMatch = /\bT(\d{2,3})\s*°?\s*C\b/i.exec(norm);
  const tempMatch = /\b(T[1-6])\b(?!\s*°?\s*C)/i.exec(norm);
  const eplMatch = /\b(Ga|Gb|Gc|Da|Db|Dc|Ma|Mb)\b/.exec(norm);

  if (!protMatch && !catMatch) return null;

  const category = catMatch?.[1]?.toUpperCase();
  const protection = protMatch?.[1];
  const gasGroup = gasMatch?.[1]?.toUpperCase();
  const dustTempC = dustTempMatch?.[1] ? `T${dustTempMatch[1]}°C` : undefined;
  const tempClass = tempMatch?.[1]?.toUpperCase();
  const epl = eplMatch?.[1];

  const warnings: AtexConflictWarning[] = [];
  const catIsGas = Boolean(category && /^[123]G$/.test(category));
  const catIsDust = Boolean(category && /^[123]D$/.test(category));
  const eplIsGas = Boolean(epl && /^G[abc]$/.test(epl));
  const eplIsDust = Boolean(epl && /^D[abc]$/.test(epl));
  const groupIsGas = Boolean(gasGroup && /^II[ABC]$/.test(gasGroup));
  const groupIsDust = Boolean(gasGroup && /^III[ABC]$/.test(gasGroup));
  const protIsGasOnly = Boolean(
    protection && /^(?:d[bc]?|de|e[bc]?|n[acr]|o[bc]?|qb?)$/i.test(protection),
  );
  const protIsDustOnly = Boolean(protection && /^t[abc]?$/i.test(protection));

  if ((catIsGas && eplIsDust) || (catIsDust && eplIsGas)) {
    warnings.push({
      code: "category-epl-mismatch",
      message: {
        en: `Category ${category} conflicts with EPL ${epl} (gas vs. dust atmosphere).`,
        fa: `دسته‌بندی ${category} با سطح EPL ${epl} ناسازگار است (اختلاط گاز و غبار).`,
      },
    });
  }
  if (((catIsGas || eplIsGas) && groupIsDust) || ((catIsDust || eplIsDust) && groupIsGas)) {
    warnings.push({
      code: "atmosphere-group-mismatch",
      message: {
        en: `Subdivision ${gasGroup} does not match the declared ${catIsGas || eplIsGas ? "gas" : "dust"} atmosphere.`,
        fa: `گروه ${gasGroup} با اتمسفر اعلام‌شده (${catIsGas || eplIsGas ? "گاز" : "غبار"}) مطابقت ندارد.`,
      },
    });
  }
  if (((catIsGas || eplIsGas) && protIsDustOnly) || ((catIsDust || eplIsDust) && protIsGasOnly)) {
    warnings.push({
      code: "protection-medium-mismatch",
      message: {
        en: `Protection Ex ${protection} conflicts with ${catIsGas || eplIsGas ? "gas" : "dust"} category/EPL.`,
        fa: `روش حفاظت Ex ${protection} با دسته‌بندی ${catIsGas || eplIsGas ? "گازی" : "غبار"} ناسازگار است.`,
      },
    });
  }
  if ((groupIsGas && protIsDustOnly) || (groupIsDust && protIsGasOnly)) {
    warnings.push({
      code: "protection-group-mismatch",
      message: {
        en: `Protection Ex ${protection} cannot be paired with group ${gasGroup}.`,
        fa: `روش حفاظت Ex ${protection} برای گروه ${gasGroup} مجاز نیست.`,
      },
    });
  }
  if ((catIsDust || eplIsDust || groupIsDust) && tempClass && !dustTempC) {
    warnings.push({
      code: "dust-temp-class",
      message: {
        en: `Group III dust marking uses explicit max surface temperature (e.g. T135°C) instead of gas class ${tempClass}.`,
        fa: `در تجهیزات غبار گروه III به جای کلاس گازی ${tempClass} باید دمای حداکثر سطح (مثل T135°C) درج شود.`,
      },
    });
  }
  if (tempClass && dustTempC) {
    warnings.push({
      code: "temp-rating-conflict",
      message: {
        en: `Mixed gas T-class (${tempClass}) and dust surface temperature (${dustTempC}) in a single marking.`,
        fa: `درج همزمان کلاس دمایی گاز (${tempClass}) و دمای سطح غبار (${dustTempC}) در یک کد مجاز نیست.`,
      },
    });
  }

  return {
    raw: norm,
    equipmentGroup: groupMatch?.[1]?.toUpperCase(),
    category,
    protection,
    gasGroup,
    tempClass,
    dustTempC,
    epl,
    warnings,
  };
}

export interface ParsedIsa51Tag {
  readonly raw: string;
  readonly letters: string;
  readonly firstLetter: string;
  readonly modifierLetter?: string;
  readonly succeedingLetters: readonly string[];
  readonly loopNumber: string;
  readonly suffix?: string;
}

const FIRST_MODIFIERS = new Set(["D", "F", "J", "K", "Q"]);
const SAFETY_FOLLOWERS = new Set(["V", "E", "Y"]);

export function parseIsa51Tag(raw: string): ParsedIsa51Tag | null {
  const norm = normalizeCodeDigits(raw).toUpperCase().replace(/\s+/g, "");
  const match = /^([A-Z]{2,5})-?(\d{1,5})([A-Z]{0,2})$/.exec(norm);
  if (!match) return null;
  const letters = match[1] ?? "";
  const loopNumber = match[2] ?? "";
  const suffix = match[3] || undefined;

  const firstLetter = letters[0] ?? "";
  let restStart = 1;
  let modifierLetter: string | undefined;
  const second = letters[1];
  const third = letters[2];
  if (letters.length >= 3 && second) {
    if (FIRST_MODIFIERS.has(second) || (second === "S" && third && SAFETY_FOLLOWERS.has(third))) {
      modifierLetter = second;
      restStart = 2;
    }
  }
  const succeedingLetters = letters.slice(restStart).split("");

  return {
    raw: norm,
    letters,
    firstLetter,
    modifierLetter,
    succeedingLetters,
    loopNumber,
    suffix,
  };
}

export function resolveIsaSucceedingRole(
  letter: string,
  index: number,
  succeedingLetters: readonly string[],
): "output" | "readout" | "modifier" {
  const ch = letter.toUpperCase();
  if (ch === "L") {
    const lCount = succeedingLetters.filter((c) => c.toUpperCase() === "L").length;
    return index > 0 || lCount > 1 ? "modifier" : "readout";
  }
  if (ch === "H" || ch === "M") {
    return "modifier";
  }
  return "output";
}

export interface ParsedKksCode {
  readonly raw: string;
  readonly unitPrefix: string;
  readonly systemKey: string;
  readonly systemNum: string;
  readonly equipmentKey: string;
  readonly equipmentNum: string;
}

export function parseKksCode(raw: string): ParsedKksCode | null {
  const norm = normalizeCodeDigits(raw)
    .toUpperCase()
    .replace(/[\s-]+/g, "");
  // Standard function-key KKS: e.g. 10LBA10AA001 or LBA10AA001
  const match = /^(\d{0,2})([A-Z]{3})(\d{2})([A-Z]{2})(\d{3}[A-Z]?)$/.exec(norm);
  if (!match) return null;
  return {
    raw: norm,
    unitPrefix: match[1] ?? "",
    systemKey: match[2] ?? "",
    systemNum: match[3] ?? "",
    equipmentKey: match[4] ?? "",
    equipmentNum: match[5] ?? "",
  };
}
