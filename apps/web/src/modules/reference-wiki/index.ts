import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { BookOpen } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "ISO/IEC Directives, Part 2",
    edition: "9th Ed. (2021)",
    publisher: "ISO",
    clause: "Standards Encyclopedia (35 Bodies) & Engineering Glossary",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME Y14.5 / ISO 1101",
    edition: "2018 / 2017",
    publisher: "ASME",
    clause: "14 GD&T Characteristics & Material Modifiers",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "AWS D1.1 / A5.1 / A5.5 / ISO 2553",
    edition: "2020 / 2012 / 2014 / 2019",
    publisher: "AWS",
    clause: "Welding Symbols & Covered Electrode Classifications",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 9712 / ASME BPVC Sec. V",
    edition: "2022 / 2023",
    publisher: "ISO",
    clause: "NDT Methods (VT, PT, MT, UT, RT, ET) & Levels 1–3",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 261 / ISO 273 / ASME B1.1",
    edition: "1998 / 1979 / 2019",
    publisher: "ISO",
    clause: "Tap Drill Sizes & Fastener Clearance Holes",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-reference-wiki",
    kind: "module",
    moduleId: "reference-wiki",
    route: "/reference-wiki",
    code: "MOD-07",
    order: 70,
    title: { fa: "دانشنامه مرجع کارگاهی و استانداردها", en: "Workshop Reference Wiki" },
    subtitle: {
      fa: "فاز ۵ • دانشنامه ۳۵ استاندارد / GD&T / جوشکاری / NDT / قلاویز",
      en: "Phase 5 • 35 Standards Guide / GD&T / Welding / NDT / Tap Drills",
    },
    keywords: [
      "gdt",
      "welding",
      "ndt",
      "asme y14.5",
      "aws",
      "e7018",
      "iso 9712",
      "tap drill",
      "glossary",
      "encyclopedia",
      "جوشکاری",
      "تلرانس هندسی",
      "آزمون غیرمخرب",
      "استاندارد",
      "واژه‌نامه",
      "قلاویز",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-wiki-encyclopedia",
    kind: "tool",
    moduleId: "reference-wiki",
    route: "/reference-wiki?tab=encyclopedia",
    code: "STD-35",
    order: 71,
    title: {
      fa: "دانشنامه ۳۵ نهاد استاندارد و واژه‌نامه ۳۶ اصطلاح",
      en: "Standards Encyclopedia (35) & Glossary (36)",
    },
    subtitle: {
      fa: "ASTM, ASME, API, TEMA, DIN, ISO, IEC, ISIRI, IPS, VGB KKS",
      en: "Plain-language bilingual guide to 35 standards bodies & terms",
    },
    keywords: ["TEMA", "ASTM", "API", "ISIRI", "glossary", "PWHT", "MTC", "واژه‌نامه"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-wiki-welding",
    kind: "tool",
    moduleId: "reference-wiki",
    route: "/reference-wiki?tab=welding",
    code: "AWS/ISO",
    order: 72,
    title: {
      fa: "علائم جوشکاری و رمزگشای الکترود AWS",
      en: "Welding Symbols & AWS Electrode Decoder",
    },
    subtitle: {
      fa: "AWS A2.4 در برابر ISO 2553 + رمزگشای E6010 / E7018-1 / E9018-B3",
      en: "AWS A2.4 vs ISO 2553 + E6010 / E7018-1 / E9018-B3 decoder",
    },
    keywords: ["E7018", "E6010", "E9018", "welding", "AWS D1.1", "ISO 2553", "جوشکاری"],
    standardRef: STANDARDS[2],
  },
  {
    id: "tool-wiki-gdt",
    kind: "tool",
    moduleId: "reference-wiki",
    route: "/reference-wiki?tab=gdt",
    code: "GD&T",
    order: 73,
    title: {
      fa: "راهنمای تصویری ۱۴ نماد GD&T (SVG)",
      en: "14 GD&T Symbols Visual Cheatsheet (SVG)",
    },
    subtitle: {
      fa: "ASME Y14.5-2018 و ISO 1101 + کادر کنترل مشخصه (FCF)",
      en: "ASME Y14.5-2018 & ISO 1101 + Feature Control Frame anatomy",
    },
    keywords: ["GD&T", "flatness", "runout", "perpendicularity", "MMC", "LMC", "تختی", "لنگی"],
    standardRef: STANDARDS[1],
  },
  {
    id: "tool-wiki-ndt",
    kind: "tool",
    moduleId: "reference-wiki",
    route: "/reference-wiki?tab=ndt",
    code: "ISO9712",
    order: 74,
    title: {
      fa: "مقایسه ۶ روش آزمون غیرمخرب NDT",
      en: "6-Method NDT Comparison Matrix (ISO 9712)",
    },
    subtitle: {
      fa: "VT, PT, MT, UT (PAUT/TOFD), RT, ET و سطوح ۱ تا ۳",
      en: "VT, PT, MT, UT (PAUT/TOFD), RT, ET & Levels 1–3",
    },
    keywords: ["NDT", "ultrasonic", "radiography", "penetrant", "ISO 9712", "آزمون غیرمخرب"],
    standardRef: STANDARDS[3],
  },
  {
    id: "tool-wiki-workshop",
    kind: "tool",
    moduleId: "reference-wiki",
    route: "/reference-wiki?tab=workshop",
    code: "TAP",
    order: 75,
    title: {
      fa: "جدول و محاسبه‌گر مته قلاویز و سوراخ آزاد",
      en: "Tap Drill & Clearance Hole Reference",
    },
    subtitle: {
      fa: 'متریک (M3–M36) و اینچی UNC (#6–1") + محاسبه‌گر درصد رزوه',
      en: 'Metric (M3–M36) & UNC (#6–1") + custom thread-% solver',
    },
    keywords: ["tap drill", "clearance hole", "M10 tap", "مته قلاویز"],
    standardRef: STANDARDS[4],
  },
];

