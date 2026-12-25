import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Palette } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "RAL Classic Registry (Industrial Palette)",
    edition: "RAL gGmbH Classic",
    publisher: "RAL gGmbH",
    clause: "72 Core Industrial, Safety & Piping Shades",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 2808 / ASTM D4414 / ISO 8502-4",
    edition: "2019 / 2021 / 2017",
    publisher: "ISO",
    clause: "DFT/WFT Conversion, Spreading Rate & Dew Point",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 8501-1 / SSPC-SP / NACE",
    edition: "2007 / 2020",
    publisher: "ISO",
    clause: "Surface Preparation Grades (Sa 3–St 2)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISO 12944-2 & 12944-5",
    edition: "2017 / 2019",
    publisher: "ISO",
    clause: "Corrosivity Categories (C1–CX, Im1–Im4) & Systems",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASME A13.1 / DIN 2403",
    edition: "2020 / 2018",
    publisher: "ASME",
    clause: "Pipeline Identification Color Coding",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM G82 / IPS-G-GN-200 / ASTM D3951",
    edition: "1998 (R2021) / Rev. 1 / 2018",
    publisher: "ASTM",
    clause: "Galvanic Series & Equipment Storage Preservation Classes",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-coatings",
    kind: "module",
    moduleId: "coatings",
    route: "/coatings",
    code: "MOD-06",
    order: 60,
    title: {
      fa: "پوشش‌ها، رنگ‌های RAL و خوردگی",
      en: "Coatings, RAL Palette & Corrosion",
    },
    subtitle: {
      fa: "فاز ۵ • DFT/WFT / ISO 8502-4 / RAL / ISO 8501 / ASTM G82",
      en: "Phase 5 • DFT/WFT / ISO 8502-4 / RAL / ISO 8501 / ASTM G82",
    },
    keywords: [
      "ral",
      "dft",
      "wft",
      "dew point",
      "coating",
      "corrosion",
      "galvanic",
      "sa 2.5",
      "sspc",
      "iso 12944",
      "asme a13.1",
      "din 2403",
      "ips-g-gn-200",
      "ips-m-tp",
      "astm d3951",
      "رنگ",
      "رآل",
      "پوشش",
      "خوردگی",
      "سندبلاست",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-coatings-ral",
    kind: "tool",
    moduleId: "coatings",
    route: "/coatings?tab=ral",
    code: "RAL",
    order: 61,
    title: { fa: "پالت رنگ صنعتی RAL Classic", en: "RAL Classic Industrial Palette" },
    subtitle: {
      fa: "۷۲ رنگ پرکاربرد با کد Hex/RGB، LRV و مقایسه جانبی",
      en: "72 core shades with sRGB Hex/RGB, LRV & side-by-side diff",
    },
    keywords: ["RAL 7035", "RAL 3000", "RAL 5015", "رنگ تابلو برق", "کالیته رآل"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-coatings-dft",
    kind: "tool",
    moduleId: "coatings",
    route: "/coatings?tab=dft",
    code: "DFT/WFT",
    order: 62,
    title: {
      fa: "محاسبه‌گر DFT/WFT، مصرف رنگ و نقطه شبنم",
      en: "DFT/WFT, Coverage & Dew Point Margin",
    },
    subtitle: {
      fa: "ISO 2808 و کنترل میعان سطح فولاد مطابق ISO 8502-4",
      en: "ISO 2808 spreading rate & ISO 8502-4 condensation check",
    },
    keywords: ["DFT", "WFT", "volume solids", "dew point", "نقطه شبنم", "ضخامت رنگ"],
    standardRef: STANDARDS[1],
  },
  {
    id: "tool-coatings-prep",
    kind: "tool",
    moduleId: "coatings",
    route: "/coatings?tab=prep",
    code: "ISO8501",
    order: 63,
    title: {
      fa: "آماده‌سازی سطح، خوردگی ISO 12944 و گالوانیک",
      en: "Surface Prep, ISO 12944 & Galvanic Matrix",
    },
    subtitle: {
      fa: "تطبیق Sa 2½ / SSPC-SP 10 و بررسی جفت‌فلز ASTM G82",
      en: "Sa 2½ ↔ SSPC-SP 10 crosswalk & ASTM G82 couple checker",
    },
    keywords: ["Sa 2.5", "SSPC-SP 10", "NACE No. 2", "C5", "CX", "galvanic", "گالوانیک"],
    standardRef: STANDARDS[2],
  },
  {
    id: "tool-coatings-piping",
    kind: "tool",
    moduleId: "coatings",
    route: "/coatings?tab=piping",
    code: "A13.1",
    order: 64,
    title: {
      fa: "رنگ‌بندی و کدگذاری لوله‌ها (ASME / DIN)",
      en: "Pipe Identification Colors (ASME / DIN)",
    },
    subtitle: {
      fa: "ASME A13.1-2020 و DIN 2403 با پیش‌نمایش زنده نوار لوله SVG",
      en: "ASME A13.1-2020 & DIN 2403 with live SVG pipe-band preview",
    },
    keywords: ["ASME A13.1", "DIN 2403", "pipe color", "رنگ لوله"],
    standardRef: STANDARDS[4],
  },
  {
    id: "tool-coatings-preservation",
    kind: "tool",
    moduleId: "coatings",
    route: "/coatings?tab=preservation",
    code: "IPS-GN",
    order: 65,
    title: {
      fa: "کلاس‌های انبارداری و نگهداری تجهیزات (IPS-G-GN-200 / ASTM D3951)",
      en: "Equipment Storage & Preservation (IPS-G-GN-200 / ASTM D3951)",
    },
    subtitle: {
      fa: "کلاس‌های A تا D برای موتورها، شیرآلات، ابزار دقیق و مبدل‌ها",
      en: "Classes A–D preservation checklists for plant equipment",
    },
    keywords: ["IPS-G-GN-200", "ASTM D3951", "preservation", "VCI", "انبارداری", "حفظ و نگهداری"],
    standardRef: STANDARDS[5],
  },
];

