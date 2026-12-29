import type { BilingualText, ProjectDiscipline } from "@metra/engineering-core";

export type WorkbenchTabId = "projects" | "pdf" | "bookmarks" | "backup";

export const DISCIPLINE_LABELS: Readonly<Record<ProjectDiscipline, BilingualText>> = {
  "multi-discipline": { fa: "چندرشته‌ای (Multi-Discipline)", en: "Multi-Discipline" },
  mechanical: { fa: "مکانیک", en: "Mechanical" },
  piping: { fa: "لوله‌کشی (Piping)", en: "Piping" },
  process: { fa: "فرآیند (Process)", en: "Process" },
  instrumentation: { fa: "ابزار دقیق و کنترل", en: "Instrumentation" },
  electrical: { fa: "برق و قدرت", en: "Electrical" },
  materials: { fa: "متالورژی و مواد", en: "Materials" },
  coatings: { fa: "پوشش و خوردگی", en: "Coatings" },
};

export const WORKBENCH_COPY = {
  header: {
    title: {
      fa: "میزکار پروژه، نشانک‌ها و خروجی PDF دوزبانه",
      en: "Project Workbench, Bookmarks & Bilingual PDF Export",
    },
    subtitle: {
      fa: "ذخیره آفلاین محاسبات تمام ماژول‌های فنی در Dexie، پشتیبان JSON و گزارش رسمی ISO 7200",
      en: "Offline Dexie snapshots across all engineering modules, JSON backup & ISO 7200 PDF reports",
    },
  },
  tabs: {
    projects: { fa: "پروژه‌ها و محاسبات", en: "Projects" },
    pdf: { fa: "گزارش و خروجی PDF", en: "PDF Export" },
    bookmarks: { fa: "نشانک‌ها", en: "Bookmarks" },
    backup: { fa: "پشتیبان آفلاین", en: "Offline Backup" },
  } satisfies Record<WorkbenchTabId, BilingualText>,
  projects: {
    newProject: { fa: "پروژه جدید", en: "New Project" },
    editProject: { fa: "ویرایش مشخصات", en: "Edit Metadata" },
    deleteProject: { fa: "حذف پروژه", en: "Delete Project" },
    loadSample: {
      fa: "بارگذاری بسته نمونه نیروگاهی",
      en: "Load Sample Plant Calculation Package",
    },
    addManual: { fa: "افزودن یادداشت / محاسبه دستی", en: "Add Manual Entry" },
    importCompare: { fa: "وارد کردن از سینی مقایسه", en: "Import from Compare Tray" },
    emptyProjectsTitle: { fa: "هنوز پروژه‌ای ثبت نشده است", en: "No projects yet" },
    emptyProjectsHint: {
      fa: "یک پروژه جدید بسازید، از دکمه «ذخیره در پروژه» داخل ماشین‌حساب‌ها استفاده کنید یا بسته نمونه نیروگاهی را بارگذاری نمایید.",
      en: "Create a new project, use Save to Project in any calculator, or load the sample plant package.",
    },
    quickStartTitle: {
      fa: "راهنمای شروع سریع میزکار",
      en: "Quick Start Guide",
    },
    quickStartHint: {
      fa: "پس از ایجاد اولین پروژه، از هر یک از ماژول‌های زیر محاسبه انجام داده و در دفترچه پروژه ذخیره کنید.",
      en: "Create your first project on the side, then jump into any module below to save calculations and export ISO 7200 PDFs.",
    },
    emptySheetsTitle: {
      fa: "هنوز محاسبه‌ای در این پروژه ذخیره نشده",
      en: "No saved calculations in this project",
    },
    emptySheetsHint: {
      fa: "از ابزارهای تخصصی زیر محاسبات را مستقیماً به این پروژه ارسال کنید یا یک رکورد دستی ثبت نمایید.",
      en: "Jump to any engineering calculator below to save snapshots directly here, or add a manual entry.",
    },
    openTool: { fa: "باز کردن ابزار", en: "Open Tool" },
    notePlaceholder: { fa: "یادداشت مهندس یا مرجع تگ...", en: "Engineer note or tag reference..." },
  },
  pdf: {
    downloadBtn: { fa: "دانلود PDF آفلاین (.pdf)", en: "Download PDF (.pdf)" },
    generating: { fa: "در حال تولید PDF...", en: "Generating PDF..." },
    printBtn: { fa: "چاپ / PDF برداری", en: "Print / Vector PDF" },
    exportProjectJson: { fa: "خروجی JSON پروژه", en: "Export Project JSON" },
    reportLang: { fa: "زبان گزارش", en: "Report Language" },
    includeStandards: { fa: "جدول استانداردها", en: "Standards Table" },
    includeNotes: { fa: "یادداشت مهندس", en: "Engineer Notes" },
    includeDisclaimer: { fa: "سلب مسئولیت فنی", en: "Disclaimer" },
    noProject: {
      fa: "برای پیش‌نمایش و خروجی PDF ابتدا یک پروژه ایجاد کنید.",
      en: "Create or select a project first to preview and export PDF reports.",
    },
  },
  bookmarks: {
    emptyTitle: { fa: "هنوز نشانکی ذخیره نشده است", en: "No bookmarks saved yet" },
    emptyHint: {
      fa: "در بالای هر ماژول دکمه «نشانک» را بزنید تا دسترسی سریع آفلاین به آن صفحه ایجاد شود.",
      en: "Click Bookmark at the top of any module for quick offline access.",
    },
  },
  backup: {
    title: { fa: "پشتیبان‌گیری و بازیابی داده‌های آفلاین", en: "Offline Data & JSON Backup" },
    subtitle: {
      fa: "تمام داده‌ها به‌صورت محلی روی مرورگر شما (IndexedDB / Dexie) نگهداری می‌شوند.",
      en: "All data resides locally in your browser via IndexedDB (Dexie) with zero server calls.",
    },
    exportFull: { fa: "دریافت نسخه پشتیبان کامل (.json)", en: "Export Full Backup (.json)" },
    importLabel: { fa: "بازیابی / ادغام فایل پشتیبان (.json)", en: "Import Backup (.json)" },
  },
} as const;
