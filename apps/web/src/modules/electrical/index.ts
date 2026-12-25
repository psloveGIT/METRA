import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Zap } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "IEC 60364-5-52 / IEC 60228",
    edition: "2009 / 2004",
    publisher: "IEC",
    clause: "Cable Sizing, Derating & Voltage Drop",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISIRI 607 / ISIRI 3569",
    edition: "1395 / 1396",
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
    standard: "IEC 60034-1 / IEC 60076-1",
    edition: "2022 / 2011",
    publisher: "IEC",
    clause: "Motors, Power Triangle & Vector Groups",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60062 / EIA-96",
    edition: "2016 / 1998",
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

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-electrical",
    kind: "module",
    moduleId: "electrical",
    route: "/electrical",
    code: "MOD-05",
    order: 50,
    title: {
      fa: "برق صنعتی، قدرت و کابل‌کشی",
      en: "Electrical, Power & Industrial Cabling",
    },
    subtitle: {
      fa: "فاز ۴ • IEC 60364 / ISIRI / NEC / ترانس / IEC 60062",
      en: "Phase 4 • IEC 60364 / ISIRI / NEC / Transformers / IEC 60062",
    },
    keywords: [
      "cable",
      "ampacity",
      "voltage drop",
      "ISIRI",
      "NEC",
      "AWG",
      "motor",
      "FLC",
      "power factor",
      "kVAR",
      "transformer",
      "Dyn11",
      "earthing",
      "gland",
      "resistor",
      "SMD",
      "EIA-96",
      "کابل",
      "افت ولتاژ",
      "موتور",
      "ترانسفورماتور",
      "ارت",
      "مقاومت",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-elec-power",
    kind: "tool",
    moduleId: "electrical",
    route: "/electrical?tab=power",
    code: "3PH-kW",
    order: 51,
    title: {
      fa: "قدرت ۳ فاز، جریان موتور (FLC) و اصلاح ضریب قدرت",
      en: "3-Phase Power, Motor FLC & PF Correction",
    },
    subtitle: {
      fa: "IEC 60034-1 • جدول IE3 (0.75–315 kW) و بانک خازنی kVAR",
      en: "IEC 60034-1 • IE3 table (0.75–315 kW) & kVAR capacitor bank",
    },
    keywords: ["kW", "FLC", "motor", "kVAR", "power factor", "IEC 60034", "موتور", "ضریب قدرت"],
    standardRef: STANDARDS[3],
  },
  {
    id: "tool-elec-cables",
    kind: "tool",
    moduleId: "electrical",
    route: "/electrical?tab=cables",
    code: "CABLE",
    order: 52,
    title: {
      fa: "سایزینگ کابل، افت ولتاژ، ISIRI و NEC 310.16",
      en: "Cable Sizing, Voltage Drop, ISIRI & NEC 310.16",
    },
    subtitle: {
      fa: "IEC 60364-5-52، ضرایب تصحیح k1/k2، AWG و اشغال کاندوئیت",
      en: "IEC 60364-5-52, k1/k2 derating, AWG & conduit fill",
    },
    keywords: [
      "cable",
      "ISIRI 3569",
      "NYY",
      "N2XY",
      "NEC 310.16",
      "AWG",
      "سایزینگ کابل",
      "افت ولتاژ",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-elec-transformer",
    kind: "tool",
    moduleId: "electrical",
    route: "/electrical?tab=transformer",
    code: "VECTOR",
    order: 53,
    title: {
      fa: "گروه‌بندی برداری ترانسفورماتور و ساعت فاز (SVG)",
      en: "Transformer Vector Groups & Clock SVG",
    },
    subtitle: {
      fa: "IEC 60076-1 • Dyn11, Yd11, Yyn0 و بررسی پارالل شدن",
      en: "IEC 60076-1 • Dyn11, Yd11, Yyn0 & parallel compatibility",
    },
    keywords: ["transformer", "Dyn11", "Yd11", "vector group", "IEC 60076", "ترانس", "گروه برداری"],
    standardRef: STANDARDS[3],
  },
  {
    id: "tool-elec-earthing",
    kind: "tool",
    moduleId: "electrical",
    route: "/electrical?tab=earthing",
    code: "PE/PG",
    order: 54,
    title: {
      fa: "سایزینگ هادی حفاظتی (PE) و گلند کابل M / PG",
      en: "PE Earthing Sizing & M / PG Cable Glands",
    },
    subtitle: {
      fa: "IEC 60364-5-54 (Table 54.2 & adiabatic) + EN 62444 / DIN 40430",
      en: "IEC 60364-5-54 (Table 54.2 & adiabatic) + EN 62444 / DIN 40430",
    },
    keywords: ["earthing", "PE", "k factor", "gland", "M20", "PG13.5", "ارت", "گلند"],
    standardRef: STANDARDS[5],
  },
  {
    id: "tool-elec-resistor",
    kind: "tool",
    moduleId: "electrical",
    route: "/electrical?tab=resistor",
    code: "IEC60062",
    order: 55,
    title: {
      fa: "رمزگشای مقاومت رنگی (۴/۵ نواره) و SMD / EIA-96",
      en: "Resistor Color Bands (4/5) & SMD / EIA-96",
    },
    subtitle: {
      fa: "رمزگشایی، کدگذاری معکوس و جدول کامل ۹۶ تایی E96",
      en: "Decoder, reverse encoder & complete 96-entry E96 table",
    },
    keywords: ["resistor", "color code", "SMD", "EIA-96", "472", "01C", "مقاومت", "رنگ"],
    standardRef: STANDARDS[4],
  },
];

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
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!ELECTRICAL_QUICK_TRIGGER_RE.test(query)) {
      return [];
    }
    const mod = await loadQuickElectrical();
    return mod.resolveQuickElectricalCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
