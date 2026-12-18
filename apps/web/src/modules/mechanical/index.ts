import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { Cog } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "ASME B36.10M",
    edition: "2022",
    publisher: "ASME",
  }),
  definePlannedStandardRef({
    standard: "ISO 286-1",
    edition: "2010",
    publisher: "ISO",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-mechanical",
    kind: "module",
    moduleId: "mechanical",
    route: "/mechanical",
    code: "MOD-03",
    order: 30,
    title: { fa: "مکانیک، پایپینگ و سیالات", en: "Mechanical, Piping & Fluids" },
    subtitle: {
      fa: "فاز ۳ • ASME / ISO 286 / Crane TP-410",
      en: "Phase 3 • ASME / ISO 286 / Crane TP-410",
    },
    keywords: ["piping", "flange", "tolerance", "fluid", "لوله", "فلنج", "تلرانس", "سیالات"],
    standardRef: STANDARDS[0],
  },
];

export const mechanicalModule: MetraModuleManifest = {
  id: "mechanical",
  code: "MOD-03",
  title: { fa: "مکانیک و پایپینگ", en: "Mechanical & Piping" },
  subtitle: {
    fa: "لوله، فلنج، تلرانس ISO 286 و سیالات",
    en: "Pipes, flanges, ISO 286 fits & fluid flow",
  },
  category: "discipline",
  status: "planned",
  phase: 3,
  icon: Cog,
  route: "/mechanical",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
