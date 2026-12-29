import type { AnyStandardReference, SearchEntry } from "@metra/engineering-core";

export function buildSearchEntries(
  standards: readonly AnyStandardReference[],
): readonly SearchEntry[] {
  return [
    {
      id: "mod-workbench",
      kind: "module",
      moduleId: "workbench",
      route: "/workbench",
      code: "MOD-08",
      order: 80,
      title: { fa: "میزکار پروژه و خروجی PDF", en: "Project Workbench & PDF Export" },
      subtitle: {
        fa: "حافظه محلی Dexie و خروجی PDF دوزبانه ISO 7200",
        en: "Dexie Projects & Bilingual ISO 7200 PDF Sheet",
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
      standardRef: standards[0],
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
      standardRef: standards[0],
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
      standardRef: standards[0],
    },
    {
      id: "tool-wb-backup",
      kind: "tool",
      moduleId: "workbench",
      route: "/workbench?tab=backup",
      code: "DEXIE v5",
      order: 83,
      title: { fa: "پشتیبان‌گیری JSON آفلاین", en: "Offline JSON Backup & Restore" },
      subtitle: {
        fa: "خروجی و بازیابی کامل حافظه محلی",
        en: "Export/import local Dexie workspace",
      },
      keywords: ["backup", "json", "پشتیبان"],
      standardRef: standards[0],
    },
  ];
}
