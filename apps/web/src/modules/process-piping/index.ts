import type { MetraModuleManifest } from "@core/registry/types";
import {
  defineStandardRef,
  type Locale,
  type SearchEntry,
  toLatinDigits,
} from "@metra/engineering-core";
import { Flame } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  defineStandardRef({
    standard: "ASME B31.3",
    edition: "2022",
    publisher: "ASME",
    clause: "§304.1.2, Table A-1 & §345",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM C680",
    edition: "2019",
    publisher: "ASTM",
    clause: "Pipe Insulation Heat Loss",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ASTM C1055",
    edition: "2020",
    publisher: "ASTM",
    clause: "60 °C Touch Limit",
    verifiedByTest: true,
  }),
] as const;

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-process-piping",
    kind: "module",
    moduleId: "process-piping",
    route: "/process-piping",
    code: "MOD-10",
    order: 85,
    title: { fa: "لوله‌کشی فرآیندی و عایق", en: "Process Piping & Insulation" },
    subtitle: { fa: "B31.3 / C680 / C1055", en: "B31.3 / C680 / C1055" },
    keywords: ["process piping", "wall thickness", "burn hazard", "لوله‌کشی فرآیندی"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-b313-thickness",
    kind: "tool",
    moduleId: "process-piping",
    route: "/process-piping?tab=thickness",
    code: "B31.3",
    order: 86,
    title: { fa: "ضخامت لوله و MAWP (B31.3)", en: "B31.3 Wall Thickness & MAWP" },
    subtitle: { fa: "رابطه 3a و ۱۲ گرید جدول A-1", en: "Eq. 3a & 12 Table A-1 grades" },
    keywords: ["b31.3", "mawp", "ضخامت لوله"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-b313-hydrotest",
    kind: "tool",
    moduleId: "process-piping",
    route: "/process-piping?tab=hydrotest",
    code: "§345",
    order: 87,
    title: { fa: "هیدروتست و پنوماتیک (§345)", en: "Hydro & Pneumatic Test (§345)" },
    subtitle: { fa: "1.5×P، 1.1×P و 90% SMYS", en: "1.5×P, 1.1×P & 90% SMYS" },
    keywords: ["hydrotest", "pneumatic", "هیدروتست", "تست هیدرواستاتیک"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-astm-c680",
    kind: "tool",
    moduleId: "process-piping",
    route: "/process-piping?tab=insulation",
    code: "C680",
    order: 88,
    title: { fa: "عایق حرارتی (ASTM C680)", en: "Thermal Insulation (C680)" },
    subtitle: { fa: "سوختگی 60 °C و کنترل میعان", en: "60 °C burn & dew-point guard" },
    keywords: ["astm c680", "c1055", "insulation", "عایق حرارتی"],
    standardRef: STANDARDS[1],
  },
];

const IGNORE_PREFIX_RE = /^\s*(?:what\s+is|define|explain|استاندارد)(?:\s|$)/i;
const CONVERSION_RE = /\b(?:to|in)\b|به\s/i;
const FOREIGN_VESSEL_RE = /\b(?:asme\s*viii|api\s*650|ug-?27|ug-?32)\b/i;

const PROCESS_PIPING_QUICK_RE =
  /(?:\b(?:asme\s*)?b31\.?3\b|\bhydrotest\b|\bhydrostatic\s+test\b|\bastm\s*c\s*680\b|\bc680\b|\bc1055\b|\binsulation\b|\bmawp\b|هیدروتست|تست\s*هیدرواستاتیک|عایق\s*حرارتی|ضخامت\s*لوله)/i;

let quickProcessPipingPromise: Promise<typeof import("./quickProcessPiping")> | null = null;

function loadQuickProcessPiping() {
  if (!quickProcessPipingPromise) {
    quickProcessPipingPromise = import("./quickProcessPiping");
  }
  return quickProcessPipingPromise;
}

export const processPipingModule: MetraModuleManifest = {
  id: "process-piping",
  code: "MOD-10",
  title: { fa: "لوله‌کشی فرآیندی و عایق", en: "Process Piping & Insulation" },
  subtitle: {
    fa: "B31.3، هیدروتست §345 و عایق C680",
    en: "B31.3, §345 hydrotest & C680 insulation",
  },
  category: "discipline",
  status: "active",
  phase: 7,
  icon: Flame,
  route: "/process-piping",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
  resolveCommand: async (rawQuery: string, locale: Locale): Promise<readonly SearchEntry[]> => {
    const q = toLatinDigits(rawQuery).trim();
    if (!q || IGNORE_PREFIX_RE.test(q) || CONVERSION_RE.test(q) || FOREIGN_VESSEL_RE.test(q)) {
      return [];
    }
    if (!PROCESS_PIPING_QUICK_RE.test(q)) {
      return [];
    }
    const mod = await loadQuickProcessPiping();
    return mod.resolveQuickProcessPiping(q, locale);
  },
};
