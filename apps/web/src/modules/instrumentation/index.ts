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
    standard: "NIST ITS-90 / IEC 60584-1",
    edition: "Monograph 175 / 2013",
    publisher: "NIST",
    clause: "Thermocouples (K, J, T, E, N, S, R, B) & Colors",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60529",
    edition: "2013",
    publisher: "IEC",
    clause: "IP Codes (IP00–IP69K), IK & NEMA 250",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60079 Series",
    edition: "2020 (Ed. 7.0)",
    publisher: "IEC",
    clause: "ATEX / IECEx Hazardous-Area Markings",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISA-5.1 / VGB-B 105 (KKS) / IEC 61508",
    edition: "2009 / 2009 / 2010",
    publisher: "ISA",
    clause: "Instrument Tags, KKS Keys & SIL Levels",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60381-1 / NAMUR NE 43",
    edition: "1982 / 2003",
    publisher: "IEC",
    clause: "Analogue 4–20 mA Loop Scaling & Diagnostics",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-instrumentation",
    kind: "module",
    moduleId: "instrumentation",
    route: "/instrumentation",
    code: "MOD-04",
    order: 40,
    title: {
      fa: "ابزار دقیق، کنترل و اتوماسیون صنعتی",
      en: "Instrumentation, Control & Automation",
    },
    subtitle: {
      fa: "فاز ۴ • 4–20 mA / RTD / ITS-90 / IP / ATEX / ISA-5.1 / KKS",
      en: "Phase 4 • 4–20 mA / RTD / ITS-90 / IP / ATEX / ISA-5.1 / KKS",
    },
    keywords: [
      "4-20 mA",
      "NAMUR",
      "RTD",
      "PT100",
      "PT1000",
      "thermocouple",
      "ITS-90",
      "IP67",
      "IP69K",
      "IK08",
      "NEMA",
      "ATEX",
      "IECEx",
      "ISA-5.1",
      "KKS",
      "SIL",
      "ابزار دقیق",
      "ترموکوپل",
      "کالیبراسیون",
      "ضدانفجار",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-inst-signal",
    kind: "tool",
    moduleId: "instrumentation",
    route: "/instrumentation?tab=signal",
    code: "4-20mA",
    order: 41,
    title: {
      fa: "کالیبراسیون حلقه 4–20 mA و NAMUR NE 43",
      en: "4–20 mA Loop Scaling & NAMUR NE 43",
    },
    subtitle: {
      fa: "خطی / جذرگیری (DP Flow) و بودجه مقاومت حلقه ۲ سیمه",
      en: "Linear / Sqrt (DP flow) & 2-wire loop load budget",
    },
    keywords: ["4-20 mA", "0-10 V", "1-5 V", "NAMUR NE 43", "sqrt", "DP flow", "جذرگیری", "لوپ"],
    standardRef: STANDARDS[5],
  },
  {
    id: "tool-inst-rtd",
    kind: "tool",
    moduleId: "instrumentation",
    route: "/instrumentation?tab=rtd",
    code: "IEC60751",
    order: 42,
    title: {
      fa: "مبدل دقیق RTD (PT100 / PT500 / PT1000)",
      en: "RTD Solver (PT100 / PT500 / PT1000)",
    },
    subtitle: {
      fa: "معادله Callendar–Van Dusen و کلاس‌های تلرانس AA تا C",
      en: "Callendar–Van Dusen & Class AA–C tolerance bands",
    },
    keywords: ["PT100", "PT500", "PT1000", "RTD", "IEC 60751", "Callendar", "مقاومت حرارتی"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-inst-tc",
    kind: "tool",
    moduleId: "instrumentation",
    route: "/instrumentation?tab=tc",
    code: "ITS-90",
    order: 43,
    title: {
      fa: "ترموکوپل‌های ITS-90 با جبران‌سازی CJC",
      en: "ITS-90 Thermocouples (8 Types + CJC)",
    },
    subtitle: {
      fa: "تیپ‌های K, J, T, E, N, S, R, B + کد رنگی IEC و ANSI",
      en: "Types K, J, T, E, N, S, R, B + IEC/ANSI wire colors",
    },
    keywords: ["thermocouple", "ITS-90", "CJC", "Type K", "Type J", "ترموکوپل", "جبران‌سازی"],
    standardRef: STANDARDS[1],
  },
  {
    id: "tool-inst-enclosure",
    kind: "tool",
    moduleId: "instrumentation",
    route: "/instrumentation?tab=enclosure",
    code: "IP/ATEX",
    order: 44,
    title: {
      fa: "رمزگشای IP / IK / NEMA 250 و ATEX / IECEx",
      en: "IP / IK / NEMA 250 & ATEX / IECEx Decoder",
    },
    subtitle: {
      fa: "درجه حفاظت IEC 60529 تا IP69K و مناطق ضدانفجار IEC 60079",
      en: "IEC 60529 ingress protection & IEC 60079 hazardous zones",
    },
    keywords: [
      "IP65",
      "IP67",
      "IP68",
      "IP69K",
      "IK08",
      "NEMA",
      "ATEX",
      "IECEx",
      "Ex db",
      "ضدانفجار",
    ],
    standardRef: STANDARDS[2],
  },
  {
    id: "tool-inst-tags",
    kind: "tool",
    moduleId: "instrumentation",
    route: "/instrumentation?tab=tags",
    code: "ISA/KKS",
    order: 45,
    title: {
      fa: "رمزگشای تگ ISA-5.1، کد KKS و سطوح SIL",
      en: "ISA-5.1 Tags, VGB KKS & IEC 61508 SIL",
    },
    subtitle: {
      fa: "تجزیه تگ لوپ، سیستم‌های نیروگاهی KKS و جداول PFD/RRF",
      en: "Loop tag parser, power-plant KKS keys & SIL PFD/RRF",
    },
    keywords: ["ISA-5.1", "KKS", "SIL", "PFD", "RRF", "PT-101A", "LBA", "نیروگاه"],
    standardRef: STANDARDS[4],
  },
];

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
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!shouldTriggerInstrumentation(query)) {
      return [];
    }
    const mod = await loadQuickInstrumentation();
    return mod.resolveQuickInstrumentationCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
