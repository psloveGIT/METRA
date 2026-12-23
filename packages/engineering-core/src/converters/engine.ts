import {
  type Decimal,
  type DecimalInput,
  dec,
  EngineeringDecimal,
  formatEngineering,
} from "../math/decimal.js";
import { defineStandardRef } from "../standards.js";
import type {
  ConversionMode,
  ConversionResult,
  ConvertOptions,
  FormatConversionOptions,
  MatrixConversionRow,
  QuantityDefinition,
  UnitAliasTarget,
  UnitDefinition,
  UnitFactor,
  UnitRegistry,
} from "./schema.js";

export const STANDARD_REF = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  clause: "Appendix B",
  notes:
    "Deterministic base-pivot unit conversion engine with 40-digit Decimal arithmetic and exact affine temperature handling.",
  verifiedByTest: true,
});

let cachedPi: Decimal | null = null;

export function getPi(): Decimal {
  if (!cachedPi) {
    cachedPi = EngineeringDecimal.acos(-1);
  }
  return cachedPi;
}

function normalizeZero(d: Decimal): Decimal {
  return d.isZero() ? new EngineeringDecimal(0) : d;
}

function piPowInt(factor: UnitFactor): number {
  if (factor.piPow === "1") return 1;
  if (factor.piPow === "-1") return -1;
  return 0;
}

export function evaluateUnitFactor(factor: UnitFactor): Decimal {
  let result = dec(factor.num).div(dec(factor.den ?? "1"));
  const p = piPowInt(factor);
  if (p === 1) {
    result = result.times(getPi());
  } else if (p === -1) {
    result = result.div(getPi());
  }
  return normalizeZero(result);
}

