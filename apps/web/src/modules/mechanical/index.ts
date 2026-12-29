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
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!MECHANICAL_QUICK_TRIGGER_RE.test(query)) {
      return [];
    }
    const mod = await loadQuickMechanical();
    return mod.resolveQuickMechanicalCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
