import type { MetraModuleManifest } from "@core/registry/types";
import type { Locale, SearchEntry } from "@metra/engineering-core";
import {
  BIPM_SI_9TH,
  NIST_SP_811,
  referenceUnitFactorsDataset,
  siBaseUnitsDataset,
  siDefiningConstantsDataset,
} from "@metra/standards-data";
import { ArrowLeftRight } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [BIPM_SI_9TH, NIST_SP_811] as const;
const QUICK_CONVERT_TRIGGER_RE =
  /^\s*(?:(?:Δ\s*|delta\s+|تفاوت\s+(?:دما\s+)?|اختلاف\s+(?:دما\s+)?)\s*)?[+-−–—]?(?:[0-9۰-۹٠-٩]|[.,٫][0-9۰-۹٠-٩])/i;

let quickConvertModulePromise: Promise<typeof import("./quickConvert")> | null = null;

function loadQuickConvert() {
  if (!quickConvertModulePromise) {
    quickConvertModulePromise = import("./quickConvert");
  }
  return quickConvertModulePromise;
}

function buildSearchEntries(): readonly SearchEntry[] {
  const moduleEntry: SearchEntry = {
    id: "mod-converter",
    kind: "module",
    moduleId: "converter",
    route: "/converter",
    code: "MOD-01",
    order: 10,
    title: { fa: "مبدل جامع واحدها", en: "Universal Unit Converter" },
    subtitle: { fa: "فاز ۱ • BIPM SI & NIST SP 811", en: "Phase 1 • BIPM SI & NIST SP 811" },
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

const SEARCH_ENTRIES = buildSearchEntries();

export const converterModule: MetraModuleManifest = {
  id: "converter",
  code: "MOD-01",
  title: { fa: "مبدل جامع واحدها", en: "Universal Unit Converter" },
  subtitle: {
    fa: "۲۱ کمیت مهندسی با دقت Decimal.js",
    en: "21 engineering quantities via Decimal.js",
  },
  category: "core",
  status: "active",
  phase: 1,
  icon: ArrowLeftRight,
  route: "/converter",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<SearchEntry | null> => {
    if (!QUICK_CONVERT_TRIGGER_RE.test(query)) {
      return null;
    }
    const mod = await loadQuickConvert();
    return mod.resolveQuickConversionCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
