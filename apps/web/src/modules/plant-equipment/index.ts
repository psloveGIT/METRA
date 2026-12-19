import type { MetraModuleManifest } from "@core/registry/types";
import { definePlannedStandardRef, type SearchEntry } from "@metra/engineering-core";
import { Factory } from "lucide-react";
import { lazy } from "react";

const STANDARDS = [
  definePlannedStandardRef({
    standard: "TEMA Standards",
    edition: "10th Ed. (2019)",
    publisher: "TEMA",
  }),
  definePlannedStandardRef({
    standard: "API 610",
    edition: "12th Ed. (2021)",
    publisher: "API",
  }),
  definePlannedStandardRef({
    standard: "API 520 / API 526",
    edition: "10th / 7th Ed.",
    publisher: "API",
  }),
  definePlannedStandardRef({
    standard: "IAPWS-IF97",
    edition: "R7-97 (2012)",
    publisher: "IAPWS",
  }),
];

const SEARCH_ENTRIES: readonly SearchEntry[] = [
  {
    id: "mod-plant-equipment",
    kind: "module",
    moduleId: "plant-equipment",
    route: "/plant-equipment",
    code: "MOD-09",
    order: 75,
    title: {
      fa: "تجهیزات فرآیندی و نیروگاهی",
      en: "Plant & Power Equipment",
    },
    subtitle: {
      fa: "فاز ۵.۵ • TEMA / API 610 / PSV / IAPWS-IF97",
      en: "Phase 5.5 • TEMA / API 610 / PSV / IAPWS-IF97",
    },
    keywords: [
      "tema",
      "heat exchanger",
      "psv",
      "api 520",
      "api 526",
      "api 610",
      "pump",
      "api 650",
      "tank",
      "bpvc",
      "vibration",
      "iso 20816",
      "bearing",
      "iso 15",
      "steam",
      "iapws",
      "rigging",
      "sling",
      "مبدل حرارتی",
      "پمپ",
      "شیر اطمینان",
      "مخزن",
      "ارتعاش",
      "بلبرینگ",
      "بخار",
      "باربرداری",
      "نیروگاه",
    ],
    standardRef: STANDARDS[0],
  },
];

export const plantEquipmentModule: MetraModuleManifest = {
  id: "plant-equipment",
  code: "MOD-09",
  title: {
    fa: "تجهیزات فرآیندی و نیروگاهی",
    en: "Plant & Power Equipment",
  },
  subtitle: {
    fa: "مبدل حرارتی TEMA، پمپ API 610، PSV، بخار و ارتعاش",
    en: "TEMA exchangers, API 610 pumps, PSV, steam & vibration",
  },
  category: "discipline",
  status: "planned",
  phase: 5.5,
  icon: Factory,
  route: "/plant-equipment",
  standards: STANDARDS,
  getSearchEntries: () => SEARCH_ENTRIES,
  component: lazy(() => import("./View")),
};
