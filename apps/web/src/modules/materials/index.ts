import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Layers } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "ASTM A240 / A312",
    edition: "2023a",
    publisher: "ASTM",
    clause: "Chemical & Mechanical Requirements",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM E140",
    edition: "2012b (R2019)",
    publisher: "ASTM",
    clause: "Tables 1, 1B, 2 & 3",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "EN 10088 / EN 10025",
    edition: "2023 / 2019",
    publisher: "EN",
    clause: "Stainless & Structural Steels",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NACE MR0175 / ISO 15156",
    edition: "2020",
    publisher: "NACE",
    clause: "PREN & Sour-Service Hardness",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-materials",
    kind: "module",
    moduleId: "materials",
    route: "/materials",
    code: "MOD-02",
    order: 20,
    title: { fa: "مواد، متالورژی و پلیمرها", en: "Materials, Metallurgy & Polymers" },
    subtitle: {
      fa: "فاز ۲ • ASTM / UNS / EN / DIN / JIS / ISIRI",
      en: "Phase 2 • ASTM / UNS / EN / DIN / JIS / ISIRI",
    },
    keywords: [
      "materials",
      "steel",
      "316L",
      "2205",
      "2507",
      "P91",
      "A106",
      "X65",
      "hardness",
      "polymer",
      "متالورژی",
      "فولاد",
      "استیل",
      "سختی",
      "پلیمر",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-materials-hardness",
    kind: "tool",
    moduleId: "materials",
    route: "/materials?tab=hardness",
    code: "E140",
    order: 21,
    title: { fa: "تبدیل سختی ASTM E140", en: "ASTM E140 Hardness Converter" },
    subtitle: {
      fa: "HRC / HRB / HBW / HV / UTS (جداول ۱، ۱B، ۲ و ۳)",
      en: "HRC / HRB / HBW / HV / UTS (Tables 1, 1B, 2 & 3)",
    },
    keywords: ["hardness", "HRC", "HRB", "HBW", "HV", "Brinell", "Vickers", "Rockwell", "سختی"],
    standardRef: STANDARDS[1],
  },
  {
    id: "tool-materials-pren",
    kind: "tool",
    moduleId: "materials",
    route: "/materials?tab=calculators",
    code: "PREN",
    order: 22,
    title: { fa: "محاسبه‌گر PREN و معادل کربن", en: "PREN & Carbon Equivalent Calculators" },
    subtitle: {
      fa: "PREN / PREN_W و CE_IIW / Pcm برای جوش‌پذیری و خوردگی",
      en: "PREN / PREN_W & CE_IIW / Pcm weldability calculators",
    },
    keywords: ["PREN", "CE_IIW", "Pcm", "weldability", "pitting", "جوش‌پذیری", "خوردگی"],
    standardRef: STANDARDS[3],
  },
];

const MATERIALS_QUICK_TRIGGER_RE =
  /(?:\b(?:hrc|hrb|hbw|hb|hv|astm|uns|din|jis|isiri|api|aisi|duplex|inconel|monel|hastelloy|ptfe|peek|hdpe|pvc-?u?|cpvc|epdm|nbr|fkm|viton|delrin|nylon|st37(?:-2)?|st52(?:-3)?|a36|a106\s*(?:gr\.?\s*)?b?|a516(?:[-\s]*70)?|a193(?:\s*(?:gr\.?\s*)?b7)?|a194(?:\s*(?:gr\.?\s*)?2h)?|gr\.?\s*2h|x52|x65|p11|p22|p91|t11|t22|t91|s235(?:jr)?|s355(?:jr)?|tp\d{3}[a-z]?|304l?|316l?|321|310s?|410|430|2205|2507|6061(?:-t6)?|5083(?:-h\d+)?|7075(?:-t6)?|c11000|c36000|c-?276|ti-?6al(?:-?4v)?|grade\s*[25])\b|\b(?:en\s*10\d{3}|en\s*485|en\s*aw)\b|\b1\.\d{4}\b|\b2\.\d{4}\b|\b3\.\d{4}\b|\b[snkr]\d{5}\b|۳۱۶|۳۰۴|پلیمر|استیل|وایتون|تفلون)/i;

let quickMaterialsPromise: Promise<typeof import("./quickMaterials")> | null = null;

function loadQuickMaterials() {
  if (!quickMaterialsPromise) {
    quickMaterialsPromise = import("./quickMaterials");
  }
  return quickMaterialsPromise;
}

export const materialsModule: MetraModuleManifest = {
  id: "materials",
  code: "MOD-02",
  title: { fa: "مواد و متالورژی", en: "Materials & Metallurgy" },
  subtitle: {
    fa: "آلیاژها، پلیمرها و تبدیل سختی ASTM E140",
    en: "Alloys, polymers & ASTM E140 hardness",
  },
  category: "discipline",
  status: "active",
  phase: 2,
  icon: Layers,
  route: "/materials",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!MATERIALS_QUICK_TRIGGER_RE.test(query)) {
      return [];
    }
    const mod = await loadQuickMaterials();
    return mod.resolveQuickMaterialsCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
