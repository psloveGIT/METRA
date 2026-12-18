import { ModuleBlueprintView } from "@core/ui";
import { definePlannedStandardRef } from "@metra/engineering-core";

const WORKBENCH_STANDARDS = [
  definePlannedStandardRef({
    standard: "ISO 7200 / Document Headers",
    edition: "2004",
    publisher: "ISO",
    clause: "Engineering Title Blocks",
  }),
];

export default function WorkbenchModuleView() {
  return (
    <ModuleBlueprintView
      code="MOD-08"
      phase={6}
      title={{ fa: "میزکار پروژه و خروجی PDF", en: "Project Workbench & PDF Export" }}
      subtitle={{
        fa: "ذخیره محلی محاسبات در پروژه‌های نام‌گذاری‌شده با Dexie، نشانک‌ها و تولید برگ محاسبه مهندسی PDF دوزبانه",
        en: "Offline Dexie project sheets, pinned bookmarks, JSON backup, and formal bilingual PDF calculation sheets",
      }}
      capabilities={[
        {
          fa: "سازماندهی اسنپ‌شات‌های محاسباتی از هر ماژول در پروژه‌های محلی با یادداشت‌های کارگاهی",
          en: "Organize calculation snapshots from any module into named Dexie projects with field notes",
        },
        {
          fa: "خروجی رسمی PDF برگه محاسبه مهندسی دوزبانه (RTL/LTR) با فونت‌های درون‌زا و ارجاع استاندارد",
          en: "Formal client-side bilingual PDF Engineering Calculation Sheet export with standard citations",
        },
        {
          fa: "پشتیبان‌گیری و بازیابی کامل پروژه‌ها و نشانک‌ها در قالب فایل JSON آفلاین",
          en: "Full offline JSON export/import backup for projects, calculation sheets, and bookmarks",
        },
      ]}
      standards={WORKBENCH_STANDARDS}
    />
  );
}