const REFERENCE_WIKI_QUICK_TRIGGER_RE =
  /(?:\be(?:60|70|80|90|100|110|120)[124][0-8](?:(?:-[a-z0-9]+)|h(?:4|8|16)r?|[rm])*\b|\bndt\b|\biso\s*9712\b|\b(?:ultrasonic|radiograph(?:y|ic)|penetrant|magnetic\s+particle|eddy\s+current|paut|tofd)\b|\bgd&t\b|\b(?:straightness|flatness|circularity|cylindricity|perpendicularity|parallelism|angularity|concentricity|symmetry|runout)\b|\bm[\d۰-۹٠-٩]+\s*(?:tap|drill)\b|\bwhat\s+is\s+[a-z0-9/-]+|استاندارد\s+[a-z0-9\u0600-\u06FF/-]+|\bglossary\s+[a-z0-9&/-]+|واژه‌نامه\s+[a-z0-9&/-]+|قلاویز)/i;

let quickRefPromise: Promise<typeof import("./quickReferenceWiki")> | null = null;

function loadQuickRef() {
  if (!quickRefPromise) {
    quickRefPromise = import("./quickReferenceWiki");
  }
  return quickRefPromise;
}

export const referenceWikiModule: MetraModuleManifest = {
  id: "reference-wiki",
  code: "MOD-07",
  title: { fa: "دانشنامه مرجع کارگاهی", en: "Reference Wiki" },
  subtitle: {
    fa: "استانداردها، جوشکاری، GD&T، NDT و قلاویز",
    en: "Standards, welding, GD&T, NDT & tap drills",
  },
  category: "reference",
  status: "active",
  phase: 5,
  icon: BookOpen,
  route: "/reference-wiki",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!REFERENCE_WIKI_QUICK_TRIGGER_RE.test(query.trim())) {
      return [];
    }
    const mod = await loadQuickRef();
    return mod.resolveQuickReferenceWikiCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
