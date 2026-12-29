import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Zap } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "IEC 60364-5-52",
    edition: "2009",
    publisher: "IEC",
    clause: "Cable Sizing, Derating & Voltage Drop",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISIRI 3569",
    edition: "1396",
    publisher: "ISIRI",
    clause: "LV Building & Power Cable Cross-Ref",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NFPA 70 (NEC)",
    edition: "2023",
    publisher: "NFPA",
    clause: "Table 310.16 & Chapter 9 Table 1",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60034-1",
    edition: "2022",
    publisher: "IEC",
    clause: "Motors & Power Triangle",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60062",
    edition: "2016",
    publisher: "IEC",
    clause: "Resistor Color Bands & SMD Codes",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60364-5-54",
    edition: "2011 (Ed. 3.0)",
    publisher: "IEC",
    clause: "Clause 543.1.1, Table 54.2 & Adiabatic PE Sizing",
    verifiedByTest: true,
  }),
] as const;

const ELECTRICAL_QUICK_TRIGGER_RE =
  /(?:\b[\d۰-۹٠-٩.]+\s*kw\s*[\d۰-۹٠-٩.]*\s*v\b|\b(?:dyn11|dyn5|yd11|yd1|yyn0|dd0|dz0|ynd11|ynyn0)\b|\b[\d۰-۹٠-٩.]+\s*mm[2²]\s*cable\b|\bawg\s*(?:14|12|10|8|6|4|3|2|1|1\/0|2\/0|3\/0|4\/0)\b|\bsmd\s*[0-9rkmxyzsabhcdef]{2,4}\b|\beia\s*\d{2}[zyrxsabhcdef]\b|\bm(?:12|16|20|25|32|40|50|63)\s*gland\b|\bpg(?:7|9|11|13\.5|16|21|29|36|42|48)\b)/i;

let quickElectricalPromise: Promise<typeof import("./quickElectrical")> | null = null;

function loadQuickElectrical() {
  if (!quickElectricalPromise) {
    quickElectricalPromise = import("./quickElectrical");
  }
  return quickElectricalPromise;
}

export const electricalModule: MetraModuleManifest = {
  id: "electrical",
  code: "MOD-05",
  title: { fa: "برق صنعتی و قدرت", en: "Electrical & Power" },
  subtitle: {
    fa: "قدرت، کابل، ISIRI/NEC، ترانس، ارت و مقاومت",
    en: "Power, cables, ISIRI/NEC, transformers & resistors",
  },
  category: "discipline",
  status: "active",
  phase: 4,
  icon: Zap,
  route: "/electrical",
  standards: STANDARDS,
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!ELECTRICAL_QUICK_TRIGGER_RE.test(query)) {
      return [];
    }
    const mod = await loadQuickElectrical();
    return mod.resolveQuickElectricalCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
