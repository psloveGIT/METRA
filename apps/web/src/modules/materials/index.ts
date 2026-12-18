import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { Layers } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "ASTM A240 / A312",
    edition: "2024",
    publisher: "ASTM",
  }),
  definePlannedStandardRef({
    standard: "ASTM E140",
    edition: "2023",
    publisher: "ASTM",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-materials",
    kind: "module",
    moduleId: "materials",
    route: "/materials",
    code: "MOD-02",
    order: 20,
    title: { fa: "مواد، متالورژی و پلیمرها", en: "Materials, Metallurgy & Polymers" },
    subtitle: { fa: "فاز ۲ • ASTM / EN / DIN / JIS", en: "Phase 2 • ASTM / EN / DIN / JIS" },
    keywords: ["materials", "steel", "316L", "hardness", "متالورژی", "فولاد", "سختی", "پلیمر"],
    standardRef: STANDARDS[0],
  },
];

export const materialsModule: MetraModuleManifest = {
  id: "materials",
  code: "MOD-02",
  title: { fa: "مواد و متالورژی", en: "Materials & Metallurgy" },
  subtitle: {
    fa: "آلیاژها، پلیمرها و تبدیل سختی ASTM E140",
    en: "Alloys, polymers & ASTM E140 hardness",
  },
  category: "discipline",
  status: "planned",
  phase: 2,
  icon: Layers,
  route: "/materials",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