export function normalizeUnitToken(raw: string, lowercase: boolean): string {
  const cleaned = raw
    .replace(/\u200C/g, "")
    .replace(/μ/g, "µ")
    .replace(/[*•]/g, "·")
    .replace(/\^2/g, "²")
    .replace(/\^3/g, "³")
    .replace(/−/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  return lowercase ? cleaned.toLowerCase() : cleaned;
}

const SI_PREFIX_CASE_CHARS = new Set([
  "m",
  "M",
  "n",
  "N",
  "p",
  "P",
  "k",
  "K",
  "g",
  "G",
  "t",
  "T",
  "y",
  "Y",
  "z",
  "Z",
  "e",
  "E",
  "a",
  "A",
  "f",
  "F",
  "c",
  "C",
  "d",
  "D",
]);

const NON_SI_TWO_LETTER = new Set([
  "pa",
  "in",
  "ft",
  "yd",
  "mi",
  "oz",
  "lb",
  "kn",
  "kt",
  "at",
  "ac",
  "ha",
  "cc",
  "ps",
  "cv",
  "ev",
  "hp",
  "tr",
  "rt",
]);

const SI_PREFIXED_SYMBOL_RE =
  /^[mMnNpPkKgGtTyYzZeEaAfFcCdD](?:bar|cal|mol|rad|sr|Pa|pa|Hz|hz|Wh|wh|Wb|wb|lm|lx|Bq|Gy|Sv|kat|St|st|Pas|pas|[mgsLJNWAKCFHTPVΩ](?:$|[·/\-_²³23^()])|m[²³23](?:$|[·/\-_()])|mHg|mhg|mH2O|mh2o|mH₂O|mwc)(?:$|[·/\-_²³23^()])/;

export function isCaseSensitiveSiSymbol(token: string): boolean {
  const t = token.replace(/°/g, "").trim();
  const first = t[0];
  if (t.length < 2 || !first || !SI_PREFIX_CASE_CHARS.has(first)) {
    return false;
  }
  if (t.length === 2 && /^[A-Za-z]{2}$/.test(t)) {
    return !NON_SI_TWO_LETTER.has(t.toLowerCase());
  }
  if (SI_PREFIXED_SYMBOL_RE.test(t)) {
    return true;
  }
  return /[A-Z]/.test(t.slice(1)) && /[a-z]/.test(t);
}

export function hasSiPrefixCaseConflict(rawToken: string, canonicalAlias: string): boolean {
  const rawBase = rawToken.replace(/°/g, "").trim();
  const candBase = canonicalAlias.replace(/°/g, "").trim();
  if (rawBase.length < 2 || candBase.length < 2) {
    return false;
  }
  const rf = rawBase[0];
  const cf = candBase[0];
  if (!rf || !cf || rf === cf || rf.toLowerCase() !== cf.toLowerCase()) {
    return false;
  }
  if (!SI_PREFIX_CASE_CHARS.has(rf)) {
    return false;
  }
  return isCaseSensitiveSiSymbol(candBase) || isCaseSensitiveSiSymbol(rawBase);
}

function registerAlias(
  map: Map<string, UnitAliasTarget[]>,
  key: string,
  target: UnitAliasTarget,
): void {
  if (!key) return;
  const list = map.get(key);
  if (!list) {
    map.set(key, [target]);
    return;
  }
  const exists = list.some(
    (item) =>
      item.quantity.id === target.quantity.id &&
      item.unit.id === target.unit.id &&
      item.canonicalAlias === target.canonicalAlias,
  );
  if (!exists) {
    list.push(target);
  }
}

function expandAliasKeys(raw: string): string[] {
  const keys = new Set<string>();
  const base = raw.trim();
  if (!base) return [];
  keys.add(base);

  const withoutDegree = base.replace(/°/g, "").trim();
  if (withoutDegree) {
    keys.add(withoutDegree);
  }

  const compactOp = base.replace(/\s*([·/()])\s*/g, "$1");
  if (compactOp) {
    keys.add(compactOp);
  }

  const noSpaces = base.replace(/\s+/g, "");
  if (noSpaces) {
    keys.add(noSpaces);
  }

  const noSpacesNoDegree = withoutDegree.replace(/\s+/g, "");
  if (noSpacesNoDegree) {
    keys.add(noSpacesNoDegree);
  }

  return [...keys];
}

export function createUnitRegistry(quantities: readonly QuantityDefinition[]): UnitRegistry {
  const byId = new Map<string, QuantityDefinition>();
  const unitMaps = new Map<string, Map<string, UnitDefinition>>();
  const exactAliases = new Map<string, UnitAliasTarget[]>();
  const lowerAliases = new Map<string, UnitAliasTarget[]>();

  for (let qi = 0; qi < quantities.length; qi++) {
    const qty = quantities[qi];
    if (!qty) continue;
    if (byId.has(qty.id)) {
      throw new RangeError(`Duplicate quantity id registered: ${qty.id}`);
    }
    byId.set(qty.id, qty);

    const uMap = new Map<string, UnitDefinition>();
    for (const unit of qty.units) {
      if (uMap.has(unit.id)) {
        throw new RangeError(`Duplicate unit id "${unit.id}" in quantity "${qty.id}"`);
      }
      uMap.set(unit.id, unit);

      const candidates = [unit.symbol, unit.id, unit.name.en, unit.name.fa, ...unit.aliases];

      for (const candidate of candidates) {
        const exactNorm = normalizeUnitToken(candidate, false);
        const target: UnitAliasTarget = {
          quantity: qty,
          unit,
          quantityIndex: qi,
          canonicalAlias: exactNorm,
        };
        for (const key of expandAliasKeys(exactNorm)) {
          registerAlias(exactAliases, key, target);
        }
        const lowerNorm = normalizeUnitToken(candidate, true);
        for (const key of expandAliasKeys(lowerNorm)) {
          registerAlias(lowerAliases, key, target);
        }
      }
    }
    unitMaps.set(qty.id, uMap);
  }

  const frozenQuantities = Object.freeze([...quantities]);

  return Object.freeze({
    quantities: frozenQuantities,
    getQuantity: (id: string) => byId.get(id),
    getUnit: (quantityId: string, unitId: string) => unitMaps.get(quantityId)?.get(unitId),
    exactAliases,
    lowerAliases,
  });
}

export function formatConversionValue(
  value: DecimalInput,
  options: FormatConversionOptions = {},
): string {
  const sigFigs = options.sigFigs === "full" ? undefined : (options.sigFigs ?? 6);
  const notation = options.notation ?? "auto";

  if (notation === "fixed") {
    if (sigFigs !== undefined) {
      return formatEngineering(value, {
        decimalPlaces: sigFigs,
        notation: "fixed",
        trimTrailingZeros: false,
      });
    }
    return formatEngineering(value, {
      notation: "fixed",
      trimTrailingZeros: true,
    });
  }

  if (notation === "scientific") {
    return formatEngineering(value, {
      sigFigs,
      notation: "scientific",
      trimTrailingZeros: sigFigs === undefined,
    });
  }

  return formatEngineering(value, {
    sigFigs,
    notation: "auto",
  });
}

function findUnitOrThrow(quantity: QuantityDefinition, unitId: string): UnitDefinition {
  const unit = quantity.units.find((u) => u.id === unitId);
  if (!unit) {
    throw new RangeError(`Unknown unit "${unitId}" for quantity "${quantity.id}"`);
  }
  return unit;
}

export function resolveConversionMode(
  quantity: QuantityDefinition,
  requestedMode?: ConversionMode,
): ConversionMode {
  if (quantity.supportsDelta) {
    return requestedMode === "delta" ? "delta" : "absolute";
  }
  return "linear";
}

export function convertUnit(
  value: DecimalInput,
  quantity: QuantityDefinition,
  fromUnitId: string,
  toUnitId: string,
  options: ConvertOptions = {},
): ConversionResult {
  const x = dec(value);
  const fromUnit = findUnitOrThrow(quantity, fromUnitId);
  const toUnit = findUnitOrThrow(quantity, toUnitId);
  const mode = resolveConversionMode(quantity, options.mode);

  let result: Decimal;
  let belowAbsoluteZero = false;

  if (mode === "absolute") {
    const shifted = x.plus(dec(fromUnit.offsetBefore ?? "0"));
    const fromNum = dec(fromUnit.factor.num);
    const fromDen = dec(fromUnit.factor.den ?? "1");
    const baseValue = normalizeZero(shifted.times(fromNum).div(fromDen));
    belowAbsoluteZero = baseValue.isNegative();

    if (fromUnit.id === toUnit.id) {
      result = x;
    } else {
      const toNum = dec(toUnit.factor.num);
      const toDen = dec(toUnit.factor.den ?? "1");
      const scaled =
        fromNum.equals(toNum) && fromDen.equals(toDen)
          ? shifted
          : shifted.times(fromNum).times(toDen).div(fromDen.times(toNum));
      result = normalizeZero(scaled.minus(dec(toUnit.offsetBefore ?? "0")));
    }
  } else if (fromUnit.id === toUnit.id) {
    result = x;
  } else {
    const piDelta = piPowInt(fromUnit.factor) - piPowInt(toUnit.factor);
    const rationalNum = x.times(dec(fromUnit.factor.num)).times(dec(toUnit.factor.den ?? "1"));
    const rationalDen = dec(fromUnit.factor.den ?? "1").times(dec(toUnit.factor.num));
    let raw = rationalNum.div(rationalDen);

    if (piDelta > 0) {
      raw = raw.times(piDelta === 1 ? getPi() : getPi().pow(piDelta));
    } else if (piDelta < 0) {
      raw = raw.div(piDelta === -1 ? getPi() : getPi().pow(-piDelta));
    }
    result = normalizeZero(raw);
  }

  return {
    value: result,
    formatted: formatConversionValue(result, options),
    quantity,
    fromUnit,
    toUnit,
    mode,
    belowAbsoluteZero,
  };
}

export function tryConvertUnit(
  value: DecimalInput,
  quantity: QuantityDefinition,
  fromUnitId: string,
  toUnitId: string,
  options: ConvertOptions = {},
): ConversionResult | null {
  try {
    return convertUnit(value, quantity, fromUnitId, toUnitId, options);
  } catch {
    return null;
  }
}

export function convertToAllUnits(
  value: DecimalInput,
  quantity: QuantityDefinition,
  fromUnitId: string,
  options: ConvertOptions = {},
): readonly MatrixConversionRow[] {
  return quantity.units.map((unit) => {
    const res = convertUnit(value, quantity, fromUnitId, unit.id, options);
    return {
      unit,
      value: res.value,
      formatted: res.formatted,
      isSource: unit.id === fromUnitId,
    };
  });
}

const ABSOLUTE_TEMP_EQUATIONS: Readonly<Record<string, string>> = {
  "C->F": "T(°F) = T(°C) × 9/5 + 32",
  "F->C": "T(°C) = (T(°F) - 32) × 5/9",
  "C->K": "T(K) = T(°C) + 273.15",
  "K->C": "T(°C) = T(K) - 273.15",
  "C->R": "T(°R) = (T(°C) + 273.15) × 9/5",
  "R->C": "T(°C) = T(°R) × 5/9 - 273.15",
  "F->K": "T(K) = (T(°F) + 459.67) × 5/9",
  "K->F": "T(°F) = T(K) × 9/5 - 459.67",
  "F->R": "T(°R) = T(°F) + 459.67",
  "R->F": "T(°F) = T(°R) - 459.67",
  "K->R": "T(°R) = T(K) × 9/5",
  "R->K": "T(K) = T(°R) × 5/9",
};

export function formatConversionEquation(
  quantity: QuantityDefinition,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition,
  mode: ConversionMode,
): string {
  if (fromUnit.id === toUnit.id) {
    return mode === "delta"
      ? `Δ1 ${fromUnit.symbol} = Δ1 ${toUnit.symbol}`
      : `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`;
  }

  if (mode === "absolute") {
    const exactEq = ABSOLUTE_TEMP_EQUATIONS[`${fromUnit.id}->${toUnit.id}`];
    if (exactEq) {
      return exactEq;
    }
  }

  if (mode === "delta") {
    const isFromMetric = fromUnit.id === "C" || fromUnit.id === "K";
    const isToMetric = toUnit.id === "C" || toUnit.id === "K";
    if (isFromMetric === isToMetric) {
      return `Δ(${toUnit.symbol}) = Δ(${fromUnit.symbol})`;
    }
    return isFromMetric
      ? `Δ(${toUnit.symbol}) = Δ(${fromUnit.symbol}) × 9/5`
      : `Δ(${toUnit.symbol}) = Δ(${fromUnit.symbol}) × 5/9`;
  }

  const one = convertUnit("1", quantity, fromUnit.id, toUnit.id, { mode: "linear" }).value;
  const shown = formatEngineering(one, { sigFigs: 10, trimTrailingZeros: true });
  const samePiPower = (fromUnit.factor.piPow ?? "0") === (toUnit.factor.piPow ?? "0");
  const isExact = samePiPower && fromUnit.exact && toUnit.exact && dec(shown).equals(one);
  const op = isExact ? "=" : "≈";
  return `1 ${fromUnit.symbol} ${op} ${shown} ${toUnit.symbol}`;
}
