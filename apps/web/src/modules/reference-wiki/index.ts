import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { BookOpen } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "ASME Y14.5",
    edition: "2018",
    publisher: "ASME",
  }),
  definePlannedStandardRef({
    standard: "AWS D1.1",
    edition: "2020",
    publisher: "AWS",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-reference-wiki",
    kind: "module",
    moduleId: "reference-wiki",
    route: "/reference-wiki",
    code: "MOD-07",
    order: 70,
    title: { fa: "دانشنامه مرجع کارگاهی", en: "Workshop Reference Wiki" },
    subtitle: { fa: "فاز ۵ • GD&T / جوشکاری / NDT", en: "Phase 5 • GD&T / Welding / NDT" },
    keywords: ["gdt", "welding", "ndt", "asme y14.5", "جوشکاری", "تلرانس هندسی", "آزمون غیرمخرب"],
    standardRef: STANDARDS[0],
  },
];

export const referenceWikiModule: MetraModuleManifest = {
  id: "reference-wiki",
  code: "MOD-07",
  title: { fa: "دانشنامه مرجع کارگاهی", en: "Reference Wiki" },
  subtitle: {
    fa: "راهنمای تصویری GD&T، جوشکاری و NDT",
    en: "GD&T, welding symbols & NDT guides",
  },
  category: "reference",
  status: "planned",
  phase: 5,
  icon: BookOpen,
  route: "/reference-wiki",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