const COATINGS_QUICK_TRIGGER_RE =
  /(?:\bral\s*[\d۰-۹٠-٩]{4}\b|\bsa\s*[123](?:[.,]5|½)?(?![a-z0-9½])|\bst\s*[23]\b|\bsspc[-\s]*sp\s*\d+\b|\bnace\s*no\.?\s*[1-4]\b|\biso\s*12944\b|\basme\s*a13\.1\b|\bdin\s*2403\b|\bips[-\s]*(?:g[-\s]*gn(?:[-\s]*200)?|m[-\s]*tp(?:[-\s]*100)?)\b|\bastm\s*d3951\b|\bpreservation\b|\bgalvanic\b|\bdew\s*point\b|\b(?:dft|wft)\b|^(?:c[1-5]|cx|im[1-4])$|نقطه\s*شبنم|گالوانیک|سندبلاست|انبارداری|حفظ\s*و\s*نگهداری)/i;

let quickCoatingsPromise: Promise<typeof import("./quickCoatings")> | null = null;

function loadQuickCoatings() {
  if (!quickCoatingsPromise) {
    quickCoatingsPromise = import("./quickCoatings");
  }
  return quickCoatingsPromise;
}

export const coatingsModule: MetraModuleManifest = {
  id: "coatings",
  code: "MOD-06",
  title: { fa: "پوشش‌ها و رنگ‌های RAL", en: "Coatings & RAL Palette" },
  subtitle: {
    fa: "DFT/WFT، نقطه شبنم، RAL، خوردگی و کد لوله",
    en: "DFT/WFT, dew point, RAL, corrosion & pipe ID",
  },
  category: "discipline",
  status: "active",
  phase: 5,
  icon: Palette,
  route: "/coatings",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!COATINGS_QUICK_TRIGGER_RE.test(query.trim())) {
      return [];
    }
    const mod = await loadQuickCoatings();
    return mod.resolveQuickCoatingsCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
