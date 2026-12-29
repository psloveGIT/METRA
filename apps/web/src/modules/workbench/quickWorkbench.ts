import { loadProjects } from "@core/workbench/storage";
import { ISO_7200_STANDARD_REF, type SearchEntry, toLatinDigits } from "@metra/engineering-core";

export async function resolveQuickWorkbench(rawQuery: string): Promise<SearchEntry | null> {
  const q = toLatinDigits(rawQuery).trim();
  const lower = q.toLowerCase();

  // Live saved project lookup on "project <q>" / "پروژه <q>"
  const prjMatch = q.match(/^(?:project|پروژه)\s+(.+)$/i);
  if (prjMatch?.[1]) {
    const term = prjMatch[1].trim().toLowerCase();
    const res = await loadProjects();
    if (res.ok) {
      const hit = res.data.find(
        (p) => p.code.toLowerCase().includes(term) || p.title.toLowerCase().includes(term),
      );
      if (hit) {
        return {
          id: `quick-wb-prj-${hit.id}`,
          kind: "tool",
          moduleId: "workbench",
          route: `/workbench?tab=projects&project=${encodeURIComponent(hit.id)}`,
          code: hit.code,
          order: -6,
          title: { fa: `پروژه ${hit.code}: ${hit.title}`, en: `Project ${hit.code}: ${hit.title}` },
          subtitle: {
            fa: "باز کردن برگه محاسبات در میزکار پروژه",
            en: "Open calculation sheets in Project Workbench",
          },
          keywords: ["project", hit.code, hit.title],
          standardRef: ISO_7200_STANDARD_REF,
        };
      }
    }
  }

  if (/\bpdf\b|calculation\s*sheet|برگه\s*محاسبات|خروجی\s*pdf/i.test(q)) {
    return {
      id: "quick-wb-pdf",
      kind: "tool",
      moduleId: "workbench",
      route: "/workbench?tab=pdf",
      code: "ISO 7200",
      order: -6,
      title: { fa: "خروجی PDF برگه محاسبات مهندسی", en: "PDF Calculation Sheet Export" },
      subtitle: {
        fa: "تولید PDF آفلاین دوزبانه با بلوک عنوان ISO 7200",
        en: "Offline bilingual A4 PDF export with ISO 7200 title block",
      },
      keywords: ["pdf", "iso 7200", "export"],
      standardRef: ISO_7200_STANDARD_REF,
    };
  }

  if (/bookmark|بوکمارک|نشانک/i.test(lower)) {
    return {
      id: "quick-wb-bookmarks",
      kind: "tool",
      moduleId: "workbench",
      route: "/workbench?tab=bookmarks",
      code: "MOD-08",
      order: -6,
      title: { fa: "نشانک‌های ذخیره‌شده", en: "Saved Bookmarks" },
      subtitle: {
        fa: "دسترسی سریع آفلاین به ابزارهای نشانک‌شده",
        en: "Quick offline access to bookmarked tools",
      },
      keywords: ["bookmark", "بوکمارک", "نشانک"],
      standardRef: ISO_7200_STANDARD_REF,
    };
  }

  if (/backup|پشتیبان/i.test(lower)) {
    return {
      id: "quick-wb-backup",
      kind: "tool",
      moduleId: "workbench",
      route: "/workbench?tab=backup",
      code: "DEXIE v5",
      order: -6,
      title: { fa: "پشتیبان‌گیری JSON و داده‌های آفلاین", en: "Offline JSON Backup & Restore" },
      subtitle: {
        fa: "خروجی و بازیابی کامل پروژه‌ها در حافظه مرورگر",
        en: "Export or merge-import local Dexie projects safely",
      },
      keywords: ["backup", "json", "پشتیبان"],
      standardRef: ISO_7200_STANDARD_REF,
    };
  }

  if (/workbench|میزکار/i.test(lower)) {
    return {
      id: "quick-wb-home",
      kind: "module",
      moduleId: "workbench",
      route: "/workbench?tab=projects",
      code: "MOD-08",
      order: -6,
      title: { fa: "میزکار پروژه و خروجی PDF", en: "Project Workbench & PDF Export" },
      subtitle: {
        fa: "مدیریت پروژه‌ها، محاسبات و خروجی PDF دوزبانه",
        en: "Manage offline projects, calculations & bilingual PDF reports",
      },
      keywords: ["workbench", "میزکار"],
      standardRef: ISO_7200_STANDARD_REF,
    };
  }

  return null;
}
