import type { MetraModuleManifest } from "@core/registry/types";
import { ISO_7200_STANDARD_REF, toLatinDigits } from "@metra/engineering-core";
import { ClipboardList } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [ISO_7200_STANDARD_REF] as const;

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
  getSearchEntries: () => [],
  loadSearchEntries: () => import("./searchEntries").then((m) => m.buildSearchEntries(STANDARDS)),
  component: lazy(() => import("./View")),
  resolveCommand: async (rawQuery: string) => {
    const q = toLatinDigits(rawQuery).trim();
    if (!q || !WORKBENCH_QUICK_TRIGGER_RE.test(q)) return null;
    const mod = await import("./quickWorkbench");
    return mod.resolveQuickWorkbench(q);
  },
};
