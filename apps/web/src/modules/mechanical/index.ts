import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Cog } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "ASME B36.10M / B36.19M",
    edition: "2022",
    publisher: "ASME",
    clause: "Nominal Pipe Schedules & BWG/SWG",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME B16.5 / B16.9 / B16.20",
    edition: "2020 / 2018 / 2017",
    publisher: "ASME",
    clause: "Flanges, Fittings, Gaskets & MSS SP-97",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 286-1 / ISO 286-2",
    edition: "2010",
    publisher: "ISO",
    clause: "Shaft/Hole Limits & Fits (IT5–IT11)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "Crane TP-410 / IEC 60534-2-1",
    edition: "2018 / 2011",
    publisher: "CRANE",
    clause: "Darcy–Weisbach, Colebrook–White & Cv/Kv",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IAPWS-IF97",
    edition: "2007 (Rev.)",
    publisher: "IAPWS",
    clause: "Region 4 Saturated Steam",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "API 598 / EN 10365 / ISO 898-1",
    edition: "2016 / 2017 / 2013",
    publisher: "API",
    clause: "Valves, Profiles & Fasteners",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-mechanical",
    kind: "module",
    moduleId: "mechanical",
    route: "/mechanical",
    code: "MOD-03",
    order: 30,
    title: {
      fa: "مکانیک، پایپینگ، شیرآلات و سیالات",
      en: "Mechanical, Piping, Valves & Fluids",
    },
    subtitle: {
      fa: "فاز ۳ • ASME B36.10 / B16.5 / ISO 286 / IAPWS-IF97",
      en: "Phase 3 • ASME B36.10 / B16.5 / ISO 286 / IAPWS-IF97",
    },
    keywords: [
      "pipe",
      "schedule",
      "flange",
      "fitting",
      "gasket",
      "valve",
      "API 598",
      "steam",
      "IAPWS",
      "ISO 286",
      "tolerance",
      "IPE",
      "HEA",
      "HEB",
      "UNP",
      "bolt",
      "torque",
      "Darcy",
      "Cv",
      "Kv",
      "BWG",
      "SWG",
      "لوله",
      "فلنج",
      "اتصالات",
      "شیر",
      "بخار",
      "تیرآهن",
      "پیچ",
      "گشتاور",
      "انطباق",
      "هیدرولیک",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-mech-iso286",
    kind: "tool",
    moduleId: "mechanical",
    route: "/mechanical?tab=iso286",
    code: "ISO286",
    order: 31,
    title: {
      fa: "انطباقات و تلرانس‌های ISO 286 با دیاگرام زنده",
      en: "ISO 286 Fits & Tolerances (Live SVG)",
    },
    subtitle: {
      fa: "H7/g6, H7/k6, H7/p6 و ناحیه تلرانس زنده",
      en: "H7/g6, H7/k6, H7/p6 & scaled SVG zone diagram",
    },
    keywords: ["ISO 286", "H7/g6", "H7/p6", "H7/k6", "tolerance", "fit", "انطباق", "تلرانس"],
    standardRef: STANDARDS[2],
  },
  {
    id: "tool-mech-hydraulics",
    kind: "tool",
    moduleId: "mechanical",
    route: "/mechanical?tab=hydraulics",
    code: "HYD",
    order: 32,
    title: {
      fa: "افت فشار پایپینگ و سایزینگ Cv/Kv شیر کنترل",
      en: "Piping Pressure Drop & Valve Cv/Kv",
    },
    subtitle: {
      fa: "Darcy–Weisbach / Colebrook–White و IEC 60534",
      en: "Darcy–Weisbach / Colebrook–White & IEC 60534",
    },
    keywords: ["hydraulics", "Darcy", "Colebrook", "Cv", "Kv", "افت فشار", "هیدرولیک"],
    standardRef: STANDARDS[3],
  },
  {
    id: "tool-mech-steam",
    kind: "tool",
    moduleId: "mechanical",
    route: "/mechanical?tab=steam",
    code: "IF97",
    order: 33,
    title: {
      fa: "جداول بخار اشباع IAPWS-IF97 و شیرهای API",
      en: "IAPWS-IF97 Saturated Steam & API Valves",
    },
    subtitle: {
      fa: "Psat / Tsat دقیق + تست فشار API 598",
      en: "Exact Psat/Tsat + API 598 shell/closure tests",
    },
    keywords: ["steam", "IAPWS", "IF97", "API 598", "API 600", "بخار", "شیرآلات"],
    standardRef: STANDARDS[4],
  },
  {
    id: "tool-mech-fasteners",
    kind: "tool",
    moduleId: "mechanical",
    route: "/mechanical?tab=fasteners",
    code: "TORQ",
    order: 34,
    title: {
      fa: "پیچ‌ها، استادبولت و گشتاور بستن",
      en: "Bolts, Studs & Tightening Torque",
    },
    subtitle: {
      fa: "ISO 898-1 (4.8–12.9) و ASTM A193 B7/B8M",
      en: "ISO 898-1 (4.8–12.9) & ASTM A193 B7/B8M",
    },
    keywords: ["bolt", "torque", "stud", "ISO 898", "B7", "M16", "پیچ", "گشتاور"],
    standardRef: STANDARDS[5],
  },
  {
    id: "tool-mech-profiles",
    kind: "tool",
    moduleId: "mechanical",
    route: "/mechanical?tab=profiles",
    code: "EN10365",
    order: 35,
    title: {
      fa: "پروفیل‌های سازه‌ای EN 10365",
      en: "EN 10365 Structural Steel Profiles",
    },
    subtitle: {
      fa: "IPE, HEA, HEB و UNP با مقایسه و شماتیک مقطع",
      en: "IPE, HEA, HEB & UNP with diff & section SVG",
    },
    keywords: ["IPE", "HEA", "HEB", "UNP", "beam", "profile", "تیرآهن", "پروفیل"],
    standardRef: STANDARDS[5],
  },
];

