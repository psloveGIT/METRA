import type { AnyStandardReference, SearchEntry } from "@metra/engineering-core";
import {
  NIST_SP_811,
  referenceUnitFactorsDataset,
  siBaseUnitsDataset,
  siDefiningConstantsDataset,
} from "@metra/standards-data";

export function buildSearchEntries(
  _standards?: readonly AnyStandardReference[],
): readonly SearchEntry[] {
  const moduleEntry: SearchEntry = {
    id: "mod-converter",
    kind: "module",
    moduleId: "converter",
    route: "/converter",
    code: "MOD-01",
    order: 10,
    title: { fa: "مبدل جامع واحدها", en: "Universal Unit Converter" },
    subtitle: { fa: "BIPM SI & NIST SP 811", en: "BIPM SI & NIST SP 811" },
    keywords: ["unit", "converter", "تبدیل واحد", "فشار", "دما", "bar", "psi", "pascal"],
    standardRef: NIST_SP_811,
  };

  const constantEntries: SearchEntry[] = siDefiningConstantsDataset.records.map((c, idx) => ({
    id: `search-const-${c.id}`,
    kind: "constant",
    moduleId: "converter",
    route: "/",
    code: c.symbol,
    order: 200 + idx,
    title: c.name,
    subtitle: {
      fa: `${c.value} ${c.unit}`,
      en: `${c.value} ${c.unit}`,
    },
    subtitleIsLtr: true,
    keywords: [c.symbol, c.value, c.unit, "SI", "CODATA"],
    standardRef: c.standardRef,
  }));

  const baseUnitEntries: SearchEntry[] = siBaseUnitsDataset.records.map((u, idx) => ({
    id: `search-unit-${u.id}`,
    kind: "standard",
    moduleId: "converter",
    route: "/",
    code: u.symbol,
    order: 240 + idx,
    title: u.quantity,
    subtitle: u.name,
    keywords: [u.symbol, u.dimension, u.definingConstant, "SI", "BIPM"],
    standardRef: u.standardRef,
  }));

  const factorEntries: SearchEntry[] = referenceUnitFactorsDataset.records.map((f, idx) => ({
    id: `search-factor-${f.id}`,
    kind: "dataset",
    moduleId: "converter",
    route: "/",
    code: `${f.fromSymbol}→${f.toSymbol}`,
    order: 280 + idx,
    title: f.fromName,
    subtitle: {
      fa: `1 ${f.fromSymbol} = ${f.factor} ${f.toSymbol}`,
      en: `1 ${f.fromSymbol} = ${f.factor} ${f.toSymbol}`,
    },
    subtitleIsLtr: true,
    keywords: [f.fromSymbol, f.toSymbol, f.factor, "NIST"],
    standardRef: f.standardRef,
  }));

  return [moduleEntry, ...constantEntries, ...baseUnitEntries, ...factorEntries];
}
