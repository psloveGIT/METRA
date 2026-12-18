import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { ClipboardList } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "ISO 7200",
    edition: "2004",
    publisher: "ISO",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-workbench",
    kind: "module",
    moduleId: "workbench",
    route: "/workbench",
    code: "MOD-08",
    order: 80,
    title: { fa: "میزکار پروژه و خروجی PDF", en: "Project Workbench & PDF Export" },
    subtitle: {
      fa: "فاز ۶ • حافظه محلی Dexie و خروجی PDF دوزبانه",
      en: "Phase 6 • Dexie & Bilingual PDF Sheet",
    },
    keywords: ["workbench", "project", "pdf", "bookmark", "پروژه", "میزکار", "خروجی", "نشانک"],
    standardRef: STANDARDS[0],
  },
];

export const workbenchModule: MetraModuleManifest = {
  id: "workbench",
  code: "MOD-08",
  title: { fa: "میزکار پروژه و PDF", en: "Project Workbench" },
  subtitle: {
    fa: "مدیریت پروژه‌های آفلاین و برگ محاسبه PDF",
    en: "Offline projects & PDF calculation sheets",
  },
  category: "core",
  status: "planned",
  phase: 6,
  icon: ClipboardList,
  route: "/workbench",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