const MECHANICAL_QUICK_TRIGGER_RE =
  /(?:\bsch(?:edule)?\s*(?:5s|10s|40s|80s|std|xs|xxs|\d{1,3})\b|\bnps\s*[\d/-]+|\bdn\s*\d{2,3}\b|\b(?:class|cl)\s*(?:150|300|600|900|1500)\b|\b(?:ipe|hea|heb|unp)\s*\d{2,3}\b|\b(?:[A-Za-z]{1,2}\d{1,2})\s*\/\s*(?:[a-z]{1,2}\d{1,2})\b|\b(?:bwg|swg)\s*\d{1,2}\b|\bm(?:6|8|10|12|16|20|22|24|27|30|36|42|48)\s+(?:4\.8|8\.8|10\.9|12\.9)\b|\b(?:steam|بخار)\s*[\d۰-۹٠-٩.]+|\bapi\s*(?:598|600|602|608|609)\b|\b(?:weldolet|sockolet|threadolet)\b)/i;

let quickMechanicalPromise: Promise<typeof import("./quickMechanical")> | null = null;

function loadQuickMechanical() {
  if (!quickMechanicalPromise) {
    quickMechanicalPromise = import("./quickMechanical");
  }
  return quickMechanicalPromise;
}

export const mechanicalModule: MetraModuleManifest = {
  id: "mechanical",
  code: "MOD-03",
  title: { fa: "مکانیک و پایپینگ", en: "Mechanical & Piping" },
  subtitle: {
    fa: "لوله، فلنج، شیرآلات، بخار، پروفیل، پیچ و ISO 286",
    en: "Pipes, flanges, valves, steam, profiles, bolts & ISO 286",
  },
  category: "discipline",
  status: "active",
  phase: 3,
  icon: Cog,
  route: "/mechanical",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!MECHANICAL_QUICK_TRIGGER_RE.test(query)) {
      return [];
    }
    const mod = await loadQuickMechanical();
    return mod.resolveQuickMechanicalCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
