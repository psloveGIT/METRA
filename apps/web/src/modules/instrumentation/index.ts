import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Gauge } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "IEC 60751",
    edition: "2022 (Ed. 3.0)",
    publisher: "IEC",
    clause: "Section 5.1 & Table 1 (PT100 / PT500 / PT1000)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NIST ITS-90",
    edition: "Monograph 175 (1993)",
    publisher: "NIST",
    clause: "Thermocouples (K, J, T, E, N, S, R, B)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60529",
    edition: "2013",
    publisher: "IEC",
    clause: "IP Codes (IP00–IP69K)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60079 Series",
    edition: "2020 (Ed. 7.0)",
    publisher: "IEC",
    clause: "IECEx Hazardous-Area Markings",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISA-5.1",
    edition: "2022",
    publisher: "ISA",
    clause: "Instrumentation Symbols & Loop Tags",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NAMUR NE 43",
    edition: "2003",
    publisher: "NAMUR",
    clause: "4–20 mA Failure Signal Diagnostics",
    verifiedByTest: true,
  }),
] as const;

const NON_ISA_PREFIX_SET = new Set([
  "ISO",
  "IEC",
  "API",
  "ASME",
  "ASTM",
  "DIN",
  "EN",
  "ISIRI",
  "NFPA",
  "NEMA",
  "MSS",
  "BWG",
  "SWG",
  "SAE",
  "AISI",
  "UNS",
  "IEEE",
  "ANSI",
  "VGB",
  "TEMA",
  "AWS",
  "NACE",
  "SSPC",
  "RAL",
  "GOST",
  "BS",
  "JIS",
  "MOD",
  "ITS",
  "EIA",
  "AWG",
  "ATEX",
]);

const CONVERSION_CONNECTOR_RE = /(?:\b(?:to|in)\b|->|→|به|در)/i;

const INSTRUMENTATION_NON_ISA_TRIGGER_RE =
  /(?:\bpt\s*(?:100|500|1000)\b|\b(?:type|tc)\s*[kjtenrsb]\s*[-+]?[\d۰-۹٠-٩.]+|\bip[0-6x][0-9x]k?[a-d]?[hmsw]?\b|\bik(?:0[0-9]|10)\b|\bex\s*(?:db|dc|de|eb|ec|ia|ib|ic|pxb?|pyb?|pzc?|nA|nC|nR|mb|ma|mc|ob|oc|qb|tb|ta|tc|d|e|m|o|p|q|t)\b|\b\d{1,2}[a-z]{3}\d{2}[a-z]{2}\d{3}\b)/i;

const MA_QUICK_RE = /\b[-+]?[\d۰-۹٠-٩.]+\s*ma\b/i;
const ISA_CANDIDATE_RE = /\b([a-z]{2,4})-(\d{2,5}[a-z]?)\b/i;

function shouldTriggerInstrumentation(query: string): boolean {
  if (INSTRUMENTATION_NON_ISA_TRIGGER_RE.test(query)) return true;
  if (MA_QUICK_RE.test(query) && !CONVERSION_CONNECTOR_RE.test(query)) return true;
  const isaMatch = ISA_CANDIDATE_RE.exec(query);
  if (isaMatch?.[1] && !NON_ISA_PREFIX_SET.has(isaMatch[1].toUpperCase())) return true;
  return false;
}

let quickInstrumentationPromise: Promise<typeof import("./quickInstrumentation")> | null = null;

function loadQuickInstrumentation() {
  if (!quickInstrumentationPromise) {
    quickInstrumentationPromise = import("./quickInstrumentation");
  }
  return quickInstrumentationPromise;
}

export const instrumentationModule: MetraModuleManifest = {
  id: "instrumentation",
  code: "MOD-04",
  title: { fa: "ابزار دقیق و کنترل", en: "Instrumentation & Control" },
  subtitle: {
    fa: "کالیبراسیون 4–20 mA، RTD/TC و رمزگشای ATEX/KKS",
    en: "4–20 mA, RTD/TC solvers & ATEX/KKS decoders",
  },
  category: "discipline",
  status: "active",
  phase: 4,
  icon: Gauge,
  route: "/instrumentation",
  standards: STANDARDS,
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!shouldTriggerInstrumentation(query)) {
      return [];
    }
    const mod = await loadQuickInstrumentation();
    return mod.resolveQuickInstrumentationCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
