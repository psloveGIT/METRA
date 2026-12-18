import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { Zap } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "IEC 60364-5-52",
    edition: "2009",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "NFPA 70 (NEC)",
    edition: "2023",
    publisher: "NFPA",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-electrical",
    kind: "module",
    moduleId: "electrical",
    route: "/electrical",
    code: "MOD-05",
    order: 50,
    title: { fa: "برق صنعتی و قدرت", en: "Electrical & Power" },
    subtitle: {
      fa: "فاز ۴ • IEC 60364 / NEC / IEC 60062",
      en: "Phase 4 • IEC 60364 / NEC / IEC 60062",
    },
    keywords: ["cable", "voltage drop", "motor", "resistor", "کابل", "افت ولتاژ", "برق", "موتور"],
    standardRef: STANDARDS[0],
  },
];

export const electricalModule: MetraModuleManifest = {
  id: "electrical",
  code: "MOD-05",
  title: { fa: "برق صنعتی و قدرت", en: "Electrical & Power" },
  subtitle: {
    fa: "سایزینگ کابل، افت ولتاژ و ضریب قدرت",
    en: "Cable sizing, voltage drop & power factor",
  },
  category: "discipline",
  status: "planned",
  phase: 4,
  icon: Zap,
  route: "/electrical",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
