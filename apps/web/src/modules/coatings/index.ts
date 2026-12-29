import type { MetraModuleManifest } from "@core/registry/types";
import { defineStandardRef, type Locale, type SearchEntry } from "@metra/engineering-core";
import { Palette } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "RAL Classic Registry",
    edition: "RAL gGmbH Classic",
    publisher: "RAL gGmbH",
    clause: "213 Official RAL Classic Shades",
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
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  resolveCommand: async (query: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    if (!COATINGS_QUICK_TRIGGER_RE.test(query.trim())) {
      return [];
    }
    const mod = await loadQuickCoatings();
    return mod.resolveQuickCoatingsCommand(query, locale);
  },
  component: lazy(() => import("./View")),
};
