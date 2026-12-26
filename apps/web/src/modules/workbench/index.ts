import type { MetraModuleManifest } from "@core/registry/types";
import { ISO_7200_STANDARD_REF, type SearchEntry, toLatinDigits } from "@metra/engineering-core";
import { ClipboardList } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [ISO_7200_STANDARD_REF] as const;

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
      fa: "فاز ۶ · نسخه ۱.۰ • حافظه محلی Dexie و خروجی PDF دوزبانه ISO 7200",
      en: "Phase 6 · v1.0 • Dexie Projects & Bilingual ISO 7200 PDF Sheet",
    },
    keywords: [
      "workbench",
      "project",
      "pdf",
      "iso 7200",
      "bookmark",
      "backup",
      "پروژه",
      "میزکار",
      "خروجی",
      "نشانک",
      "بوکمارک",
      "پشتیبان",
    ],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-wb-pdf",
    kind: "tool",
    moduleId: "workbench",
    route: "/workbench?tab=pdf",
    code: "ISO 7200",
    order: 81,
    title: { fa: "گزارش محاسبات و خروجی PDF", en: "Calculation Sheet & PDF Export" },
    subtitle: {
      fa: "تولید PDF آفلاین فارسی/انگلیسی/دوزبانه",
      en: "Offline FA/EN/Bilingual A4 PDF calculation sheet",
    },
    keywords: ["pdf", "calculation sheet", "برگه محاسبات", "خروجی pdf"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-wb-bookmarks",
    kind: "tool",
    moduleId: "workbench",
    route: "/workbench?tab=bookmarks",
    code: "BOOKMARK",
    order: 82,
    title: { fa: "نشانک‌ها و دسترسی سریع", en: "Bookmarks & Pinned Tools" },
    subtitle: { fa: "ابزارها و تب‌های نشانک‌شده آفلاین", en: "Bookmarked modules and tabs" },
    keywords: ["bookmark", "بوکمارک", "نشانک"],
    standardRef: STANDARDS[0],
  },
  {
    id: "tool-wb-backup",
    kind: "tool",
    moduleId: "workbench",
    route: "/workbench?tab=backup",
    code: "DEXIE v4",
    order: 83,
    title: { fa: "پشتیبان‌گیری JSON آفلاین", en: "Offline JSON Backup & Restore" },
    subtitle: { fa: "خروجی و بازیابی کامل حافظه محلی", en: "Export/import local Dexie workspace" },
    keywords: ["backup", "json", "پشتیبان"],
    standardRef: STANDARDS[0],
  },
];

const WORKBENCH_QUICK_TRIGGER_RE =
  /(?:^\s*(?:workbench|pdf|calculation\s*sheet|bookmarks?|backup|project\s+.+)\s*$|خروجی\s*pdf|برگه\s*محاسبات|میزکار|بوکمارک|نشانک|پشتیبان|^\s*پروژه\s+.+$)/i;

export const workbenchModule: MetraModuleManifest = {
  id: "workbench",
  code: "MOD-08",
  title: { fa: "میزکار پروژه و PDF", en: "Project Workbench" },
  subtitle: {
    fa: "مدیریت پروژه‌های آفلاین و برگ محاسبه PDF",
    en: "Offline projects & PDF calculation sheets",
  },
  category: "core",
  status: "active",
  phase: 6,
  icon: ClipboardList,
  route: "/workbench",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
  resolveCommand: async (rawQuery: string) => {
    const q = toLatinDigits(rawQuery).trim();
    if (!q || !WORKBENCH_QUICK_TRIGGER_RE.test(q)) return null;
    const mod = await import("./quickWorkbench");
    return mod.resolveQuickWorkbench(q);
  },
};
