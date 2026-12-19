import { tryDec } from "../math/decimal.js";
import { defineStandardRef } from "../standards.js";
import { normalizeNumericInput, normalizePersian, toLatinDigits } from "../text/normalize.js";
import { convertUnit, hasSiPrefixCaseConflict, normalizeUnitToken } from "./engine.js";
import type {
  ConversionMode,
  FormatConversionOptions,
  ParsedConversion,
  QuickConversionResult,
  UnitAliasTarget,
  UnitRegistry,
} from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  clause: "Appendix B",
  notes:
    "Bilingual quick-conversion expression parser resolving unit symbols and aliases against registered verified quantities.",
  verifiedByTest: true,
});

const DELTA_PREFIX_RE = /^(?:Δ\s*|delta\s+|تفاوت\s+(?:دما\s+)?|اختلاف\s+(?:دما\s+)?)/i;
const LEADING_NUMBER_RE =
  /^([+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?)\s*(.+)$/;
const ARROW_CONNECTOR_RE = /\s*(?:->|=>|→)\s*/;
const WORD_CONNECTOR_RE = /\s+(?:to|into|as|بر\s+حسب|به)\s+/i;
const IN_CONNECTOR_RE = /\s+in\s+/gi;

interface ScoredCandidate {
  readonly target: UnitAliasTarget;
  readonly score: number;
}

function resolveUnitCandidates(token: string, registry: UnitRegistry): ScoredCandidate[] {
  const exactToken = normalizeUnitToken(token, false);
  const lowerToken = normalizeUnitToken(token, true);
  const exactNoDeg = exactToken.replace(/°/g, "").trim();
  const lowerNoDeg = lowerToken.replace(/°/g, "").trim();
  const exactNoSpace = exactToken.replace(/\s+/g, "");
  const lowerNoSpace = lowerToken.replace(/\s+/g, "");

  const byKey = new Map<string, ScoredCandidate>();
  const addTargets = (
    list: readonly UnitAliasTarget[] | undefined,
    score: number,
    guardSiCase: boolean,
  ) => {
    if (!list) return;
    for (const target of list) {
      if (guardSiCase && hasSiPrefixCaseConflict(exactToken, target.canonicalAlias)) {
        continue;
      }
      const id = `${target.quantity.id}::${target.unit.id}`;
      const prev = byKey.get(id);
      if (!prev || score > prev.score) {
        byKey.set(id, { target, score });
      }
    }
  };

  addTargets(registry.exactAliases.get(exactToken), 2, false);
  addTargets(registry.exactAliases.get(exactNoDeg), 2, false);
  addTargets(registry.exactAliases.get(exactNoSpace), 2, false);

  addTargets(registry.lowerAliases.get(lowerToken), 1, true);
  addTargets(registry.lowerAliases.get(lowerNoDeg), 1, true);
  addTargets(registry.lowerAliases.get(lowerNoSpace), 1, true);

  return [...byKey.values()];
}

function findBestSplitPairs(remainder: string): Array<readonly [string, string]> {
  const pairs: Array<readonly [string, string]> = [];

  const arrowMatch = ARROW_CONNECTOR_RE.exec(remainder);
  if (arrowMatch && arrowMatch.index !== undefined) {
    const left = remainder.slice(0, arrowMatch.index).trim();
    const right = remainder.slice(arrowMatch.index + arrowMatch[0].length).trim();
    if (left && right) {
      pairs.push([left, right]);
      return pairs;
    }
  }

  const wordMatch = WORD_CONNECTOR_RE.exec(remainder);
  if (wordMatch && wordMatch.index !== undefined) {
    const left = remainder.slice(0, wordMatch.index).trim();
    const right = remainder.slice(wordMatch.index + wordMatch[0].length).trim();
    if (left && right) {
      pairs.push([left, right]);
      return pairs;
    }
  }

  IN_CONNECTOR_RE.lastIndex = 0;
  let inMatch = IN_CONNECTOR_RE.exec(remainder);
  while (inMatch !== null) {
    const left = remainder.slice(0, inMatch.index).trim();
    const right = remainder.slice(inMatch.index + inMatch[0].length).trim();
    if (left && right) {
      pairs.push([left, right]);
    }
    inMatch = IN_CONNECTOR_RE.exec(remainder);
  }

  return pairs;
}

export function parseConversionQuery(
  rawQuery: string,
  registry: UnitRegistry,
): ParsedConversion | null {
  const preNormalized = toLatinDigits(normalizePersian(rawQuery))
    .replace(/٬/g, ",")
    .replace(/[−–—]/g, "-")
    .trim();

  if (!preNormalized) {
    return null;
  }

  let hasDeltaPrefix = false;
  let working = preNormalized;
  const deltaMatch = DELTA_PREFIX_RE.exec(working);
  if (deltaMatch) {
    hasDeltaPrefix = true;
    working = working.slice(deltaMatch[0].length).trim();
  }

  const numMatch = LEADING_NUMBER_RE.exec(working);
  if (!numMatch) {
    return null;
  }

  const rawValue = numMatch[1];
  const remainder = numMatch[2]?.trim() ?? "";
  if (!rawValue || !remainder) {
    return null;
  }

  const normalizedValue = normalizeNumericInput(rawValue);
  if (!tryDec(normalizedValue)) {
    return null;
  }

  const splitPairs = findBestSplitPairs(remainder);
  if (splitPairs.length === 0) {
    return null;
  }

  let best: {
    readonly fromTarget: UnitAliasTarget;
    readonly toTarget: UnitAliasTarget;
    readonly score: number;
    readonly distinctUnits: boolean;
  } | null = null;

  for (const [fromRaw, toRaw] of splitPairs) {
    const fromCandidates = resolveUnitCandidates(fromRaw, registry);
    const toCandidates = resolveUnitCandidates(toRaw, registry);
    if (fromCandidates.length === 0 || toCandidates.length === 0) {
      continue;
    }

    for (const fc of fromCandidates) {
      for (const tc of toCandidates) {
        if (fc.target.quantity.id !== tc.target.quantity.id) {
          continue;
        }
        const combinedScore = fc.score + tc.score;
        const distinctUnits = fc.target.unit.id !== tc.target.unit.id;

        const isBetter =
          !best ||
          combinedScore > best.score ||
          (combinedScore === best.score && distinctUnits && !best.distinctUnits) ||
          (combinedScore === best.score &&
            distinctUnits === best.distinctUnits &&
            fc.target.quantityIndex < best.fromTarget.quantityIndex);

        if (isBetter) {
          best = {
            fromTarget: fc.target,
            toTarget: tc.target,
            score: combinedScore,
            distinctUnits,
          };
        }
      }
    }
  }

  if (!best) {
    return null;
  }

  const quantity = best.fromTarget.quantity;
  const mode: ConversionMode = quantity.supportsDelta
    ? hasDeltaPrefix
      ? "delta"
      : "absolute"
    : "linear";

  return {
    rawValue,
    normalizedValue,
    quantity,
    fromUnit: best.fromTarget.unit,
    toUnit: best.toTarget.unit,
    mode,
  };
}

export function parseAndConvert(
  rawQuery: string,
  registry: UnitRegistry,
  options: FormatConversionOptions = {},
): QuickConversionResult | null {
  const parsed = parseConversionQuery(rawQuery, registry);
  if (!parsed) {
    return null;
  }

  const converted = convertUnit(
    parsed.normalizedValue,
    parsed.quantity,
    parsed.fromUnit.id,
    parsed.toUnit.id,
    {
      ...options,
      mode: parsed.mode,
    },
  );

  return {
    ...parsed,
    value: converted.value,
    formatted: converted.formatted,
    belowAbsoluteZero: converted.belowAbsoluteZero,
  };
}
