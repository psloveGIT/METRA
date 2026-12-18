import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { Gauge } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "IEC 60751",
    edition: "2022 (Ed. 3.0)",
    publisher: "IEC",
  }),
  definePlannedStandardRef({
    standard: "IEC 60529",
    edition: "2013",
    publisher: "IEC",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-instrumentation",
    kind: "module",
    moduleId: "instrumentation",
    route: "/instrumentation",
    code: "MOD-04",
    order: 40,
    title: { fa: "ابزار دقیق و کنترل", en: "Instrumentation & Control" },
    subtitle: { fa: "فاز ۴ • RTD / ITS-90 / ATEX / IP", en: "Phase 4 • RTD / ITS-90 / ATEX / IP" },
    keywords: ["rtd", "pt100", "thermocouple", "atex", "ip67", "4-20", "ابزار دقیق", "ترموکوپل"],
    standardRef: STANDARDS[0],
  },
];

export const instrumentationModule: MetraModuleManifest = {
  id: "instrumentation",
  code: "MOD-04",
  title: { fa: "ابزار دقیق و کنترل", en: "Instrumentation & Control" },
  subtitle: {
    fa: "کالیبراسیون 4–20 mA، RTD/TC و رمزگشای ATEX",
    en: "4–20 mA, RTD/TC solvers & ATEX decoders",
  },
  category: "discipline",
  status: "planned",
  phase: 4,
  icon: Gauge,
  route: "/instrumentation",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
