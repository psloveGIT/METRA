import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { Palette } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "ISO 2808",
    edition: "2019",
    publisher: "ISO",
  }),
  definePlannedStandardRef({
    standard: "RAL Classic Registry",
    edition: "213 Colors",
    publisher: "RAL gGmbH",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-coatings",
    kind: "module",
    moduleId: "coatings",
    route: "/coatings",
    code: "MOD-06",
    order: 60,
    title: { fa: "پوشش‌ها، ۲۱۳ رنگ RAL و خوردگی", en: "Coatings, RAL Classic & Corrosion" },
    subtitle: {
      fa: "فاز ۵ • ISO 2808 / ISO 12944 / RAL",
      en: "Phase 5 • ISO 2808 / ISO 12944 / RAL",
    },
    keywords: ["ral", "dft", "wft", "coating", "corrosion", "رنگ", "رآل", "پوشش", "خوردگی"],
    standardRef: STANDARDS[1],
  },
];

export const coatingsModule: MetraModuleManifest = {
  id: "coatings",
  code: "MOD-06",
  title: { fa: "پوشش‌ها و رنگ‌های RAL", en: "Coatings & 213 RAL Classic" },
  subtitle: {
    fa: "محاسبه DFT/WFT و کاتالوگ کامل ۲۱۳ رنگ RAL",
    en: "DFT/WFT calculator & 213 RAL catalog",
  },
  category: "discipline",
  status: "planned",
  phase: 5,
  icon: Palette,
  route: "/coatings",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
