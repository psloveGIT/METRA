import { dec, type Locale, type SearchEntry } from "@metra/engineering-core";
import { createUnitRegistry, parseAndConvert } from "@metra/engineering-core/converters";
import { UNIT_QUANTITIES } from "@metra/standards-data/unit-converter";

const REGISTRY = createUnitRegistry(UNIT_QUANTITIES);

export function resolveQuickConversionCommand(query: string, _locale: Locale): SearchEntry | null {
  const result = parseAndConvert(query, REGISTRY, { sigFigs: 6, notation: "auto" });
  if (!result) {
    return null;
  }

  const deltaPrefix = result.mode === "delta" ? "Δ" : "";
  const eqSign = dec(result.formatted).equals(result.value) ? "=" : "≈";
  const warningSuffix = result.belowAbsoluteZero ? " (< 0 K)" : "";
  const equationText = `${deltaPrefix}${result.normalizedValue} ${result.fromUnit.symbol} ${eqSign} ${deltaPrefix}${result.formatted} ${result.toUnit.symbol}${warningSuffix}`;

  const params = new URLSearchParams({
    q: result.quantity.id,
    from: result.fromUnit.id,
    to: result.toUnit.id,
    v: result.normalizedValue,
  });
  if (result.mode === "delta") {
    params.set("mode", "delta");
  }

  const belowZeroFa = result.belowAbsoluteZero ? " • هشدار: کمتر از صفر مطلق" : "";
  const belowZeroEn = result.belowAbsoluteZero ? " • Warning: below 0 K" : "";

  return {
    id: `quick-convert-${result.quantity.id}-${result.fromUnit.id}-${result.toUnit.id}`,
    kind: "tool",
    moduleId: "converter",
    route: `/converter?${params.toString()}`,
    code: "CALC",
    order: -100,
    title: {
      fa: equationText,
      en: equationText,
    },
    titleIsLtr: true,
    subtitle: {
      fa: `${result.quantity.name.fa}${result.mode === "delta" ? " (تفاوت دما ΔT)" : ""}${belowZeroFa} • Enter برای باز کردن در مبدل`,
      en: `${result.quantity.name.en}${result.mode === "delta" ? " (Temperature ΔT)" : ""}${belowZeroEn} • Enter to open in converter`,
    },
    standardRef: result.fromUnit.standardRef ?? result.quantity.standardRef,
  };
}
