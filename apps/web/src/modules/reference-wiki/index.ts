import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { BookOpen } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "ISO/IEC Directives, Part 2",
    edition: "9th Ed. (2021)",
    publisher: "ISO",
    clause: "Standards Encyclopedia (37 Bodies) & Engineering Glossary",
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
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!REFERENCE_WIKI_QUICK_TRIGGER_RE.test(query.trim())) {
      return [];
    }
    const mod = await loadQuickRef();
    return mod.resolveQuickReferenceWikiCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
