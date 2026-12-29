import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { ArrowLeftRight } from "lucide-react";
import { lazy } from "react";

const BIPM_SI_9TH = defineStandardRef({
  standard: "BIPM SI Brochure",
  edition: "9th Ed. (2019)",
  publisher: "BIPM",
  clause: "Section 2.2.1 & 2.3.1",
  clauseFa: "بخش‌های 2.2.1 و 2.3.1",
  notes: "SI defining constants and seven base units of the International System of Units.",
  notesFa: "ثابت‌های تعریف‌کننده و هفت یکای پایه در دستگاه بین‌المللی یکاها (SI).",
  verifiedByTest: true,
});

const NIST_SP_811 = defineStandardRef({
  standard: "NIST SP 811",
  edition: "2008 Ed.",
  publisher: "NIST",
  clause: "Appendix B.8",
  clauseFa: "پیوست B.8",
  notes: "Guide for the Use of the International System of Units (SI) — exact conversion factors.",
  notesFa: "راهنمای استفاده از دستگاه بین‌المللی یکاها (SI) — ضرایب تبدیل دقیق.",
  verifiedByTest: true,
});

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
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  resolveCommand: async (query: string, locale: Locale): Promise<SearchEntry | null> => {
    if (!QUICK_CONVERT_TRIGGER_RE.test(query)) {
      return null;
    }
    const mod = await loadQuickConvert();
    return mod.resolveQuickConversionCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
